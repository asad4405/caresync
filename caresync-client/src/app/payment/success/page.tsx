import { Suspense } from "react";
import PaymentSuccessClient from "@/components/payment/PaymentSuccessClient";

interface PaymentSuccessPageProps {
    searchParams: Promise<{ session_id?: string; appointmentId?: string }>;
}

async function PaymentSuccessWrapper({ searchParams }: PaymentSuccessPageProps) {
    const { session_id, appointmentId } = await searchParams;
    return (
        <PaymentSuccessClient
            sessionId={session_id}
            appointmentId={appointmentId}
        />
    );
}

export default function PaymentSuccessPage({
    searchParams,
}: PaymentSuccessPageProps) {
    return (
        <main className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-4xl items-center justify-center px-4 py-12">
            <Suspense
                fallback={
                    <div className="h-64 w-full max-w-lg animate-pulse rounded-2xl border border-border bg-card" />
                }
            >
                <PaymentSuccessWrapper searchParams={searchParams} />
            </Suspense>
        </main>
    );
}
