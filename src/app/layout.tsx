import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const sora = Sora({ subsets: ["latin"], variable: "--font-display", weight: ["400", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "DevConnect — Hire Vetted Web Developers in Canada",
  description:
    "DevConnect pairs Canadian businesses with a hand-picked roster of elite web developers. Post your project, get matched, build something great.",
  keywords: ["web developers", "Canada", "hire developer", "freelance", "Next.js"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${sora.variable} font-sans antialiased`}>
        <div className="aurora" />
        {children}
      </body>
    </html>
  );
}