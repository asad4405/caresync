import { ObjectId } from "mongodb";
import {
    getSlotsCollection,
    getUsersCollection,
    type DoctorQueryParams,
} from "./doctors.model.js";

function escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function listDoctors(query: DoctorQueryParams) {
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
        filter.location = {
            $regex: escapeRegex(locationFilter),
            $options: "i",
        };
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

    const [items, total] = await Promise.all([
        users
            .find(filter, { projection: { password: 0 } })
            .sort(sortOption)
            .skip(skip)
            .limit(limit)
            .toArray(),
        users.countDocuments(filter),
    ]);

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

export async function getDoctorById(id: string) {
    if (!ObjectId.isValid(id)) {
        return null;
    }

    const users = getUsersCollection();
    const slots = getSlotsCollection();

    const doctor = await users.findOne(
        { _id: new ObjectId(id), role: "Operator", status: "active" },
        { projection: { password: 0 } }
    );

    if (!doctor) {
        return null;
    }

    const availableSlots = await slots
        .find({
            doctorId: id,
            isBooked: { $ne: true },
        })
        .sort({ date: 1, startTime: 1 })
        .toArray();

    return {
        doctor,
        availableSlots,
    };
}