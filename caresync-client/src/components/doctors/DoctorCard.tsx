import Image from "next/image";
import Link from "next/link";
import { Building2, MapPin, ShieldCheck, Star } from "lucide-react";
import SaveDoctorButton from "@/components/doctors/SaveDoctorButton";
import type { DoctorItem } from "@/lib/actions/web/web.actions";

interface DoctorCardProps {
    doctor: DoctorItem;
}

export default function DoctorCard({ doctor }: DoctorCardProps) {
    return (
        <article className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm transition hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900">
            <div className="relative h-48 w-full bg-neutral-100 dark:bg-neutral-800">
                {doctor.image ? (
                    <Image
                        src={doctor.image}
                        alt={doctor.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        unoptimized
                        className="object-cover object-top"
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center text-sm font-medium text-neutral-400">
                        No Photo
                    </div>
                )}

                <div className="absolute left-3 top-3 flex items-center gap-1.5">
                    <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-medium text-teal-700 shadow-sm">
                        {doctor.department}
                    </span>
                    {(doctor.verified ?? doctor.isVerified) && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 shadow-sm">
                            <ShieldCheck className="h-3 w-3" />
                            Verified
                        </span>
                    )}
                </div>

                <div className="absolute right-3 top-3">
                    <SaveDoctorButton
                        doctorId={doctor._id}
                        initialSaved={Boolean(doctor.saved)}
                        variant="icon"
                    />
                </div>
            </div>

            <div className="space-y-4 p-4">
                <div className="flex items-start justify-between gap-2">
                    <div>
                        <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                            {doctor.name}
                        </h2>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                            {doctor.specialty || `Consultant ${doctor.department}`}
                        </p>
                    </div>
                    {(doctor.reviewsCount ?? 0) > 0 &&
                    typeof doctor.rating === "number" ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                            {doctor.rating.toFixed(1)}
                        </span>
                    ) : (
                        <span className="shrink-0 rounded-lg bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
                            No reviews
                        </span>
                    )}
                </div>

                <div className="space-y-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                    <p className="flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                        <span className="truncate">
                            {doctor.clinicName || "CareSync Partner Clinic"}
                        </span>
                    </p>
                    <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                        <span>
                            {doctor.location || "Dhaka"}
                            {typeof doctor.experienceYears === "number" &&
                            doctor.experienceYears > 0
                                ? ` · ${doctor.experienceYears} yrs exp`
                                : ""}
                        </span>
                    </p>
                </div>

                <div className="flex items-center justify-between border-t border-neutral-100 pt-3 dark:border-neutral-800">
                    <div>
                        <p className="text-[11px] text-neutral-400">Consultation Fee</p>
                        <p className="text-base font-bold text-teal-700 dark:text-teal-400">
                            ৳{Number(doctor.consultationFee || 0).toLocaleString()}
                        </p>
                    </div>
                    <Link
                        href={`/doctors/${doctor._id}`}
                        className="rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-teal-700"
                    >
                        View & Book
                    </Link>
                </div>
            </div>
        </article>
    );
}