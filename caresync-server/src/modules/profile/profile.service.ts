import { ObjectId } from "mongodb";
import type { UserRole } from "../../middlewares/auth.js";
import {
    getUsersCollection,
    type UpdateProfilePayload,
} from "./profile.model.js";

export async function getUserProfile(userId: string) {
    if (!ObjectId.isValid(userId)) {
        return null;
    }

    const user = await getUsersCollection().findOne(
        { _id: new ObjectId(userId) },
        { projection: { password: 0 } }
    );

    if (!user) {
        return null;
    }

    return {
        ...user,
        _id: user._id.toString(),
        verified: Boolean(user.isVerified),
    };
}

export async function updateUserProfile(
    userId: string,
    role: UserRole,
    payload: UpdateProfilePayload
) {
    if (!ObjectId.isValid(userId)) {
        return null;
    }

    const updateDoc: Record<string, unknown> = {
        updatedAt: new Date(),
    };

    if (typeof payload.name === "string") {
        updateDoc.name = payload.name.trim();
    }
    if (typeof payload.image === "string") {
        updateDoc.image = payload.image.trim();
    }
    if (typeof payload.phone === "string") {
        updateDoc.phone = payload.phone.trim();
    }
    if (typeof payload.location === "string") {
        updateDoc.location = payload.location.trim();
    }
    if (typeof payload.bio === "string") {
        updateDoc.bio = payload.bio.trim();
    }

    if (role === "Patient") {
        if (typeof payload.bloodGroup === "string") {
            updateDoc.bloodGroup = payload.bloodGroup.trim();
        }
        if (typeof payload.gender === "string") {
            updateDoc.gender = payload.gender.trim();
        }
        if (typeof payload.dateOfBirth === "string") {
            updateDoc.dateOfBirth = payload.dateOfBirth.trim();
        }
        if (typeof payload.emergencyContact === "string") {
            updateDoc.emergencyContact = payload.emergencyContact.trim();
        }
    }

    if (role === "Operator") {
        if (typeof payload.department === "string") {
            updateDoc.department = payload.department.trim();
        }
        if (typeof payload.specialty === "string") {
            updateDoc.specialty = payload.specialty.trim();
        }
        if (typeof payload.clinicName === "string") {
            updateDoc.clinicName = payload.clinicName.trim();
        }
        if (typeof payload.consultationFee === "number") {
            updateDoc.consultationFee = payload.consultationFee;
        }
        if (typeof payload.experienceYears === "number") {
            updateDoc.experienceYears = payload.experienceYears;
        }
        if (typeof payload.bmdcReg === "string") {
            updateDoc.bmdcReg = payload.bmdcReg.trim();
        }
        if (typeof payload.licenseDocumentUrl === "string") {
            const nextLicenseUrl = payload.licenseDocumentUrl.trim();
            const current = await getUsersCollection().findOne(
                { _id: new ObjectId(userId) },
                { projection: { licenseDocumentUrl: 1 } }
            );
            const prevLicenseUrl =
                typeof current?.licenseDocumentUrl === "string"
                    ? current.licenseDocumentUrl.trim()
                    : "";
            updateDoc.licenseDocumentUrl = nextLicenseUrl;
            if (nextLicenseUrl !== prevLicenseUrl) {
                updateDoc.isVerified = false;
            }
        }
        if (Array.isArray(payload.qualifications)) {
            updateDoc.qualifications = payload.qualifications;
        }
        if (Array.isArray(payload.languages)) {
            updateDoc.languages = payload.languages;
        }
    }

    const updated = await getUsersCollection().findOneAndUpdate(
        { _id: new ObjectId(userId) },
        { $set: updateDoc },
        { returnDocument: "after", projection: { password: 0 } }
    );

    if (!updated) {
        return null;
    }

    return {
        ...updated,
        _id: updated._id.toString(),
        verified: Boolean(updated.isVerified),
    };
}
