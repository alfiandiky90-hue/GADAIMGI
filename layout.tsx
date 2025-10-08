import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mandiri Gadai Indonesia - Sistem Manajemen Gadai Online",
  description: "Sistem manajemen gadai online dengan fitur pencatatan transaksi, perhitungan bunga dan denda otomatis, serta dashboard monitoring pinjaman.",
  keywords: ["Mandiri Gadai", "Gadai Online", "Pinjaman", "Sistem Manajemen", "Indonesia"],
  authors: [{ name: "Mandiri Gadai Indonesia" }],
  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon.png',
    apple: '/favicon.png',
  },
  openGraph: {
    title: "Mandiri Gadai Indonesia",
    description: "Sistem manajemen gadai online terpercaya di Indonesia",
    siteName: "Mandiri Gadai",
    type: "website",
    images: [
      {
        url: '/logo-mgi.png',
        width: 512,
        height: 512,
        alt: 'Mandiri Gadai Indonesia Logo',
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
