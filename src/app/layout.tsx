import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Teleprompter",
  description: "Floating teleprompter overlay for video calls",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
