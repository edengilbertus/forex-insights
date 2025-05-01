import type { Metadata } from "next";
import { Inter } from "next/font/google"; // Using Inter for a clean look
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

// Using Inter font for a modern, clean aesthetic similar to iOS/Material You
const inter = Inter({ subsets: ["latin"], variable: '--font-inter' });


export const metadata: Metadata = {
  title: "Forex Flow | ICT & SMC Analysis", // Updated Title
  description: "Analyze Forex markets using ICT and SMC concepts.", // Updated Description
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}> {/* Use Inter font */}
        {children}
        <Toaster />
      </body>
    </html>
  );
}
