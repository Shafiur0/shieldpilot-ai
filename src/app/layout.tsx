import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { getActiveRole } from "@/lib/auth";

export const metadata: Metadata = {
  title: "ShieldPilot — AI SMB Cybersecurity Compliance Copilot",
  description:
    "Cross-map one SMB evidence artifact across SOC 2, ISO 27001:2022, HIPAA, GDPR, CMMC 2.0, and Cyber Insurance with refusal-safe AI gap scans and human approval gates.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const activeRole = await getActiveRole();

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="sp-dark min-h-screen bg-[#070D19] text-slate-100 font-sans antialiased flex flex-col">
        <Navbar initialRole={activeRole} />
        <main className="flex-1 w-full">{children}</main>
        <footer className="border-t border-slate-800 bg-[#070C16] mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
            <div>
              <span className="font-semibold text-white">ShieldPilot</span> — AI SMB Cybersecurity Compliance Copilot.
              Synthetic workspace (<span className="font-mono text-emerald-400">DhakaCloud Pay Ltd.</span>); zero real PII. Decision-support only, not legal advice or CPA attestation.
            </div>
            <div className="flex flex-wrap gap-4 font-medium text-slate-300">
              <a href="/features" className="hover:text-emerald-400 underline-offset-2 hover:underline">Features</a>
              <a href="/security" className="hover:text-emerald-400 underline-offset-2 hover:underline">Security</a>
              <a href="/data" className="hover:text-emerald-400 underline-offset-2 hover:underline">Data</a>
              <a href="/architecture" className="hover:text-emerald-400 underline-offset-2 hover:underline">Architecture</a>
              <a href="/audit" className="hover:text-emerald-400 underline-offset-2 hover:underline">Audit &amp; Evals</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
