import { ObjectId } from "mongodb";
import {
    getDepartmentsCollection,
    type DepartmentDocument,
} from "./departments.model.js";

const DEFAULT_DEPARTMENTS: Array<{ name: string; description: string }> = [
    {
        name: "Cardiology",
        description: "Heart health, hypertension, ECG reviews, and preventive cardiac care.",
    },
    {
        name: "Neurology",
        description: "Care for migraines, nerve disorders, and stroke recovery.",
    },
    {
        name: "Pediatrics",
        description: "Child wellness, immunization guidance, and pediatric care.",
    },
    {
        name: "Dermatology",
        description: "Treatment for skin allergies, eczema, acne, and hair care.",
    },
    {
        name: "Orthopedics",
        description: "Joint pain management, sports injuries, and spine care.",
    },
    {
        name: "General Medicine",
        description: "Primary consultations, fever triage, and diabetes management.",
    },
];

function toSlug(name: string): string {
    return name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

export async function listDepartments() {
    const col = getDepartmentsCollection();
    const count = await col.countDocuments();
    if (count === 0) {
        const now = new Date();
        const seedDocs: DepartmentDocument[] = DEFAULT_DEPARTMENTS.map((d) => ({
            name: d.name,
            slug: toSlug(d.name),
            description: d.description,
            createdAt: now,
            updatedAt: now,
        }));
        await col.insertMany(seedDocs);
    }

    return col.find({}).sort({ name: 1 }).toArray();
}

export async function createDepartment(input: {
    name: string;
    description: string;
}) {
    const col = getDepartmentsCollection();
    const cleanName = input.name.trim();
    const slug = toSlug(cleanName);

    const existing = await col.findOne({
        $or: [{ slug }, { name: { $regex: `^${cleanName}$`, $options: "i" } }],
    });

    if (existing) {
        return { conflict: true as const };
    }

    const now = new Date();
    const doc: DepartmentDocument = {
        name: cleanName,
        slug,
        description: input.description.trim(),
        createdAt: now,
        updatedAt: now,
    };

    const result = await col.insertOne(doc);
    return { conflict: false as const, data: { _id: result.insertedId, ...doc } };
}

export async function deleteDepartment(id: string) {
    if (!ObjectId.isValid(id)) {
        return { invalid: true as const };
    }
    const res = await getDepartmentsCollection().deleteOne({
        _id: new ObjectId(id),
    });
    if (res.deletedCount === 0) {
        return { notFound: true as const };
    }
    return { deleted: true as const };
}
