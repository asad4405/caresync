import type { Metadata } from "next";
import { Open_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";

const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-open-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CareSync — Next-Gen Telehealth & Specialist Care Booking",
  description:
    "Connect with verified medical specialists, get AI-guided health triage, and book in-person or online consultations with instant Stripe payment verification.",
};

const themeInitScript = `
  (function() {
    try {
      var saved = localStorage.getItem("caresync-theme");
      var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      var isDark = saved === "dark" || (saved === null && prefersDark);
      var root = document.documentElement;
      root.classList.toggle("dark", isDark);
      root.setAttribute("data-theme", isDark ? "dark" : "light");
      root.style.colorScheme = isDark ? "dark" : "light";
    } catch (e) {}
  })();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${openSans.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={`${openSans.className} flex min-h-full flex-col bg-background text-foreground`}
      >
        <Navbar />
        <main className="mx-auto w-full max-w-7xl flex-1 overflow-x-clip px-4 md:px-6">
          {children}
        </main>
        <Footer />
        <Toaster richColors position="bottom-right" />
      </body>
    </html>
  );
}