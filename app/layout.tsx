import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { AmbientCanvas } from "@/components/ambient-canvas";
import "./globals.css";

export const metadata: Metadata = {
  title: "Secret Santa — Private Gift Exchange",
  description: "Modern 3D Secret Santa gift exchange with private assignments and wishlists.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${GeistSans.variable} ${GeistMono.variable} antialiased`}>
        {/* Soft volumetric aurora mesh */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div className="aurora-blob absolute -left-32 -top-36 h-[480px] w-[620px] rounded-full bg-rose-600/14 blur-[130px]" />
          <div
            className="aurora-blob absolute -right-24 top-12 h-[420px] w-[520px] rounded-full bg-emerald-500/10 blur-[130px]"
            style={{ animationDelay: "-6s" }}
          />
          <div
            className="aurora-blob absolute bottom-[-160px] left-1/3 h-[380px] w-[540px] rounded-full bg-amber-500/8 blur-[140px]"
            style={{ animationDelay: "-11s" }}
          />
        </div>
        <AmbientCanvas />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
