import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
    Award,
    BriefcaseMedical,
    Building2,
    Globe,
    MapPin,
    ShieldCheck,
    Star,
} from "lucide-react";
import SaveDoctorButton from "@/components/doctors/SaveDoctorButton";
import SlotBookingPanel from "@/components/doctors/SlotBookingPanel";
import { getDoctorByIdAction } from "@/lib/actions/web/web.actions";

interface DoctorDetailPageProps {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ error?: string }>;
}

async function DoctorDetailContent({
    params,
    searchParams,
}: DoctorDetailPageProps) {
    const { id } = await params;
    const { error } = await searchParams;
    const result = await getDoctorByIdAction(id);

    if (!result?.data?.doctor) {
        notFound();
    }

    const { doctor, availableSlots } = result.data;
    const reviews = doctor.reviews ?? [];
    const qualifications = doctor.qualifications ?? ["MBBS", "FCPS"];
    const languages = doctor.languages ?? ["English", "Bengali"];

    return (
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            <div className="space-y-6 lg:col-span-7">
                <section className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                    <div className="flex flex-col gap-5 sm:flex-row">
                        <div className="relative h-36 w-36 shrink-0 overflow-hidden rounded-2xl bg-neutral-100 dark:bg-neutral-800">
                            {doctor.image ? (
                                <Image
                                    src={doctor.image}
                                    alt={doctor.name}
                                    fill
                                    sizes="144px"
                                    unoptimized
                                    className="object-cover object-top"
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center text-xs text-neutral-400">
                                    No Photo
                                </div>
                            )}
                        </div>

                        <div className="flex-1 space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded-md bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-700 dark:bg-teal-950/50 dark:text-teal-300">
                                        {doctor.department}
                                    </span>
                                    {(doctor.verified ?? doctor.isVerified) && (
                                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                                            <ShieldCheck className="h-3.5 w-3.5" />
                                            Verified Specialist
                                        </span>
                                    )}
                                </div>

                                <SaveDoctorButton
                                    doctorId={doctor._id}
                                    initialSaved={Boolean(doctor.saved)}
                                    variant="pill"
                                />
                            </div>

                            <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                                {doctor.name}
                            </h1>
                            <p className="text-sm text-neutral-500 dark:text-neutral-400">
                                {doctor.specialty || `${doctor.department} Specialist`}
                            </p>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-neutral-600 dark:text-neutral-300">
                                <span className="inline-flex items-center gap-1 font-medium text-amber-600">
                                    <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                                    {(doctor.rating ?? 4.9).toFixed(1)} ({doctor.reviewsCount ?? reviews.length} reviews)
                                </span>
                                {typeof doctor.experienceYears === "number" &&
                                    doctor.experienceYears > 0 && (
                                        <span className="inline-flex items-center gap-1">
                                            <BriefcaseMedical className="h-3.5 w-3.5 text-neutral-400" />
                                            {doctor.experienceYears} years experience
                                        </span>
                                    )}
                                {doctor.bmdcReg && (
                                    <span className="inline-flex items-center gap-1">
                                        <Award className="h-3.5 w-3.5 text-neutral-400" />
                                        Reg: {doctor.bmdcReg}
                                    </span>
                                )}
                            </div>

                            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                                <span className="inline-flex items-center gap-1">
                                    <Building2 className="h-3.5 w-3.5" />
                                    {doctor.clinicName || "CareSync Partner Clinic"}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                    <MapPin className="h-3.5 w-3.5" />
                                    {doctor.location || "Dhaka"}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                    <Globe className="h-3.5 w-3.5" />
                                    {languages.join(", ")}
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="space-y-3 rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                    <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                        Clinical Biography &amp; Qualifications
                    </h2>
                    <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                        {doctor.bio ||
                            "Dedicated specialist providing evidence-based diagnosis, personalized care plans, and follow-up consultations."}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                        {qualifications.map((q) => (
                            <span
                                key={q}
                                className="rounded-lg bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
                            >
                                {q}
                            </span>
                        ))}
                    </div>
                </section>

                <section className="space-y-3 rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                    <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                        Patient Reviews ({reviews.length})
                    </h2>
                    {reviews.length === 0 ? (
                        <p className="text-sm text-neutral-500">
                            No written reviews yet for this specialist.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {reviews.map((rev, i) => (
                                <div
                                    key={rev._id ?? i}
                                    className="rounded-xl border border-neutral-100 p-3.5 text-sm dark:border-neutral-800"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="font-medium">{rev.patientName}</span>
                                        <span className="text-xs font-semibold text-amber-600">
                                            ★ {rev.rating.toFixed(1)}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-300">
                                        {rev.comment}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <Link
                    href="/doctors"
                    className="inline-block text-xs font-medium text-teal-600 hover:underline"
                >
                    ← Back to all specialists
                </Link>
            </div>

            <div className="lg:col-span-5">
                <SlotBookingPanel
                    doctorId={doctor._id}
                    consultationFee={doctor.consultationFee}
                    slots={availableSlots}
                    errorMessage={error}
                />
            </div>
        </div>
    );
}

export default function DoctorDetailPage({
    params,
    searchParams,
}: DoctorDetailPageProps) {
    return (
        <main className="mx-auto max-w-6xl px-4 py-10">
            <Suspense
                fallback={
                    <div className="grid gap-6 lg:grid-cols-12">
                        <div className="h-96 animate-pulse rounded-2xl border border-border bg-card lg:col-span-7" />
                        <div className="h-96 animate-pulse rounded-2xl border border-border bg-card lg:col-span-5" />
                    </div>
                }
            >
                <DoctorDetailContent params={params} searchParams={searchParams} />
            </Suspense>
        </main>
    );
}
