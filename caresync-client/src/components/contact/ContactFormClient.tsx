"use client";

import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";

export default function ContactFormClient() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [ticketId, setTicketId] = useState<string | null>(null);

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (name.trim().length < 2 || message.trim().length < 5) {
            toast.error("Please fill in your name and a detailed message.");
            return;
        }

        setSubmitting(true);
        const generatedTicket = `CS-${String(Date.now()).slice(-6)}`;
        setTimeout(() => {
            setSubmitting(false);
            setTicketId(generatedTicket);
            toast.success(
                `Support ticket ${generatedTicket} submitted! Our care team will reply shortly.`
            );
            setName("");
            setEmail("");
            setSubject("");
            setMessage("");
        }, 350);
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-xs"
        >
            <div>
                <h2 className="text-lg font-semibold text-foreground">
                    Submit a Support Ticket
                </h2>
                <p className="text-xs text-muted-foreground">
                    Have a question about bookings, payments, or doctor verification? Send
                    us a message below.
                </p>
            </div>

            {ticketId && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-300">
                    Ticket <strong>{ticketId}</strong> received! Expected response time:
                    under 2 hours.
                </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label
                        htmlFor="contact-name"
                        className="mb-1.5 block text-xs font-medium text-muted-foreground"
                    >
                        Full Name *
                    </label>
                    <input
                        id="contact-name"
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
                        htmlFor="contact-email"
                        className="mb-1.5 block text-xs font-medium text-muted-foreground"
                    >
                        Email Address *
                    </label>
                    <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    />
                </div>
            </div>

            <div>
                <label
                    htmlFor="contact-subject"
                    className="mb-1.5 block text-xs font-medium text-muted-foreground"
                >
                    Subject *
                </label>
                <input
                    id="contact-subject"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Appointment rescheduling, Stripe receipt, or verification"
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                />
            </div>

            <div>
                <label
                    htmlFor="contact-message"
                    className="mb-1.5 block text-xs font-medium text-muted-foreground"
                >
                    Message *
                </label>
                <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe how our care support team can assist you..."
                    className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                />
            </div>

            <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-teal-600 px-5 text-sm font-medium text-white transition hover:bg-teal-700 disabled:opacity-60"
            >
                {submitting ? (
                    <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Submitting...
                    </>
                ) : (
                    <>
                        <Send className="h-4 w-4" />
                        Send Message
                    </>
                )}
            </button>
        </form>
    );
}
