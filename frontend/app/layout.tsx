import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "duoLingue",
  description: "A playful Spanish learning app with English and Mandarin support."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
