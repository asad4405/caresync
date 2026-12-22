import Link from "next/link";
import { RotateCcw, Search } from "lucide-react";

const DEPARTMENTS = [
    "Cardiology",
    "Neurology",
    "Pediatrics",
    "Dermatology",
    "Orthopedics",
    "General Medicine",
];

interface DoctorsFilterBarProps {
    values: {
        search?: string;
        department?: string;
        specialty?: string;
        location?: string;
        city?: string;
        minFee?: string;
        maxFee?: string;
        sort?: string;
    };
}

export default function DoctorsFilterBar({ values }: DoctorsFilterBarProps) {
    const rawDepartment = values.department ?? values.specialty ?? "";
    const selectedDepartment =
        DEPARTMENTS.find(
            (dept) => dept.toLowerCase() === rawDepartment.trim().toLowerCase()
        ) ?? "";
    const selectedLocation = values.location ?? values.city ?? "";

    return (
        <form
            action="/doctors"
            method="GET"
            className="rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900"
        >
            <input type="hidden" name="page" value="1" />

            <div className="grid gap-3 md:grid-cols-12 md:items-end">
                <div className="md:col-span-3">
                    <label className="mb-1 block text-xs font-medium text-neutral-600 dark:text-neutral-300">
                        Search Specialist / Clinic
                    </label>
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                        <input
                            type="text"
                            name="search"
                            defaultValue={values.search ?? ""}
                            placeholder="Name, specialty, clinic..."
                            className="w-full rounded-xl border border-neutral-200 bg-neutral-50/60 py-2 pl-9 pr-3 text-sm outline-none focus:border-teal-600 dark:border-neutral-700 dark:bg-neutral-950"
                        />
                    </div>
                </div>

                <div className="md:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-neutral-600 dark:text-neutral-300">
                        Department
                    </label>
                    <select
                        name="department"
                        defaultValue={selectedDepartment}
                        className="w-full rounded-xl border border-teal-500/60 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600 dark:border-neutral-700 dark:bg-neutral-950"
                    >
                        <option value="">All Departments</option>
                        {DEPARTMENTS.map((dept) => (
                            <option key={dept} value={dept}>
                                {dept}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="md:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-neutral-600 dark:text-neutral-300">
                        Location / City
                    </label>
                    <input
                        type="text"
                        name="location"
                        defaultValue={selectedLocation}
                        placeholder="e.g. Dhaka"
                        className="w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-3 py-2 text-sm outline-none focus:border-teal-600 dark:border-neutral-700 dark:bg-neutral-950"
                    />
                </div>

                <div className="grid grid-cols-2 gap-2 md:col-span-2">
                    <div>
                        <label className="mb-1 block text-xs font-medium text-neutral-600 dark:text-neutral-300">
                            Min Fee
                        </label>
                        <input
                            type="number"
                            name="minFee"
                            defaultValue={values.minFee ?? ""}
                            placeholder="500"
                            className="w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-2.5 py-2 text-sm outline-none focus:border-teal-600 dark:border-neutral-700 dark:bg-neutral-950"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-neutral-600 dark:text-neutral-300">
                            Max Fee
                        </label>
                        <input
                            type="number"
                            name="maxFee"
                            defaultValue={values.maxFee ?? ""}
                            placeholder="2000"
                            className="w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-2.5 py-2 text-sm outline-none focus:border-teal-600 dark:border-neutral-700 dark:bg-neutral-950"
                        />
                    </div>
                </div>

                <div className="flex gap-2 md:col-span-3">
                    <select
                        name="sort"
                        defaultValue={values.sort ?? "rating_desc"}
                        aria-label="Sort specialists"
                        className="flex-1 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600 dark:border-neutral-700 dark:bg-neutral-950"
                    >
                        <option value="rating_desc">Top Rated</option>
                        <option value="fee_asc">Fee: Low to High</option>
                        <option value="fee_desc">Fee: High to Low</option>
                        <option value="newest">Newest</option>
                    </select>

                    <Link
                        href="/doctors"
                        title="Reset filters"
                        className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl border border-neutral-200 text-neutral-600 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300"
                    >
                        <RotateCcw className="h-4 w-4" />
                    </Link>

                    <button
                        type="submit"
                        className="rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-teal-700"
                    >
                        Filter
                    </button>
                </div>
            </div>
        </form>
    );
}