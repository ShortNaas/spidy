import type { Metadata, Viewport } from "next";
import { poppins, geistMono } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Spidy · Privacy-First Web Analytics",
  description: "Self-hosted, cookieless, privacy-first web analytics with visually striking interactive telemetry.",
};

// Browser chrome (mobile address bar, PWA title bar) matches the canvas
export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-canvas text-text font-sans antialiased flex flex-col">{children}</body>
    </html>
  );
}
