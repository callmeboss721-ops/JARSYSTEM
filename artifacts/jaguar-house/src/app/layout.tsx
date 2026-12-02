import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Kanit, Prompt } from "next/font/google";
import "./globals.css";
import "./brand-id-2026.css";
import "./v3-wallet.css";
import "./fonts.css";
import { Providers } from "./providers";
import { tokens } from "@workspace/jaguar-spk-design-system";

const siteOrigin =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "https://jarsystem.vercel.app");

/* Thai-complete fonts: Prompt for body/UI text, Kanit for display headings. */
const prompt = Prompt({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-prompt",
});

const kanit = Kanit({
  subsets: ["thai", "latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
  variable: "--font-kanit",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  manifest: "/manifest.webmanifest",
  title: {
    default: "JAGUAR SPK | เครื่องดื่มสมุนไพรสูตรเข้มข้น สมุทรปราการ เปิด 24 ชม.",
    template: "%s | JAGUAR SPK",
  },
  description:
    "JAGUAR SPK ร้านเครื่องดื่มสมุนไพร 3 สูตรเด็ด ขวด 1 ลิตร ซอยบุญศิริ 6 บางเมือง ปากน้ำ สมุทรปราการ เปิดบริการ 24 ชั่วโมง จัดส่งด่วนและสะสมแต้มออนไลน์",
  keywords: [
    "JAGUAR SPK",
    "เครื่องดื่มสมุนไพร สมุทรปราการ",
    "น้ำสมุนไพร ปากน้ำ",
    "ซอยบุญศิริ 6",
    "ส่งเครื่องดื่ม 24 ชั่วโมง สมุทรปราการ",
    "บางเมือง",
  ],
  icons: {
    icon: [
      { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  openGraph: {
    title: "JAGUAR SPK | เครื่องดื่มสมุนไพร เปิด 24 ชม. สมุทรปราการ",
    description:
      "อร่อยถึงที่ พรีเมี่ยมทุกหยด ส่งด่วนโซนบางเมือง ซอยบุญศิริ 6 ปากน้ำ ตลอด 24 ชั่วโมง",
    url: "https://jarsystem.vercel.app/",
    siteName: "JAGUAR SPK",
    locale: "th_TH",
    type: "website",
    images: [
      {
        url: "/brand/og-share-2026.jpg",
        width: 1200,
        height: 630,
        alt: "JAGUAR SPK | เครื่องดื่มสมุนไพร เปิด 24 ชม. สมุทรปราการ",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "JAGUAR SPK | เครื่องดื่มสมุนไพร เปิด 24 ชม. สมุทรปราการ",
    description:
      "อร่อยถึงที่ พรีเมี่ยมทุกหยด ส่งด่วนโซนบางเมือง ซอยบุญศิริ 6 ปากน้ำ ตลอด 24 ชั่วโมง",
    images: ["/brand/og-share-2026.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: tokens.color.brandId2026.background,
  width: "device-width",
  initialScale: 1,
};

const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "JAGUAR SPK",
  description:
    "ร้านเครื่องดื่มสมุนไพรสูตรเข้มข้น เปิดบริการ 24 ชั่วโมง พิกัดซอยบุญศิริ 6 สมุทรปราการ พร้อมบริการจัดส่งในพื้นที่บางเมืองและปากน้ำ",
  url: "https://jarsystem.vercel.app/",
  telephone: "+66996125914",
  address: {
    "@type": "PostalAddress",
    streetAddress: "97/56 ซอยบุญศิริ 6 ต.บางเมือง",
    addressLocality: "อ.เมืองสมุทรปราการ",
    addressRegion: "สมุทรปราการ",
    addressCountry: "TH",
  },
  areaServed: [
    "ซอยบุญศิริ 6",
    "บางเมือง",
    "ปากน้ำ",
    "สมุทรปราการ",
    "สำโรง",
  ],
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "00:00",
      closes: "23:59",
    },
  ],
  sameAs: ["https://line.me/R/ti/p/@880beqva"],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="th"
      className={`dark ${prompt.variable} ${kanit.variable}`}
      data-brand-theme="2026"
      suppressHydrationWarning
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessJsonLd),
          }}
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
