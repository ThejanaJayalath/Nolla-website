import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import LenisProvider from "@/components/LenisProvider";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://www.niolla.tech"),
  title: "NIOLLA — Next-Gen Software Solutions | Sri Lanka",
  description:
    "NIOLLA builds custom ERP, CRM, POS & Mobile Apps for Finance, Retail & Insurance sectors. Sri Lanka's premier software engineering company.",
  keywords: ["ERP", "CRM", "POS", "Mobile App", "Software", "Sri Lanka", "Niolla"],
  alternates: {
    canonical: "https://www.niolla.tech",
  },
  openGraph: {
    title: "NIOLLA — Next-Gen Software Solutions",
    description: "Transform your business with custom ERP, POS, CRM and Mobile Apps built for scale.",
    type: "website",
    siteName: "NIOLLA",
    url: "https://www.niolla.tech",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`} style={{ overflowX: "clip" }} suppressHydrationWarning>
      <head />
      <body className="antialiased min-h-screen" style={{ overflowX: "clip" }}>
        <Script id="niolla-theme" strategy="beforeInteractive">{`try{if(localStorage.getItem('niolla-theme')==='light')document.documentElement.dataset.theme='light'}catch(e){}`}</Script>
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}
