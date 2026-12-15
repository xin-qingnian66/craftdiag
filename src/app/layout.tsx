import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { SITE_CONFIG } from "@/config/site";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LanguageProvider } from "@/components/LanguageProvider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: `${SITE_CONFIG.name} — Minecraft Crash Log Analyzer & Server RAM Calculator (26.4 Ready)`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
  keywords: [
    "minecraft crash log analyzer",
    "minecraft server ram calculator",
    "minecraft 26.4 server requirements",
    "minecraft 26.4 java 25",
    "aikar flags generator",
    "minecraft zgc flags",
    "fix minecraft crash report",
  ],
  openGraph: {
    type: "website",
    siteName: SITE_CONFIG.name,
    title: `${SITE_CONFIG.name} — Minecraft Crash Log Analyzer & Server RAM Calculator`,
    description: SITE_CONFIG.description,
    images: [
      {
        url: "/og-preview.png",
        width: 1280,
        height: 860,
        alt: "CraftDiag — Client-side Minecraft Log Analyzer, Mod Diff & RAM Calculator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_CONFIG.name} — Minecraft Crash Log Analyzer & RAM Calculator`,
    description: SITE_CONFIG.description,
    images: ["/og-preview.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    description: SITE_CONFIG.description,
  };

  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        {SITE_CONFIG.adsenseClient ? (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE_CONFIG.adsenseClient}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        ) : null}
      </head>
      <body className="relative min-h-screen flex flex-col bg-[#0D1117] text-[#E6EDF3] selection:bg-emerald-500/30 selection:text-emerald-200">
        {/* Global subtle pixel grid + top emerald glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          <div className="absolute inset-0 bg-mc-glow" />
          <div className="absolute inset-0 bg-mc-grid" />
        </div>
        <div className="relative z-10 flex min-h-screen flex-col">
          <LanguageProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </LanguageProvider>
        </div>
      </body>
    </html>
  );
}
