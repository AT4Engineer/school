import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { NavBar } from "@/components/NavBar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Canvas Daily Todo",
  description: "Clear your daily Canvas tasks and keep your streak alive",
  appleWebApp: {
    capable: true,
    title: "Canvas Todo",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f0f12",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen bg-surface`}>
        <main className="max-w-lg mx-auto px-4 pt-6">{children}</main>
        <NavBar />
      </body>
    </html>
  );
}
