import type { Request, Response } from "express";
import type { TriageChatMessage } from "./ai.model.js";
import { runHealthTriage } from "./ai.service.js";

export async function aiTriageController(req: Request, res: Response) {
    try {
        const body = (req.body ?? {}) as {
            message?: unknown;
            history?: unknown;
        };

        if (typeof body.message !== "string" || body.message.trim().length < 2) {
            return res.status(400).json({
                success: false,
                message: "Please describe your symptoms or health question.",
            });
        }

        if (body.message.trim().length > 2000) {
            return res.status(400).json({
                success: false,
                message: "Message must be under 2000 characters.",
            });
        }

        const history: TriageChatMessage[] = Array.isArray(body.history)
            ? body.history
                  .filter(
                      (item): item is TriageChatMessage =>
                          Boolean(item) &&
                          typeof item === "object" &&
                          ((item as { role?: unknown }).role === "user" ||
                              (item as { role?: unknown }).role ===
                                  "assistant") &&
                          typeof (item as { content?: unknown }).content ===
                              "string"
                  )
                  .slice(-8)
            : [];

        const data = await runHealthTriage({
            message: body.message.trim(),
            history,
        });

        return res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        console.error("aiTriageController error:", error);
        return res.status(500).json({
            success: false,
            message: "AI Health Assistant is temporarily unavailable.",
        });
    }
}
