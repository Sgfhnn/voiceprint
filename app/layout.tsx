import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Voiceprint",
  description:
    "Multi-client social media caption generator. Pick a client, write a one-line brief, get a caption in their voice.",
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
