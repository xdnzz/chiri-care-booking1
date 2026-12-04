import type { Metadata } from "next";
import { Fraunces, Geist, Plus_Jakarta_Sans } from "next/font/google";
import { FocusModality } from "@/components/focus-modality";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});

export const metadata: Metadata = {
  title: {
    default: "Book a visit",
    template: "%s · Book a visit",
  },
  description: "Book a medical appointment.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${plusJakarta.variable} ${geist.variable}`}
    >
      <body className="min-h-dvh bg-canvas font-sans text-ink antialiased">
        <FocusModality />
        {children}
      </body>
    </html>
  );
}
