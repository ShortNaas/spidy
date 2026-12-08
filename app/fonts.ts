import { Poppins, Geist_Mono } from "next/font/google";

// Shared by the root layout and global-error.tsx, which replaces the layout's <html>.
export const poppins = Poppins({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

export const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});
