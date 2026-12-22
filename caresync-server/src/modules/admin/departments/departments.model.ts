import type { Collection, ObjectId } from "mongodb";
import { getDb } from "../../../config/db.js";

export interface DepartmentDocument {
    _id?: ObjectId;
    name: string;
    slug: string;
    description: string;
    createdAt: Date;
    updatedAt: Date;
}

export const getDepartmentsCollection = (): Collection<DepartmentDocument> =>
    getDb().collection<DepartmentDocument>("departments");
