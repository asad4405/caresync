"use client";

import { useActionState, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Eye,
    EyeOff,
    Stethoscope,
    UserRound,
    BriefcaseMedical,
    Upload,
    Loader2,
    X,
} from "lucide-react";
import { toast } from "sonner";
import { signUp } from "@/lib/auth-client";
import { uploadImageToImgBB } from "@/lib/upload-imgbb";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import { Button } from "@/components/ui/button";
import Image from "next/image";

type RoleChoice = "Patient" | "Operator";

type AuthFormState = {
    error: string | null;
};

const DEPARTMENTS = [
    "Cardiology",
    "Neurology",
    "Pediatrics",
    "Dermatology",
    "Orthopedics",
    "General Medicine",
];

const initialState: AuthFormState = { error: null };

export default function RegisterPage() {
    const router = useRouter();
    const [selectedRole, setSelectedRole] = useState<RoleChoice>("Patient");
    const [showPassword, setShowPassword] = useState(false);
    const [imageUrl, setImageUrl] = useState("");
    const [uploadingImage, setUploadingImage] = useState(false);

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
            toast.success("Profile image uploaded!");
        } catch (err) {
            const message =
                err instanceof Error ? err.message : "Failed to upload image.";
            toast.error(message);
        } finally {
            setUploadingImage(false);
            e.target.value = "";
        }
    }

    const [state, formAction, isPending] = useActionState(
        async (_prev: AuthFormState, formData: FormData): Promise<AuthFormState> => {
            if (uploadingImage) {
                const msg = "Please wait for the profile image upload to finish.";
                toast.error(msg);
                return { error: msg };
            }

            const name = String(formData.get("name") ?? "").trim();
            const email = String(formData.get("email") ?? "").trim();
            const image = String(formData.get("image") ?? "").trim();
            const password = String(formData.get("password") ?? "");
            const role: RoleChoice =
                String(formData.get("role") ?? selectedRole) === "Operator"
                    ? "Operator"
                    : "Patient";

            const strongPassword = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/.test(password);
            if (!strongPassword) {
                const msg =
                    "Password must be at least 6 characters with 1 uppercase and 1 lowercase letter.";
                toast.error(msg);
                return { error: msg };
            }

            if (image) {
                try {
                    const parsed = new URL(image);
                    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
                        const msg =
                            "Profile Image URL must start with http:// or https://.";
                        toast.error(msg);
                        return { error: msg };
                    }
                } catch {
                    const msg = "Please enter a valid Profile Image URL.";
                    toast.error(msg);
                    return { error: msg };
                }
            }

            let operatorFields: Record<string, string | number> = {};
            if (role === "Operator") {
                const department = String(formData.get("department") ?? "").trim();
                const specialty = String(formData.get("specialty") ?? "").trim();
                const bmdcReg = String(formData.get("bmdcReg") ?? "").trim();
                const feeRaw = String(formData.get("consultationFee") ?? "").trim();
                const clinicName = String(formData.get("clinicName") ?? "").trim();
                const location = String(formData.get("location") ?? "").trim();
                const consultationFee = Number(feeRaw);

                if (!department || !specialty || !bmdcReg || !clinicName || !location) {
                    const msg = "Please fill in all specialist credential fields.";
                    toast.error(msg);
                    return { error: msg };
                }

                if (!feeRaw || !Number.isFinite(consultationFee) || consultationFee < 0) {
                    const msg = "Please enter a valid consultation fee (0 or higher).";
                    toast.error(msg);
                    return { error: msg };
                }

                operatorFields = {
                    department,
                    specialty,
                    bmdcReg,
                    consultationFee: Math.round(consultationFee),
                    clinicName,
                    location,
                };
            }

            const { error } = await signUp.email({
                name,
                email,
                password,
                ...(image ? { image } : {}),
                role,
                ...operatorFields,
            } as Parameters<typeof signUp.email>[0]);

            if (error) {
                const msg = error.message || "Registration failed. Try again.";
                toast.error(msg);
                return { error: msg };
            }

            if (role === "Operator") {
                toast.success(
                    "Account created! Your Operator (Doctor/Clinic) account is pending admin approval."
                );
                router.push("/login");
            } else {
                toast.success("Account created successfully!");
                router.push("/dashboard/patient");
            }

            router.refresh();
            return { error: null };
        },
        initialState
    );

    return (
        <div
            className={`mx-auto flex min-h-[calc(100vh-8rem)] items-center justify-center py-10 transition-all ${
                selectedRole === "Operator" ? "max-w-lg" : "max-w-md"
            }`}
        >
            <div className="w-full rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm md:p-8">
                <div className="mb-6 flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white">
                        <Stethoscope className="h-5 w-5" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold">Create Account</h1>
                        <p className="text-xs text-muted-foreground">
                            Select Patient or Doctor/Operator to register
                        </p>
                    </div>
                </div>

                <form action={formAction} className="space-y-4">
                    <input type="hidden" name="role" value={selectedRole} />

                    {/* Role Selection Cards */}
                    <div>
                        <span className="mb-1.5 block text-sm font-medium">
                            Register As
                        </span>
                        <div className="grid grid-cols-2 gap-2.5">
                            <button
                                type="button"
                                onClick={() => setSelectedRole("Patient")}
                                className={`flex cursor-pointer flex-col items-start rounded-xl border p-3 text-left transition ${
                                    selectedRole === "Patient"
                                        ? "border-teal-600 bg-teal-500/10 ring-1 ring-teal-600"
                                        : "border-input bg-background hover:bg-muted/60"
                                }`}
                            >
                                <div className="flex items-center gap-1.5 text-sm font-semibold">
                                    <UserRound className="h-4 w-4 text-teal-600" />
                                    Patient
                                </div>
                                <span className="mt-0.5 text-[11px] text-muted-foreground">
                                    Active immediately
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setSelectedRole("Operator")}
                                className={`flex cursor-pointer flex-col items-start rounded-xl border p-3 text-left transition ${
                                    selectedRole === "Operator"
                                        ? "border-teal-600 bg-teal-500/10 ring-1 ring-teal-600"
                                        : "border-input bg-background hover:bg-muted/60"
                                }`}
                            >
                                <div className="flex items-center gap-1.5 text-sm font-semibold">
                                    <BriefcaseMedical className="h-4 w-4 text-teal-600" />
                                    Operator
                                </div>
                                <span className="mt-0.5 text-[11px] font-medium text-foreground/80">
                                    Doctor &amp; Clinic
                                </span>
                                <span className="mt-0.5 text-[10px] text-muted-foreground">
                                    Pending approval
                                </span>
                            </button>
                        </div>
                    </div>

                    <div>
                        <label htmlFor="name" className="mb-1.5 block text-sm font-medium">
                            Full Name
                        </label>
                        <input
                            id="name"
                            name="name"
                            type="text"
                            required
                            placeholder="Md. Asaduzzaman"
                            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        />
                    </div>

                    <div>
                        <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
                            Email
                        </label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            required
                            placeholder="you@example.com"
                            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        />
                    </div>

                    {/* Profile Image Upload + Optional Direct URL */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label htmlFor="image" className="block text-sm font-medium">
                                Profile Image{" "}
                                <span className="text-xs font-normal text-muted-foreground">
                                    (optional)
                                </span>
                            </label>
                            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-input bg-background px-2.5 py-1 text-xs font-medium transition-colors hover:bg-muted">
                                {uploadingImage ? (
                                    <>
                                        <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-600" />
                                        Uploading...
                                    </>
                                ) : (
                                    <>
                                        <Upload className="h-3.5 w-3.5 text-teal-600" />
                                        Upload Photo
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

                        <div className="flex items-center gap-2.5">
                            {imageUrl && (
                                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-border">
                                    <Image
                                        src={imageUrl}
                                        alt="Profile preview"
                                        fill
                                        sizes="40px"
                                        unoptimized
                                        className="object-cover"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setImageUrl("")}
                                        aria-label="Remove image"
                                        className="absolute top-0.5 right-0.5 z-10 flex h-4 w-4 cursor-pointer items-center justify-center rounded-full bg-black/70 text-white"
                                    >
                                        <X className="h-2.5 w-2.5" />
                                    </button>
                                </div>
                            )}

                            <input
                                id="image"
                                name="image"
                                type="url"
                                value={imageUrl}
                                onChange={(e) => setImageUrl(e.target.value)}
                                placeholder="Upload photo or paste image URL"
                                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            />
                        </div>
                    </div>

                    {selectedRole === "Operator" && (
                        <div className="space-y-3 rounded-xl border border-teal-200/80 bg-teal-50/40 p-4 dark:border-teal-900/70 dark:bg-teal-950/20">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                                Specialist Credentials
                            </p>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="department"
                                        className="mb-1 block text-xs font-medium text-foreground"
                                    >
                                        Department
                                    </label>
                                    <select
                                        id="department"
                                        name="department"
                                        defaultValue="Cardiology"
                                        required
                                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    >
                                        {DEPARTMENTS.map((dept) => (
                                            <option key={dept} value={dept}>
                                                {dept}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label
                                        htmlFor="specialty"
                                        className="mb-1 block text-xs font-medium text-foreground"
                                    >
                                        Specialty Title
                                    </label>
                                    <input
                                        id="specialty"
                                        name="specialty"
                                        type="text"
                                        required
                                        placeholder="e.g. Consultant Cardiologist"
                                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="bmdcReg"
                                        className="mb-1 block text-xs font-medium text-foreground"
                                    >
                                        BMDC / License Number
                                    </label>
                                    <input
                                        id="bmdcReg"
                                        name="bmdcReg"
                                        type="text"
                                        required
                                        placeholder="BMDC-A-12345"
                                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="consultationFee"
                                        className="mb-1 block text-xs font-medium text-foreground"
                                    >
                                        Consultation Fee (BDT)
                                    </label>
                                    <input
                                        id="consultationFee"
                                        name="consultationFee"
                                        type="number"
                                        min="0"
                                        step="1"
                                        required
                                        defaultValue="1000"
                                        placeholder="1000"
                                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="clinicName"
                                        className="mb-1 block text-xs font-medium text-foreground"
                                    >
                                        Clinic Affiliation
                                    </label>
                                    <input
                                        id="clinicName"
                                        name="clinicName"
                                        type="text"
                                        required
                                        placeholder="Clinic or Hospital Name"
                                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="location"
                                        className="mb-1 block text-xs font-medium text-foreground"
                                    >
                                        City
                                    </label>
                                    <input
                                        id="location"
                                        name="location"
                                        type="text"
                                        required
                                        defaultValue="Dhaka"
                                        placeholder="Dhaka"
                                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    <div>
                        <label
                            htmlFor="password"
                            className="mb-1.5 block text-sm font-medium"
                        >
                            Password
                        </label>
                        <div className="relative">
                            <input
                                id="password"
                                name="password"
                                type={showPassword ? "text" : "password"}
                                required
                                minLength={6}
                                placeholder="Min 6 chars, 1 uppercase & 1 lowercase"
                                className="h-10 w-full rounded-lg border border-input bg-background pr-10 pl-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-muted-foreground transition-colors hover:text-foreground"
                            >
                                {showPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                    </div>

                    {state.error && (
                        <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-400">
                            {state.error}
                        </p>
                    )}

                    <Button
                        type="submit"
                        disabled={isPending || uploadingImage}
                        className="h-10 w-full cursor-pointer bg-teal-600 text-white hover:bg-teal-700"
                    >
                        {isPending
                            ? "Creating account..."
                            : `Register as ${selectedRole}`}
                    </Button>
                </form>

                <div className="my-5 flex items-center gap-3">
                    <div className="h-px flex-1 bg-border" />
                    <span className="text-xs uppercase text-muted-foreground">or</span>
                    <div className="h-px flex-1 bg-border" />
                </div>

                <div className="space-y-2">
                    <GoogleSignInButton label="Continue with Google (Patient)" />
                    <p className="text-center text-[11px] text-muted-foreground">
                        Google sign-up always creates a Patient account. Doctors/Clinics should register with email above.
                    </p>
                </div>

                <p className="mt-5 text-center text-sm text-muted-foreground">
                    Already have an account?{" "}
                    <Link
                        href="/login"
                        className="font-medium text-teal-600 hover:underline dark:text-teal-400"
                    >
                        Login
                    </Link>
                </p>
            </div>
        </div>
    );
}