import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Valeo Gate — Build Apps With Payments",
  description:
    "Describe your app. We build it with x402 payments included. USDC on Base and Solana.",
  openGraph: {
    title: "Valeo Gate",
    description: "AI app builder with x402 payments built in",
    url: "https://gate.valeocash.com",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans antialiased bg-white text-black">
        {children}
      </body>
    </html>
  );
}
