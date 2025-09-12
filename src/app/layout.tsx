import type { Metadata } from "next";
import { Courier_Prime } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const courierPrime = Courier_Prime({
  variable: "--font-courier-prime",
  weight: ["400", "700"],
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
        className={`${courierPrime.variable} antialiased min-h-screen bg-gradient-to-br from-green-100 to-amber-100 relative overflow-hidden`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
