import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "เมนูเครื่องดื่มสมุนไพร & ชุดคอมโบส่งฟรี 150฿ เปิด 24 ชม.",
  description:
    "เลือกสั่งเครื่องดื่มสมุนไพรสูตรเข้มข้น 3 สูตร (แดง/เงิน/ไก่) และชุดคอมโบส่งฟรี 150฿ จาก JAGUAR SPK ซอยบุญศิริ 6 บางเมือง ปากน้ำ สมุทรปราการ เปิดบริการ 24 ชั่วโมง",
  keywords: [
    "เมนู JAGUAR SPK",
    "สั่งเครื่องดื่มสมุนไพร สมุทรปราการ",
    "น้ำสมุนไพร 1 ลิตร ปากน้ำ",
    "ชุดคอมโบส่งฟรี 150",
    "ซอยบุญศิริ 6 เปิด 24 ชั่วโมง",
  ],
  alternates: {
    canonical: "/menu",
  },
  openGraph: {
    title: "เมนู & ชุดคอมโบส่งฟรี 150฿ | JAGUAR SPK เปิด 24 ชม.",
    description:
      "เช็กสต็อกสด เลือกชุดคอมโบส่งฟรี 150฿ ส่งด่วนโซนบางเมือง ซอยบุญศิริ 6 ปากน้ำ ตลอด 24 ชั่วโมง",
    url: "https://jarsystem.vercel.app/menu",
    siteName: "JAGUAR SPK",
    locale: "th_TH",
    type: "website",
    images: [
      {
        url: "/brand/og-share-2026.jpg",
        width: 1200,
        height: 630,
        alt: "เมนู JAGUAR SPK",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "เมนู & ชุดคอมโบส่งฟรี 150฿ | JAGUAR SPK",
    description:
      "สั่งเครื่องดื่มสมุนไพรสดใหม่ 24 ชม. ส่งฟรีเมื่อครบ 150฿ โซนซอยบุญศิริ 6 – ปากน้ำ",
    images: ["/brand/og-share-2026.jpg"],
  },
};

export default function MenuLayout({ children }: { children: ReactNode }) {
  return children;
}
