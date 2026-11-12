import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { Providers } from "./providers";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "PejuangLoker — Cari kerja dengan sumber yang jelas",
    template: "%s · PejuangLoker",
  },
  description:
    "Cari lowongan kerja dari seluruh Indonesia. Setiap lowongan menampilkan sumber, tanggal, dan status pemeriksaan.",
  applicationName: "PejuangLoker",
  keywords: [
    "lowongan kerja",
    "cari kerja",
    "portal lowongan kerja",
    "kerja Indonesia",
    "PejuangLoker",
  ],
};

const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning className={`${sans.variable} h-full`}>
      <body className="min-h-full bg-background font-sans text-foreground">
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
