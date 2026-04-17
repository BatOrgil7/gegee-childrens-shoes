import type { Metadata } from "next";
import { Inter, Nunito } from "next/font/google";
import { getLocale, getMessages } from "next-intl/server";
import { Analytics } from "@vercel/analytics/next";

import { Shell, ShellProviders } from "@/components/layout/shell";
import { siteConfig } from "@/lib/constants";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.nameMn} | ${siteConfig.taglineEn}`,
    template: `%s | ${siteConfig.nameMn}`,
  },
  description: siteConfig.descriptionEn,
  applicationName: siteConfig.nameEn,
  keywords: [
    "Mongolia kids shoes",
    "Ulaanbaatar baby shoes",
    "Gegee Children's Shoes",
    "Гэгээ хүүхдийн гутал",
    "kids footwear Mongolia",
  ],
  openGraph: {
    title: siteConfig.nameMn,
    description: siteConfig.descriptionMn,
    siteName: siteConfig.nameEn,
    locale: "mn_MN",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: siteConfig.nameMn,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.nameMn,
    description: siteConfig.descriptionEn,
    images: ["/opengraph-image"],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} className={`${inter.variable} ${nunito.variable}`}>
      <body className="bg-background font-body text-ink antialiased">
        <ShellProviders locale={locale} messages={messages}>
          <Shell>{children}</Shell>
        </ShellProviders>
        <Analytics />
      </body>
    </html>
  );
}
