import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pimcore Asset Picker",
  description: "Storyblok field plugin for selecting Pimcore DAM assets",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-white text-gray-800 antialiased">{children}</body>
    </html>
  );
}
