import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Haregewoin Worku — Software Engineer & Security-Focused Developer",
  description:
    "Software Engineering graduate with over two years of experience in full-stack development, quality assurance, system reliability, and cybersecurity.",
  openGraph: {
    title: "Haregewoin Worku — Software Engineer",
    description:
      "Crafting Reliable Software, Securing the Digital Frontier. Full-Stack Engineering, Frontend UI Engineering, and Cybersecurity.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${cormorant.variable}`}>
      <body className="bg-[var(--bg-ivory)] text-[var(--text-primary)] font-sans antialiased selection:bg-[var(--accent-bronze)]/20">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
