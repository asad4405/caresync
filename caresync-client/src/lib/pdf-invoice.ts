export interface InvoicePdfInput {
    invoiceNumber: string;
    appointmentId: string;
    patientName: string;
    doctorName: string;
    doctorBmdcReg?: string;
    clinicName?: string;
    department?: string;
    mode?: string;
    scheduleDate?: string;
    scheduleTime?: string;
    provider?: string;
    amount: number;
    currency?: string;
    status: string;
    paidAt: string;
}

function sanitizePdfText(value: string): string {
    return value
        .replace(/[^\x20-\x7E]/g, " ")
        .replace(/\\/g, "\\\\")
        .replace(/\(/g, "\\(")
        .replace(/\)/g, "\\)");
}

export function buildConsultationInvoicePdf(input: InvoicePdfInput): Blob {
    const currency = input.currency || "BDT";
    const lines: Array<{ text: string; size: number; bold?: boolean; y: number }> = [
        { text: "CareSync - Official Consultation Invoice", size: 18, bold: true, y: 760 },
        { text: "Next-Gen Telehealth & Specialist Care Booking Platform", size: 10, y: 742 },
        { text: "--------------------------------------------------------------------------------", size: 10, y: 726 },
        { text: `Invoice / Transaction Ref : ${input.invoiceNumber}`, size: 11, bold: true, y: 702 },
        { text: `Appointment ID            : ${input.appointmentId}`, size: 11, y: 684 },
        { text: `Payment Status            : ${input.status.toUpperCase()} (${input.provider || "Stripe"})`, size: 11, bold: true, y: 666 },
        { text: `Issued / Paid On          : ${input.paidAt}`, size: 11, y: 648 },
        { text: "--------------------------------------------------------------------------------", size: 10, y: 628 },
        { text: "CONSULTATION DETAILS", size: 12, bold: true, y: 606 },
        { text: `Patient Name              : ${input.patientName}`, size: 11, y: 586 },
        { text: `Specialist                : ${input.doctorName}`, size: 11, y: 568 },
        { text: `Doctor Reg. (BMDC)        : ${input.doctorBmdcReg || "Verified CareSync Registry"}`, size: 11, y: 550 },
        { text: `Department                : ${input.department || "General Medicine"}`, size: 11, y: 532 },
        { text: `Clinic / Mode             : ${input.clinicName || "CareSync Partner Clinic"} (${input.mode || "Online"})`, size: 11, y: 514 },
        { text: `Consultation Schedule     : ${input.scheduleDate || "-"} ${input.scheduleTime ? `(${input.scheduleTime})` : ""}`, size: 11, y: 496 },
        { text: "--------------------------------------------------------------------------------", size: 10, y: 476 },
        { text: "FEE BREAKDOWN", size: 12, bold: true, y: 454 },
        { text: `Consultation Fee          : ${input.amount.toLocaleString()} ${currency}`, size: 11, y: 434 },
        { text: `Platform & Gateway Fee    : 0 ${currency} (Included)`, size: 11, y: 416 },
        { text: `Total Amount Paid         : ${input.amount.toLocaleString()} ${currency}`, size: 13, bold: true, y: 392 },
        { text: "--------------------------------------------------------------------------------", size: 10, y: 370 },
        { text: "This computer-generated invoice confirms your payment on CareSync.", size: 9, y: 348 },
        { text: "Support: support@caresync.health | https://caresync-health.vercel.app", size: 9, y: 334 },
    ];

    const streamOps = lines
        .map((line) => {
            const font = line.bold ? "/F2" : "/F1";
            return `BT ${font} ${line.size} Tf 50 ${line.y} Td (${sanitizePdfText(line.text)}) Tj ET`;
        })
        .join("\n");

    const objects = [
        "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
        "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
        "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n",
        `4 0 obj\n<< /Length ${streamOps.length} >>\nstream\n${streamOps}\nendstream\nendobj\n`,
        "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n",
        "6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>\nendobj\n",
    ];

    let pdf = "%PDF-1.4\n";
    const offsets: number[] = [0];

    for (const obj of objects) {
        offsets.push(pdf.length);
        pdf += obj;
    }

    const xrefStart = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += "0000000000 65535 f \n";
    for (let i = 1; i < offsets.length; i++) {
        pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

    return new Blob([pdf], { type: "application/pdf" });
}
