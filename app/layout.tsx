import type { Metadata } from "next";
import "./globals.css";
import { NavBar } from "@/components/cms/NavBar";

export const metadata: Metadata = {
  title: "Consumer Law Florida – Blog CMS",
  description: "Content management for Consumer Law Florida blog",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <NavBar />
        <main className="container mx-auto px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
