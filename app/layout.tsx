import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "THE LWNR | OFFICIAL",
  description: "Official band landing page for THE LWNR.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
