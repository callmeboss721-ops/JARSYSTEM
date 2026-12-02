import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "บัตรสมาชิกสะสมแต้ม VIP ออนไลน์ (ครบ 10 แต้มรับฟรี 1)",
  description:
    "เปิดบัตรสมาชิกดิจิทัล JAGUAR SPK สะสมแต้มออนไลน์ผ่าน QR Code ครบ 10 แต้มรับฟรีทันที 1 รายการ ซอยบุญศิริ 6 สมุทรปราการ เปิดบริการ 24 ชั่วโมง",
  keywords: [
    "บัตรสมาชิก JAGUAR SPK",
    "สะสมแต้มออนไลน์ สมุทรปราการ",
    "VIP Card ซอยบุญศิริ 6",
    "แลกของฟรี 10 แต้ม",
  ],
  alternates: {
    canonical: "/card",
  },
  openGraph: {
    title: "บัตรสมาชิกสะสมแต้ม VIP | JAGUAR SPK",
    description:
      "สะสมแต้มผ่านมือถือ ไม่ต้องพกบัตรกระดาษ ครบ 10 แต้มรับฟรี 1 รายการ เปิด 24 ชม. ซอยบุญศิริ 6",
    url: "https://jarsystem.vercel.app/card",
    siteName: "JAGUAR SPK",
    locale: "th_TH",
    type: "website",
    images: [
      {
        url: "/brand/og-share-2026.jpg",
        width: 1200,
        height: 630,
        alt: "บัตรสมาชิก VIP JAGUAR SPK",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "บัตรสมาชิกสะสมแต้ม VIP | JAGUAR SPK",
    description: "สะสมแต้มออนไลน์ผ่าน QR Code ครบ 10 แต้มรับฟรี 1 รายการ",
    images: ["/brand/og-share-2026.jpg"],
  },
};

export default function CardLayout({ children }: { children: ReactNode }) {
  return children;
}
