import { GoogleGenAI } from "@google/genai";
import {
    getDepartmentsCollection,
    getSlotsCollection,
    getUsersCollection,
    type AiTriageResponseData,
    type SuggestedDoctorSummary,
    type TriageChatMessage,
    type TriageUrgency,
} from "./ai.model.js";

const DEFAULT_DEPARTMENTS = [
    "Cardiology",
    "Neurology",
    "Pediatrics",
    "Dermatology",
    "Orthopedics",
    "General Medicine",
];

const SAFETY_DISCLAIMER =
    "CareSync AI Health Assistant provides preliminary informational triage only and does not replace professional medical advice, diagnosis, or treatment. If you experience severe chest pain, difficulty breathing, sudden weakness, or heavy bleeding, call emergency services (999) or visit the nearest hospital immediately.";

function escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeUrgency(value: unknown): TriageUrgency {
    if (value === "urgent" || value === "soon" || value === "routine") {
        return value;
    }
    return "routine";
}

function asStringList(value: unknown, limit = 4): string[] {
    if (!Array.isArray(value)) return [];
    return value
        .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
        .map((item) => item.trim())
        .slice(0, limit);
}

function matchDepartmentHeuristic(
    text: string,
    departments: string[]
): { department: string; urgency: TriageUrgency } {
    const lower = text.toLowerCase();

    const rules: Array<{ keywords: string[]; dept: string; urgency?: TriageUrgency }> = [
        {
            keywords: ["chest pain", "heart", "palpitation", "blood pressure", "bp", "cardiac", "shortness of breath"],
            dept: "Cardiology",
            urgency: lower.includes("chest pain") || lower.includes("breath") ? "urgent" : "soon",
        },
        {
            keywords: ["headache", "migraine", "dizzy", "dizziness", "seizure", "numbness", "stroke", "nerve", "vertigo"],
            dept: "Neurology",
            urgency: lower.includes("stroke") || lower.includes("seizure") ? "urgent" : "soon",
        },
        {
            keywords: ["child", "baby", "infant", "kid", "toddler", "pediatric", "son", "daughter"],
            dept: "Pediatrics",
            urgency: "soon",
        },
        {
            keywords: ["skin", "rash", "itch", "acne", "eczema", "hair", "allergy", "derma", "pimple"],
            dept: "Dermatology",
            urgency: "routine",
        },
        {
            keywords: ["bone", "joint", "knee", "back pain", "spine", "fracture", "shoulder", "arthritis", "sprain"],
            dept: "Orthopedics",
            urgency: "soon",
        },
    ];

    for (const rule of rules) {
        if (rule.keywords.some((kw) => lower.includes(kw))) {
            const matched =
                departments.find((d) => d.toLowerCase() === rule.dept.toLowerCase()) ??
                rule.dept;
            return { department: matched, urgency: rule.urgency ?? "routine" };
        }
    }

    const fallback =
        departments.find((d) => d.toLowerCase() === "general medicine") ??
        departments[0] ??
        "General Medicine";

    return { department: fallback, urgency: "routine" };
}

async function getAvailableDepartments(): Promise<string[]> {
    try {
        const docs = await getDepartmentsCollection().find({}).toArray();
        const names = docs
            .map((d) => (typeof d.name === "string" ? d.name.trim() : ""))
            .filter(Boolean);
        return names.length > 0 ? names : DEFAULT_DEPARTMENTS;
    } catch {
        return DEFAULT_DEPARTMENTS;
    }
}

async function findMatchingDoctors(
    department: string
): Promise<SuggestedDoctorSummary[]> {
    const usersCol = getUsersCollection();
    const slotsCol = getSlotsCollection();

    const baseFilter: Record<string, unknown> = {
        role: "Operator",
        status: "active",
    };

    const deptRegex = { $regex: `^${escapeRegex(department)}$`, $options: "i" };
    let docs = await usersCol
        .find(
            { ...baseFilter, $or: [{ department: deptRegex }, { specialty: { $regex: escapeRegex(department), $options: "i" } }] },
            { projection: { password: 0 } }
        )
        .sort({ isVerified: -1, rating: -1, createdAt: -1 })
        .limit(3)
        .toArray();

    if (docs.length === 0) {
        docs = await usersCol
            .find(baseFilter, { projection: { password: 0 } })
            .sort({ isVerified: -1, rating: -1, createdAt: -1 })
            .limit(3)
            .toArray();
    }

    if (docs.length === 0) return [];

    const doctorIds = docs.map((d) => d._id.toString());
    const slotStats = await slotsCol
        .aggregate<{
            _id: string;
            minFee: number | null;
            clinicName: string | null;
            location: string | null;
        }>([
            { $match: { doctorId: { $in: doctorIds } } },
            {
                $group: {
                    _id: "$doctorId",
                    minFee: { $min: "$fee" },
                    clinicName: { $first: "$clinicName" },
                    location: { $first: "$location" },
                },
            },
        ])
        .toArray();

    const reviewStats = await usersCol.db
        .collection("reviews")
        .aggregate<{ _id: string; avgRating: number; count: number }>([
            {
                $match: {
                    doctorId: { $in: doctorIds },
                    rating: { $gte: 1, $lte: 5 },
                },
            },
            {
                $group: {
                    _id: "$doctorId",
                    avgRating: { $avg: "$rating" },
                    count: { $sum: 1 },
                },
            },
        ])
        .toArray();

    const slotMap = new Map(slotStats.map((s) => [s._id, s]));
    const reviewMap = new Map(reviewStats.map((r) => [r._id, r]));

    return docs.map((doc) => {
        const id = doc._id.toString();
        const slot = slotMap.get(id);
        const rev = reviewMap.get(id);
        const dept =
            (typeof doc.department === "string" && doc.department.trim()) ||
            department;
        const fee =
            typeof doc.consultationFee === "number" &&
            Number.isFinite(doc.consultationFee)
                ? doc.consultationFee
                : typeof slot?.minFee === "number"
                  ? slot.minFee
                  : 0;

        return {
            _id: id,
            name:
                (typeof doc.name === "string" && doc.name.trim()) ||
                "CareSync Specialist",
            department: dept,
            specialty:
                (typeof doc.specialty === "string" && doc.specialty.trim()) ||
                `Consultant ${dept}`,
            clinicName:
                (typeof doc.clinicName === "string" && doc.clinicName.trim()) ||
                (typeof slot?.clinicName === "string" && slot.clinicName.trim()) ||
                "CareSync Partner Clinic",
            location:
                (typeof doc.location === "string" && doc.location.trim()) ||
                (typeof slot?.location === "string" && slot.location.trim()) ||
                "Dhaka",
            consultationFee: fee,
            rating:
                rev && rev.count > 0 && Number.isFinite(rev.avgRating)
                    ? Number(rev.avgRating.toFixed(1))
                    : undefined,
            image:
                typeof doc.image === "string" && doc.image.trim()
                    ? doc.image.trim()
                    : undefined,
            verified: Boolean(doc.isVerified ?? doc.verified),
        };
    });
}

function parseGeminiJson(rawText: string): Record<string, unknown> | null {
    const cleaned = rawText
        .trim()
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/, "");
    try {
        return JSON.parse(cleaned) as Record<string, unknown>;
    } catch {
        const start = cleaned.indexOf("{");
        const end = cleaned.lastIndexOf("}");
        if (start !== -1 && end > start) {
            try {
                return JSON.parse(cleaned.slice(start, end + 1)) as Record<
                    string,
                    unknown
                >;
            } catch {
                return null;
            }
        }
        return null;
    }
}

export async function runHealthTriage(input: {
    message: string;
    history?: TriageChatMessage[];
}): Promise<AiTriageResponseData> {
    const departments = await getAvailableDepartments();
    const historyLines = (input.history ?? [])
        .slice(-6)
        .map((m) => `${m.role === "user" ? "Patient" : "Assistant"}: ${m.content}`)
        .join("\n");

    const heuristic = matchDepartmentHeuristic(
        `${historyLines}\n${input.message}`,
        departments
    );

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
        const suggestedDoctors = await findMatchingDoctors(heuristic.department);
        return {
            reply: `Based on the symptoms you shared, consulting a ${heuristic.department} specialist is recommended. Please review any red-flag symptoms and book an appointment for a proper clinical evaluation.`,
            recommendedDepartment: heuristic.department,
            urgency: heuristic.urgency,
            redFlags: [
                "Severe or worsening pain",
                "Difficulty breathing or chest tightness",
                "High persistent fever or fainting",
            ],
            followUpQuestions: [
                "How long have you been experiencing these symptoms?",
                "Are you currently taking any medications or managing chronic conditions?",
            ],
            suggestedDoctors,
            disclaimer: SAFETY_DISCLAIMER,
        };
    }

    const ai = new GoogleGenAI({ apiKey });
    const modelName = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

    const systemInstruction = [
        "You are CareSync AI Health Assistant, a safe, empathetic clinical triage guide.",
        `Available CareSync medical departments: ${departments.join(", ")}.`,
        "Never diagnose definitively or prescribe prescription drugs. Always encourage consulting a licensed doctor.",
        "Return ONLY valid JSON with these exact keys:",
        '{"reply": string, "recommendedDepartment": string, "urgency": "routine"|"soon"|"urgent", "redFlags": string[], "followUpQuestions": string[]}',
        "recommendedDepartment MUST be one of the available CareSync departments listed above.",
        "Keep reply concise (2-4 sentences), clear, supportive, and include why the recommended department fits.",
    ].join("\n");

    const prompt = historyLines
        ? `Conversation so far:\n${historyLines}\n\nLatest patient message: ${input.message}`
        : `Patient message: ${input.message}`;

    try {
        const response = await ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                temperature: 0.3,
            },
        });

        const parsed = response.text ? parseGeminiJson(response.text) : null;
        const rawDept =
            typeof parsed?.recommendedDepartment === "string"
                ? parsed.recommendedDepartment.trim()
                : "";
        const matchedDept =
            departments.find(
                (d) => d.toLowerCase() === rawDept.toLowerCase()
            ) ?? heuristic.department;

        const reply =
            typeof parsed?.reply === "string" && parsed.reply.trim()
                ? parsed.reply.trim()
                : `Based on your description, consulting a ${matchedDept} specialist on CareSync is recommended.`;

        const urgency = parsed?.urgency
            ? normalizeUrgency(parsed.urgency)
            : heuristic.urgency;

        const redFlags = asStringList(parsed?.redFlags, 4);
        const followUpQuestions = asStringList(parsed?.followUpQuestions, 3);
        const suggestedDoctors = await findMatchingDoctors(matchedDept);

        return {
            reply,
            recommendedDepartment: matchedDept,
            urgency,
            redFlags,
            followUpQuestions,
            suggestedDoctors,
            disclaimer: SAFETY_DISCLAIMER,
        };
    } catch (error) {
        console.error("Gemini triage error, using fallback:", error);
        const suggestedDoctors = await findMatchingDoctors(heuristic.department);
        return {
            reply: `Based on your symptoms, consulting a ${heuristic.department} specialist is recommended. A licensed doctor can examine your history and confirm the right care plan.`,
            recommendedDepartment: heuristic.department,
            urgency: heuristic.urgency,
            redFlags: [
                "Sudden severe pain, breathlessness, or dizziness",
                "High fever lasting more than 48 hours",
            ],
            followUpQuestions: [
                "When did these symptoms start?",
                "Do you have any existing medical conditions or allergies?",
            ],
            suggestedDoctors,
            disclaimer: SAFETY_DISCLAIMER,
        };
    }
}
