import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
<<<<<<< Updated upstream
  title: "Pejuang Loker",
  description: "Cari lowongan kerja, lamar, dan pantau progresnya.",
=======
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
>>>>>>> Stashed changes
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
