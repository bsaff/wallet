import type { Metadata } from "next";
import { Rubik } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const rubik = Rubik({
  variable: "--font-rubik",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pothos | An Ethereum Wallet",
  description: "Dabbling in the world of defi dev",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${rubik.variable} antialiased min-h-screen bg-gradient-to-br from-green-100 to-amber-100 relative overflow-hidden`}
      >
        {/* Brush stroke background */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none -z-10"
          style={{
            backgroundImage: "url(/brushstroke.webp)",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
