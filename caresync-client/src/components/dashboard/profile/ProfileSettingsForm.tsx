"use client";

import { useState, useTransition, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
    BriefcaseMedical,
    Loader2,
    Save,
    ShieldCheck,
    Upload,
    UserRound,
    X,
} from "lucide-react";
import { toast } from "sonner";
import { updateUser } from "@/lib/auth-client";
import { uploadImageToImgBB } from "@/lib/upload-imgbb";
import {
    updateMyProfileAction,
    type UpdateProfileInput,
    type UserProfile,
} from "@/lib/actions/profile/profile.actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const DEPARTMENTS = [
    "Cardiology",
    "Neurology",
    "Pediatrics",
    "Dermatology",
    "Orthopedics",
    "General Medicine",
];

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

interface ProfileSettingsFormProps {
    initialProfile: UserProfile;
}

function splitCommaList(value: string): string[] {
    return value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
}

export default function ProfileSettingsForm({
    initialProfile,
}: ProfileSettingsFormProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [uploadingImage, setUploadingImage] = useState(false);

    // Common fields
    const [name, setName] = useState(initialProfile.name ?? "");
    const [imageUrl, setImageUrl] = useState(initialProfile.image ?? "");
    const [phone, setPhone] = useState(initialProfile.phone ?? "");
    const [location, setLocation] = useState(initialProfile.location ?? "");
    const [bio, setBio] = useState(initialProfile.bio ?? "");

    // Patient fields
    const [bloodGroup, setBloodGroup] = useState(
        initialProfile.bloodGroup ?? ""
    );
    const [gender, setGender] = useState(initialProfile.gender ?? "");
    const [dateOfBirth, setDateOfBirth] = useState(
        initialProfile.dateOfBirth ?? ""
    );
    const [emergencyContact, setEmergencyContact] = useState(
        initialProfile.emergencyContact ?? ""
    );

    // Operator (Doctor / Clinic) fields
    const [department, setDepartment] = useState(
        initialProfile.department ?? ""
    );
    const [specialty, setSpecialty] = useState(initialProfile.specialty ?? "");
    const [clinicName, setClinicName] = useState(
        initialProfile.clinicName ?? ""
    );
    const [consultationFee, setConsultationFee] = useState(
        initialProfile.consultationFee !== undefined
            ? String(initialProfile.consultationFee)
            : ""
    );
    const [experienceYears, setExperienceYears] = useState(
        initialProfile.experienceYears !== undefined
            ? String(initialProfile.experienceYears)
            : ""
    );
    const [bmdcReg, setBmdcReg] = useState(initialProfile.bmdcReg ?? "");
    const [licenseDocumentUrl, setLicenseDocumentUrl] = useState(
        initialProfile.licenseDocumentUrl ?? ""
    );
    const [uploadingLicense, setUploadingLicense] = useState(false);
    const [qualifications, setQualifications] = useState(
        (initialProfile.qualifications ?? []).join(", ")
    );
    const [languages, setLanguages] = useState(
        (initialProfile.languages ?? []).join(", ")
    );

    async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error("Please select a valid image file (JPG, PNG, WebP).");
            return;
        }

        const maxSizeMb = 5;
        if (file.size > maxSizeMb * 1024 * 1024) {
            toast.error(`Image must be smaller than ${maxSizeMb}MB.`);
            return;
        }

        setUploadingImage(true);
        try {
            const uploadedUrl = await uploadImageToImgBB(file);
            setImageUrl(uploadedUrl);
            toast.success("Avatar uploaded! Click Save Changes to apply.");
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Failed to upload image."
            );
        } finally {
            setUploadingImage(false);
            e.target.value = "";
        }
    }

    async function handleLicenseChange(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error("Please select a valid image of your medical license (JPG, PNG, WebP).");
            return;
        }

        setUploadingLicense(true);
        try {
            const uploadedUrl = await uploadImageToImgBB(file);
            setLicenseDocumentUrl(uploadedUrl);
            toast.success("Medical license uploaded! Click Save Changes to submit.");
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Failed to upload certificate."
            );
        } finally {
            setUploadingLicense(false);
            e.target.value = "";
        }
    }

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (uploadingImage) {
            toast.error("Please wait for the image upload to finish.");
            return;
        }

        const trimmedName = name.trim();
        if (trimmedName.length < 2) {
            toast.error("Full name must be at least 2 characters.");
            return;
        }

        const trimmedImage = imageUrl.trim();
        if (trimmedImage) {
            try {
                const parsed = new URL(trimmedImage);
                if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
                    toast.error("Avatar URL must start with http:// or https://.");
                    return;
                }
            } catch {
                toast.error("Please enter a valid Avatar URL.");
                return;
            }
        }

        const payload: UpdateProfileInput = {
            name: trimmedName,
            image: trimmedImage,
            phone: phone.trim(),
            location: location.trim(),
            bio: bio.trim(),
        };

        if (initialProfile.role === "Patient") {
            payload.bloodGroup = bloodGroup;
            payload.gender = gender;
            payload.dateOfBirth = dateOfBirth;
            payload.emergencyContact = emergencyContact.trim();
        }

        if (initialProfile.role === "Operator") {
            if (consultationFee.trim() !== "") {
                const parsedFee = Number(consultationFee);
                if (!Number.isFinite(parsedFee) || parsedFee < 0) {
                    toast.error("Consultation fee must be a valid non-negative number.");
                    return;
                }
                payload.consultationFee = parsedFee;
            }

            if (experienceYears.trim() !== "") {
                const parsedExp = Number(experienceYears);
                if (!Number.isFinite(parsedExp) || parsedExp < 0 || parsedExp > 80) {
                    toast.error("Experience years must be between 0 and 80.");
                    return;
                }
                payload.experienceYears = parsedExp;
            }

            payload.department = department;
            payload.specialty = specialty.trim();
            payload.clinicName = clinicName.trim();
            payload.bmdcReg = bmdcReg.trim();
            payload.licenseDocumentUrl = licenseDocumentUrl.trim();
            payload.qualifications = splitCommaList(qualifications);
            payload.languages = splitCommaList(languages);
        }

        startTransition(async () => {
            const res = await updateMyProfileAction(payload);
            if (!res.success) {
                toast.error(res.message);
                return;
            }

            try {
                await updateUser({
                    name: trimmedName,
                    image: trimmedImage || undefined,
                });
            } catch {
                // Backend DB already updated; session sync failure is non-fatal
            }

            toast.success(res.message);
            router.refresh();
        });
    }

    const initials = (name || initialProfile.email || "U")
        .split(" ")
        .map((s) => s[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Avatar & Account Header */}
            <section className="rounded-2xl border border-border bg-card p-5 shadow-xs">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                        <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted">
                            {imageUrl ? (
                                <>
                                    <Image
                                        src={imageUrl}
                                        alt={name || "Profile avatar"}
                                        fill
                                        sizes="80px"
                                        unoptimized
                                        className="object-cover"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setImageUrl("")}
                                        aria-label="Remove avatar"
                                        className="absolute top-1 right-1 z-10 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-black/75 text-white"
                                    >
                                        <X className="h-3 w-3" />
                                    </button>
                                </>
                            ) : (
                                <span className="text-lg font-bold text-teal-600">
                                    {initials}
                                </span>
                            )}
                        </div>

                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <h2 className="text-lg font-semibold text-foreground">
                                    {name || initialProfile.email}
                                </h2>
                                <Badge variant="outline">{initialProfile.role}</Badge>
                                {initialProfile.role === "Operator" &&
                                    initialProfile.verified && (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                            <ShieldCheck className="h-3 w-3" />
                                            Verified
                                        </span>
                                    )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {initialProfile.email}
                            </p>
                        </div>
                    </div>

                    <label className="inline-flex cursor-pointer items-center gap-2 self-start rounded-xl border border-input bg-background px-3.5 py-2 text-xs font-medium transition hover:bg-muted sm:self-auto">
                        {uploadingImage ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin text-teal-600" />
                                Uploading Avatar...
                            </>
                        ) : (
                            <>
                                <Upload className="h-4 w-4 text-teal-600" />
                                Upload Photo (ImgBB)
                            </>
                        )}
                        <input
                            type="file"
                            accept="image/*"
                            disabled={uploadingImage}
                            onChange={handleFileChange}
                            className="sr-only"
                        />
                    </label>
                </div>

                <div className="mt-4">
                    <label
                        htmlFor="profile-image-url"
                        className="mb-1.5 block text-xs font-medium text-muted-foreground"
                    >
                        Or paste Avatar Image URL
                    </label>
                    <input
                        id="profile-image-url"
                        type="url"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        placeholder="https://i.ibb.co/..."
                        className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    />
                </div>
            </section>

            {/* Personal Information */}
            <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xs">
                <div className="flex items-center gap-2 border-b border-border pb-3">
                    <UserRound className="h-4 w-4 text-teal-600" />
                    <h3 className="text-sm font-semibold text-foreground">
                        Personal Information
                    </h3>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label
                            htmlFor="profile-name"
                            className="mb-1.5 block text-xs font-medium text-muted-foreground"
                        >
                            Full Name *
                        </label>
                        <input
                            id="profile-name"
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your full name"
                            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="profile-email"
                            className="mb-1.5 block text-xs font-medium text-muted-foreground"
                        >
                            Email Address
                        </label>
                        <input
                            id="profile-email"
                            type="email"
                            disabled
                            value={initialProfile.email}
                            className="h-10 w-full cursor-not-allowed rounded-xl border border-input bg-muted/60 px-3 text-sm text-muted-foreground"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="profile-phone"
                            className="mb-1.5 block text-xs font-medium text-muted-foreground"
                        >
                            Phone Number
                        </label>
                        <input
                            id="profile-phone"
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+880 1XXX-XXXXXX"
                            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="profile-location"
                            className="mb-1.5 block text-xs font-medium text-muted-foreground"
                        >
                            City / Location
                        </label>
                        <input
                            id="profile-location"
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="e.g. Dhaka, Bangladesh"
                            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        />
                    </div>
                </div>

                <div>
                    <label
                        htmlFor="profile-bio"
                        className="mb-1.5 block text-xs font-medium text-muted-foreground"
                    >
                        {initialProfile.role === "Operator"
                            ? "Clinical Biography"
                            : "Bio / About"}
                    </label>
                    <textarea
                        id="profile-bio"
                        rows={3}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder={
                            initialProfile.role === "Operator"
                                ? "Share your clinical background, expertise, and approach to patient care..."
                                : "Write a short bio..."
                        }
                        className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    />
                </div>
            </section>

            {/* Patient-specific fields */}
            {initialProfile.role === "Patient" && (
                <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xs">
                    <div className="border-b border-border pb-3">
                        <h3 className="text-sm font-semibold text-foreground">
                            Patient Health Details
                        </h3>
                        <p className="text-xs text-muted-foreground">
                            Optional medical contact info used during consultations.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label
                                htmlFor="patient-blood"
                                className="mb-1.5 block text-xs font-medium text-muted-foreground"
                            >
                                Blood Group
                            </label>
                            <select
                                id="patient-blood"
                                value={bloodGroup}
                                onChange={(e) => setBloodGroup(e.target.value)}
                                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            >
                                <option value="">Select blood group</option>
                                {BLOOD_GROUPS.map((group) => (
                                    <option key={group} value={group}>
                                        {group}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label
                                htmlFor="patient-gender"
                                className="mb-1.5 block text-xs font-medium text-muted-foreground"
                            >
                                Gender
                            </label>
                            <select
                                id="patient-gender"
                                value={gender}
                                onChange={(e) => setGender(e.target.value)}
                                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            >
                                <option value="">Select gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div>
                            <label
                                htmlFor="patient-dob"
                                className="mb-1.5 block text-xs font-medium text-muted-foreground"
                            >
                                Date of Birth
                            </label>
                            <input
                                id="patient-dob"
                                type="date"
                                value={dateOfBirth}
                                onChange={(e) => setDateOfBirth(e.target.value)}
                                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="patient-emergency"
                                className="mb-1.5 block text-xs font-medium text-muted-foreground"
                            >
                                Emergency Contact
                            </label>
                            <input
                                id="patient-emergency"
                                type="text"
                                value={emergencyContact}
                                onChange={(e) => setEmergencyContact(e.target.value)}
                                placeholder="Name & phone number"
                                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            />
                        </div>
                    </div>
                </section>
            )}

            {/* Operator (Doctor / Clinic) specific fields */}
            {initialProfile.role === "Operator" && (
                <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xs">
                    <div className="flex items-center gap-2 border-b border-border pb-3">
                        <BriefcaseMedical className="h-4 w-4 text-teal-600" />
                        <div>
                            <h3 className="text-sm font-semibold text-foreground">
                                Specialist &amp; Clinic Details
                            </h3>
                            <p className="text-xs text-muted-foreground">
                                Displayed publicly on the Find Specialists directory and booking cards.
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label
                                htmlFor="operator-department"
                                className="mb-1.5 block text-xs font-medium text-muted-foreground"
                            >
                                Department
                            </label>
                            <select
                                id="operator-department"
                                value={department}
                                onChange={(e) => setDepartment(e.target.value)}
                                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            >
                                <option value="">Select department</option>
                                {DEPARTMENTS.map((dept) => (
                                    <option key={dept} value={dept}>
                                        {dept}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label
                                htmlFor="operator-specialty"
                                className="mb-1.5 block text-xs font-medium text-muted-foreground"
                            >
                                Specialty Title
                            </label>
                            <input
                                id="operator-specialty"
                                type="text"
                                value={specialty}
                                onChange={(e) => setSpecialty(e.target.value)}
                                placeholder="e.g. Senior Interventional Cardiologist"
                                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="operator-clinic"
                                className="mb-1.5 block text-xs font-medium text-muted-foreground"
                            >
                                Clinic / Hospital Name
                            </label>
                            <input
                                id="operator-clinic"
                                type="text"
                                value={clinicName}
                                onChange={(e) => setClinicName(e.target.value)}
                                placeholder="e.g. CareSync Heart Center"
                                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="operator-fee"
                                className="mb-1.5 block text-xs font-medium text-muted-foreground"
                            >
                                Default Consultation Fee (BDT)
                            </label>
                            <input
                                id="operator-fee"
                                type="number"
                                min={0}
                                value={consultationFee}
                                onChange={(e) => setConsultationFee(e.target.value)}
                                placeholder="e.g. 1200"
                                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="operator-exp"
                                className="mb-1.5 block text-xs font-medium text-muted-foreground"
                            >
                                Years of Experience
                            </label>
                            <input
                                id="operator-exp"
                                type="number"
                                min={0}
                                max={80}
                                value={experienceYears}
                                onChange={(e) => setExperienceYears(e.target.value)}
                                placeholder="e.g. 10"
                                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="operator-bmdc"
                                className="mb-1.5 block text-xs font-medium text-muted-foreground"
                            >
                                Medical Registration (BMDC Reg No.)
                            </label>
                            <input
                                id="operator-bmdc"
                                type="text"
                                value={bmdcReg}
                                onChange={(e) => setBmdcReg(e.target.value)}
                                placeholder="e.g. A-48291"
                                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="operator-qualifications"
                                className="mb-1.5 block text-xs font-medium text-muted-foreground"
                            >
                                Qualifications (comma-separated)
                            </label>
                            <input
                                id="operator-qualifications"
                                type="text"
                                value={qualifications}
                                onChange={(e) => setQualifications(e.target.value)}
                                placeholder="MBBS, FCPS, MD"
                                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="operator-languages"
                                className="mb-1.5 block text-xs font-medium text-muted-foreground"
                            >
                                Languages Spoken (comma-separated)
                            </label>
                            <input
                                id="operator-languages"
                                type="text"
                                value={languages}
                                onChange={(e) => setLanguages(e.target.value)}
                                placeholder="English, Bengali"
                                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                                <label
                                    htmlFor="operator-license"
                                    className="block text-xs font-medium text-muted-foreground"
                                >
                                    Medical License / Certificate URL (Reviewed by Admin)
                                </label>
                                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-input bg-background px-2.5 py-1 text-xs font-medium transition hover:bg-muted">
                                    {uploadingLicense ? (
                                        <>
                                            <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-600" />
                                            Uploading...
                                        </>
                                    ) : (
                                        <>
                                            <Upload className="h-3.5 w-3.5 text-teal-600" />
                                            Upload Certificate (ImgBB)
                                        </>
                                    )}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        disabled={uploadingLicense}
                                        onChange={handleLicenseChange}
                                        className="sr-only"
                                    />
                                </label>
                            </div>
                            <input
                                id="operator-license"
                                type="url"
                                value={licenseDocumentUrl}
                                onChange={(e) => setLicenseDocumentUrl(e.target.value)}
                                placeholder="https://i.ibb.co/... (BMDC certificate / medical license)"
                                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            />
                        </div>
                    </div>
                </section>
            )}

            <div className="flex justify-end">
                <Button
                    type="submit"
                    disabled={isPending || uploadingImage}
                    className="h-10 cursor-pointer rounded-xl bg-teal-600 px-5 text-white hover:bg-teal-700"
                >
                    {isPending ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Saving Changes...
                        </>
                    ) : (
                        <>
                            <Save className="mr-2 h-4 w-4" />
                            Save Changes
                        </>
                    )}
                </Button>
            </div>
        </form>
    );
}
