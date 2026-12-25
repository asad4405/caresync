import { ObjectId, type WithId, type Document } from "mongodb";
import {
    getAppointmentsCollection,
    getReviewsCollection,
    getSavedDoctorsCollection,
    getSlotsCollection,
    getUsersCollection,
    type DoctorQueryParams,
} from "./doctors.model.js";

function escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function asOptionalString(value: unknown): string | undefined {
    return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function asOptionalNumber(value: unknown): number | undefined {
    return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function asStringArray(value: unknown): string[] | undefined {
    if (!Array.isArray(value)) return undefined;
    const filtered = value
        .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
        .map((item) => item.trim());
    return filtered.length > 0 ? filtered : undefined;
}

async function enrichDoctors(docs: WithId<Document>[], viewerId?: string) {
    if (docs.length === 0) return [];

    const doctorIds = docs.map((doc) => doc._id.toString());
    const slotsCol = getSlotsCollection();
    const appointmentsCol = getAppointmentsCollection();
    const reviewsCol = getReviewsCollection();
    const savedCol = getSavedDoctorsCollection();

    const [slotStats, ratingStats, reviewStats, savedDocs] = await Promise.all([
        slotsCol
            .aggregate<{
                _id: string;
                minFee: number | null;
                clinicName: string | null;
                location: string | null;
            }>([
                { $match: { doctorId: { $in: doctorIds } } },
                { $sort: { createdAt: -1 } },
                {
                    $group: {
                        _id: "$doctorId",
                        minFee: { $min: "$fee" },
                        clinicName: { $first: "$clinicName" },
                        location: { $first: "$location" },
                    },
                },
            ])
            .toArray(),
        appointmentsCol
            .aggregate<{
                _id: string;
                avgRating: number;
                reviewsCount: number;
            }>([
                {
                    $match: {
                        doctorId: { $in: doctorIds },
                        rating: { $type: "number" },
                    },
                },
                {
                    $group: {
                        _id: "$doctorId",
                        avgRating: { $avg: "$rating" },
                        reviewsCount: { $sum: 1 },
                    },
                },
            ])
            .toArray(),
        reviewsCol
            .aggregate<{
                _id: string;
                avgRating: number;
                reviewsCount: number;
            }>([
                {
                    $match: {
                        doctorId: { $in: doctorIds },
                        rating: { $type: "number" },
                    },
                },
                {
                    $group: {
                        _id: "$doctorId",
                        avgRating: { $avg: "$rating" },
                        reviewsCount: { $sum: 1 },
                    },
                },
            ])
            .toArray(),
        viewerId
            ? savedCol
                  .find({ userId: viewerId, doctorId: { $in: doctorIds } })
                  .toArray()
            : Promise.resolve([]),
    ]);

    const slotMap = new Map(slotStats.map((s) => [s._id, s]));
    const apptRatingMap = new Map(ratingStats.map((r) => [r._id, r]));
    const reviewMap = new Map(reviewStats.map((r) => [r._id, r]));
    const savedSet = new Set(savedDocs.map((s) => s.doctorId));

    return docs.map((doc) => {
        const id = doc._id.toString();
        const slotInfo = slotMap.get(id);
        const revInfo = reviewMap.get(id) ?? apptRatingMap.get(id);

        const department =
            asOptionalString(doc.department) ??
            asOptionalString(doc.specialty) ??
            "General Medicine";

        const consultationFee =
            asOptionalNumber(doc.consultationFee) ??
            asOptionalNumber(slotInfo?.minFee) ??
            0;

        const clinicName =
            asOptionalString(doc.clinicName) ??
            asOptionalString(slotInfo?.clinicName) ??
            "CareSync Partner Clinic";

        const location =
            asOptionalString(doc.location) ??
            asOptionalString(doc.city) ??
            asOptionalString(slotInfo?.location) ??
            "Dhaka";

        const rating =
            revInfo && Number.isFinite(revInfo.avgRating)
                ? Number(revInfo.avgRating.toFixed(1))
                : asOptionalNumber(doc.rating);

        const reviewsCount =
            revInfo?.reviewsCount ?? asOptionalNumber(doc.reviewsCount) ?? 0;

        return {
            ...doc,
            _id: id,
            name: asOptionalString(doc.name) ?? "CareSync Specialist",
            department,
            specialty: asOptionalString(doc.specialty) ?? `Consultant ${department}`,
            clinicName,
            location,
            consultationFee,
            rating,
            reviewsCount,
            experienceYears: asOptionalNumber(doc.experienceYears),
            bmdcReg: asOptionalString(doc.bmdcReg),
            languages: asStringArray(doc.languages),
            qualifications: asStringArray(doc.qualifications),
            bio: asOptionalString(doc.bio),
            verified: Boolean(doc.isVerified ?? doc.verified),
            saved: savedSet.has(id),
        };
    });
}

export async function listDoctors(query: DoctorQueryParams, viewerId?: string) {
    const users = getUsersCollection();

    const parsedPage = Number(query.page);
    const parsedLimit = Number(query.limit);
    const page = Number.isFinite(parsedPage) && parsedPage > 0 ? Math.floor(parsedPage) : 1;
    const limit =
        Number.isFinite(parsedLimit) && parsedLimit > 0
            ? Math.min(50, Math.floor(parsedLimit))
            : 9;
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {
        role: "Operator",
        status: "active",
    };

    if (query.search?.trim()) {
        const regex = { $regex: escapeRegex(query.search.trim()), $options: "i" };
        filter.$or = [
            { name: regex },
            { department: regex },
            { specialty: regex },
            { clinicName: regex },
            { location: regex },
        ];
    }

    const departmentFilter = query.department?.trim() || query.specialty?.trim();
    if (departmentFilter) {
        filter.department = {
            $regex: `^${escapeRegex(departmentFilter)}$`,
            $options: "i",
        };
    }

    const locationFilter = query.location?.trim() || query.city?.trim();
    if (locationFilter) {
        const regex = { $regex: escapeRegex(locationFilter), $options: "i" };
        filter.$and = [
            ...(Array.isArray(filter.$and) ? filter.$and : []),
            { $or: [{ location: regex }, { city: regex }] },
        ];
    }

    if (query.minFee || query.maxFee) {
        const feeFilter: Record<string, number> = {};
        if (query.minFee && Number.isFinite(Number(query.minFee))) {
            feeFilter.$gte = Number(query.minFee);
        }
        if (query.maxFee && Number.isFinite(Number(query.maxFee))) {
            feeFilter.$lte = Number(query.maxFee);
        }
        if (Object.keys(feeFilter).length > 0) {
            filter.consultationFee = feeFilter;
        }
    }

    let sortOption: Record<string, 1 | -1> = { rating: -1, createdAt: -1 };
    switch (query.sort) {
        case "fee_asc":
            sortOption = { consultationFee: 1 };
            break;
        case "fee_desc":
            sortOption = { consultationFee: -1 };
            break;
        case "rating_desc":
            sortOption = { rating: -1 };
            break;
        case "newest":
            sortOption = { createdAt: -1 };
            break;
    }

    const [docs, total] = await Promise.all([
        users
            .find(filter, { projection: { password: 0 } })
            .sort(sortOption)
            .skip(skip)
            .limit(limit)
            .toArray(),
        users.countDocuments(filter),
    ]);

    const items = await enrichDoctors(docs, viewerId);

    return {
        items,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.max(1, Math.ceil(total / limit)),
        },
    };
}

export async function getDoctorById(id: string, viewerId?: string) {
    if (!ObjectId.isValid(id)) {
        return null;
    }

    const users = getUsersCollection();
    const slotsCol = getSlotsCollection();
    const reviewsCol = getReviewsCollection();
    const appointmentsCol = getAppointmentsCollection();

    const doc = await users.findOne(
        { _id: new ObjectId(id), role: "Operator", status: "active" },
        { projection: { password: 0 } }
    );

    if (!doc) {
        return null;
    }

    const [enriched] = await enrichDoctors([doc], viewerId);

    const [rawSlots, reviewDocs, ratedAppointments] = await Promise.all([
        slotsCol
            .find({ doctorId: id })
            .sort({ date: 1, startTime: 1 })
            .toArray(),
        reviewsCol
            .find({ doctorId: id })
            .sort({ createdAt: -1 })
            .limit(20)
            .toArray(),
        appointmentsCol
            .find({
                doctorId: id,
                rating: { $type: "number" },
                reviewComment: { $type: "string" },
            })
            .sort({ updatedAt: -1 })
            .limit(20)
            .toArray(),
    ]);

    const seenAppointmentIds = new Set(
        reviewDocs
            .map((r) => r.appointmentId)
            .filter((val): val is string => typeof val === "string" && val.length > 0)
    );

    const mappedReviews = reviewDocs.map((r) => ({
        _id: r._id?.toString(),
        patientName: r.patientName || "Verified Patient",
        rating: Number(r.rating),
        comment: r.comment,
        createdAt: r.updatedAt ?? r.createdAt,
    }));

    const mappedApptReviews = ratedAppointments
        .filter((a) => !seenAppointmentIds.has(a._id.toString()))
        .map((a) => ({
            _id: a._id.toString(),
            patientName:
                asOptionalString(a.patientName) ?? "Verified Patient",
            rating: Number(a.rating),
            comment: String(a.reviewComment ?? ""),
            createdAt: a.updatedAt ?? a.createdAt,
        }));

    const reviews = [...mappedReviews, ...mappedApptReviews].sort((a, b) => {
        const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return bTime - aTime;
    });

    const availableSlots = rawSlots.map((slot) => ({
        ...slot,
        _id: slot._id.toString(),
        clinicName: asOptionalString(slot.clinicName) ?? enriched.clinicName,
        location: asOptionalString(slot.location) ?? enriched.location,
        isBooked: Boolean(slot.isBooked),
        status: slot.isBooked ? ("Booked" as const) : ("Available" as const),
    }));

    return {
        doctor: {
            ...enriched,
            reviews,
            reviewsCount:
                reviews.length > 0 ? reviews.length : enriched.reviewsCount,
        },
        availableSlots,
    };
}

export async function toggleSavedDoctor(doctorId: string, userId: string) {
    if (!ObjectId.isValid(doctorId)) {
        return { ok: false as const, status: 400, message: "Invalid doctor ID." };
    }

    const users = getUsersCollection();
    const doctor = await users.findOne({
        _id: new ObjectId(doctorId),
        role: "Operator",
        status: "active",
    });

    if (!doctor) {
        return { ok: false as const, status: 404, message: "Doctor not found." };
    }

    const savedCol = getSavedDoctorsCollection();
    const existing = await savedCol.findOne({ userId, doctorId });

    if (existing) {
        await savedCol.deleteOne({ _id: existing._id });
        return {
            ok: true as const,
            status: 200,
            message: "Specialist removed from saved list.",
            data: { doctorId, saved: false },
        };
    }

    await savedCol.insertOne({
        userId,
        doctorId,
        createdAt: new Date(),
    });

    return {
        ok: true as const,
        status: 200,
        message: "Specialist saved to wishlist.",
        data: { doctorId, saved: true },
    };
}

export async function getSavedDoctors(userId: string) {
    const savedCol = getSavedDoctorsCollection();
    const savedRows = await savedCol
        .find({ userId })
        .sort({ createdAt: -1 })
        .toArray();

    const doctorObjectIds = savedRows
        .map((row) => row.doctorId)
        .filter((id) => ObjectId.isValid(id))
        .map((id) => new ObjectId(id));

    if (doctorObjectIds.length === 0) {
        return [];
    }

    const docs = await getUsersCollection()
        .find(
            {
                _id: { $in: doctorObjectIds },
                role: "Operator",
                status: "active",
            },
            { projection: { password: 0 } }
        )
        .toArray();

    const enriched = await enrichDoctors(docs, userId);
    const byId = new Map(enriched.map((doc) => [doc._id, doc]));

    return savedRows
        .map((row) => byId.get(row.doctorId))
        .filter((item): item is NonNullable<typeof item> => Boolean(item));
}

export async function listPublicReviews(limitParam?: string) {
    const parsedLimit = Number(limitParam);
    const limit =
        Number.isFinite(parsedLimit) && parsedLimit > 0
            ? Math.min(30, Math.floor(parsedLimit))
            : 12;

    const reviewsCol = getReviewsCollection();
    const appointmentsCol = getAppointmentsCollection();
    const usersCol = getUsersCollection();

    const [reviewDocs, apptDocs] = await Promise.all([
        reviewsCol
            .find({
                comment: { $type: "string", $ne: "" },
                rating: { $gte: 1, $lte: 5 },
            })
            .sort({ updatedAt: -1, createdAt: -1 })
            .limit(limit)
            .toArray(),
        appointmentsCol
            .find({
                rating: { $type: "number" },
                reviewComment: { $type: "string", $ne: "" },
            })
            .sort({ updatedAt: -1, createdAt: -1 })
            .limit(limit)
            .toArray(),
    ]);

    const seenApptIds = new Set(
        reviewDocs
            .map((r) => r.appointmentId)
            .filter((val): val is string => typeof val === "string" && val.length > 0)
    );

    const combined = [
        ...reviewDocs.map((r) => ({
            _id: r._id?.toString() ?? "",
            doctorId: r.doctorId,
            patientName: r.patientName || "Verified Patient",
            location: asOptionalString(r.patientLocation),
            rating: Number(r.rating),
            comment: r.comment,
            createdAt: r.updatedAt ?? r.createdAt ?? new Date(),
        })),
        ...apptDocs
            .filter((a) => !seenApptIds.has(a._id.toString()))
            .map((a) => ({
                _id: a._id.toString(),
                doctorId: String(a.doctorId ?? ""),
                patientName:
                    asOptionalString(a.patientName) ?? "Verified Patient",
                location: undefined as string | undefined,
                rating: Number(a.rating),
                comment: String(a.reviewComment ?? ""),
                createdAt: (a.updatedAt ?? a.createdAt ?? new Date()) as Date,
            })),
    ]
        .filter((item) => item.doctorId && item.comment.trim().length > 0)
        .sort(
            (a, b) =>
                new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        .slice(0, limit);

    const doctorObjectIds = Array.from(
        new Set(
            combined
                .map((item) => item.doctorId)
                .filter((id) => ObjectId.isValid(id))
        )
    ).map((id) => new ObjectId(id));

    const doctorDocs =
        doctorObjectIds.length > 0
            ? await usersCol
                  .find(
                      { _id: { $in: doctorObjectIds } },
                      {
                          projection: {
                              name: 1,
                              department: 1,
                              specialty: 1,
                              location: 1,
                              city: 1,
                          },
                      }
                  )
                  .toArray()
            : [];

    const doctorMap = new Map(doctorDocs.map((d) => [d._id.toString(), d]));

    return combined.map((item) => {
        const doc = doctorMap.get(item.doctorId);
        return {
            _id: item._id,
            doctorId: item.doctorId,
            doctorName: asOptionalString(doc?.name) ?? "CareSync Specialist",
            department:
                asOptionalString(doc?.department) ??
                asOptionalString(doc?.specialty) ??
                "General Medicine",
            location:
                item.location ??
                asOptionalString(doc?.location) ??
                asOptionalString(doc?.city) ??
                "Dhaka",
            patientName: item.patientName,
            rating: item.rating,
            comment: item.comment,
            createdAt: item.createdAt,
        };
    });
}

export async function getDoctorReviews(doctorId: string) {
    if (!ObjectId.isValid(doctorId)) {
        return { ok: false as const, status: 400, message: "Invalid doctor ID." };
    }

    const users = getUsersCollection();
    const doctor = await users.findOne(
        { _id: new ObjectId(doctorId), role: "Operator", status: "active" },
        { projection: { _id: 1, name: 1 } }
    );

    if (!doctor) {
        return { ok: false as const, status: 404, message: "Doctor not found." };
    }

    const reviewsCol = getReviewsCollection();
    const appointmentsCol = getAppointmentsCollection();

    const [reviewDocs, ratedAppointments] = await Promise.all([
        reviewsCol
            .find({ doctorId })
            .sort({ updatedAt: -1, createdAt: -1 })
            .limit(50)
            .toArray(),
        appointmentsCol
            .find({
                doctorId,
                rating: { $type: "number" },
                reviewComment: { $type: "string", $ne: "" },
            })
            .sort({ updatedAt: -1, createdAt: -1 })
            .limit(50)
            .toArray(),
    ]);

    const seenAppointmentIds = new Set(
        reviewDocs
            .map((r) => r.appointmentId)
            .filter((val): val is string => typeof val === "string" && val.length > 0)
    );

    const reviews = [
        ...reviewDocs.map((r) => ({
            _id: r._id?.toString(),
            patientName: r.patientName || "Verified Patient",
            rating: Number(r.rating),
            comment: r.comment,
            createdAt: r.updatedAt ?? r.createdAt,
        })),
        ...ratedAppointments
            .filter((a) => !seenAppointmentIds.has(a._id.toString()))
            .map((a) => ({
                _id: a._id.toString(),
                patientName:
                    asOptionalString(a.patientName) ?? "Verified Patient",
                rating: Number(a.rating),
                comment: String(a.reviewComment ?? ""),
                createdAt: a.updatedAt ?? a.createdAt,
            })),
    ].sort((a, b) => {
        const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return bTime - aTime;
    });

    const reviewsCount = reviews.length;
    const avgRating =
        reviewsCount > 0
            ? Number(
                  (
                      reviews.reduce((sum, item) => sum + item.rating, 0) /
                      reviewsCount
                  ).toFixed(1)
              )
            : 0;

    return {
        ok: true as const,
        status: 200,
        data: {
            reviews,
            rating: avgRating,
            reviewsCount,
        },
    };
}

export async function createDoctorReview(
    doctorId: string,
    patient: { id: string; email: string },
    input: { rating: number; comment: string }
) {
    if (!ObjectId.isValid(doctorId)) {
        return { ok: false as const, status: 400, message: "Invalid doctor ID." };
    }

    const users = getUsersCollection();
    const doctor = await users.findOne(
        { _id: new ObjectId(doctorId), role: "Operator", status: "active" },
        { projection: { _id: 1, name: 1, department: 1, location: 1 } }
    );

    if (!doctor) {
        return { ok: false as const, status: 404, message: "Doctor not found." };
    }

    const patientDoc = ObjectId.isValid(patient.id)
        ? await users.findOne(
              { _id: new ObjectId(patient.id) },
              { projection: { name: 1, location: 1, city: 1 } }
          )
        : null;

    const patientName =
        asOptionalString(patientDoc?.name) ??
        patient.email.split("@")[0] ??
        "Verified Patient";
    const patientLocation =
        asOptionalString(patientDoc?.location) ??
        asOptionalString(patientDoc?.city);

    const reviewsCol = getReviewsCollection();
    const now = new Date();
    const cleanComment = input.comment.trim();

    const filter = {
        doctorId,
        patientId: patient.id,
        appointmentId: { $exists: false },
    };

    const existing = await reviewsCol.findOne(filter);

    if (existing) {
        await reviewsCol.updateOne(
            { _id: existing._id },
            {
                $set: {
                    patientName,
                    ...(patientLocation ? { patientLocation } : {}),
                    rating: input.rating,
                    comment: cleanComment,
                    updatedAt: now,
                },
            }
        );
    } else {
        await reviewsCol.insertOne({
            doctorId,
            patientId: patient.id,
            patientName,
            ...(patientLocation ? { patientLocation } : {}),
            rating: input.rating,
            comment: cleanComment,
            createdAt: now,
            updatedAt: now,
        });
    }

    const updatedStats = await getDoctorReviews(doctorId);

    return {
        ok: true as const,
        status: existing ? 200 : 201,
        message: existing
            ? "Your review has been updated!"
            : "Thank you for your review!",
        data: {
            review: {
                _id: existing?._id?.toString(),
                patientName,
                rating: input.rating,
                comment: cleanComment,
                createdAt: now,
            },
            reviews: updatedStats.ok ? updatedStats.data.reviews : [],
            rating: updatedStats.ok ? updatedStats.data.rating : input.rating,
            reviewsCount: updatedStats.ok ? updatedStats.data.reviewsCount : 1,
        },
    };
}