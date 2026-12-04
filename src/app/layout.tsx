import type { Metadata } from "next";
import { brandTypefaceClass } from "@/brand/fonts";
import { FocusModality } from "@/components/focus-modality";
import "./globals.css";

const title = "Book a visit";
const description = "Book a medical appointment.";

export const metadata: Metadata = {
  title: {
    default: title,
    template: "%s · Book a visit",
  },
  description,
  openGraph: {
    title,
    description,
    siteName: title,
    type: "website",
  },
  twitter: {
    card: "summary",
    title,
    description,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={brandTypefaceClass("serif")}>
      <body className="min-h-dvh bg-canvas font-sans text-ink antialiased">
        <FocusModality />
        {children}
      </body>
    </html>
  );
}
