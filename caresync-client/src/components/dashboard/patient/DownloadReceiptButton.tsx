"use client";

import { Download } from "lucide-react";
import { toast } from "sonner";
import type { PatientPaymentTransaction } from "@/lib/actions/patient/payment.actions";
import { buildConsultationInvoicePdf } from "@/lib/pdf-invoice";

interface DownloadReceiptButtonProps {
    tx: PatientPaymentTransaction;
}

export default function DownloadReceiptButton({
    tx,
}: DownloadReceiptButtonProps) {
    function handleDownload() {
        const refId = tx.paymentIntentId || tx.stripeSessionId || tx._id;
        const paidDate = new Date(tx.createdAt).toLocaleString();

        const blob = buildConsultationInvoicePdf({
            invoiceNumber: refId,
            appointmentId: tx.appointmentId,
            patientName: tx.patientName || "CareSync Patient",
            doctorName: tx.doctorName || "CareSync Specialist",
            doctorBmdcReg: tx.doctorBmdcReg,
            clinicName: tx.clinicName,
            department: tx.department,
            mode: tx.mode,
            scheduleDate: tx.date,
            scheduleTime: tx.timeRange,
            provider: tx.provider || "Stripe",
            amount: tx.amount,
            currency: tx.currency || "BDT",
            status: tx.status,
            paidAt: paidDate,
        });

        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `caresync-invoice-${tx.appointmentId}.pdf`;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        URL.revokeObjectURL(url);
        toast.success("PDF Consultation Invoice downloaded.");
    }

    return (
        <button
            type="button"
            onClick={handleDownload}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-foreground transition hover:bg-muted"
        >
            <Download className="h-3.5 w-3.5 text-teal-600" />
            PDF Invoice
        </button>
    );
}
