import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "ห้องเจ้าของร้าน · รายงาน & จัดการสินค้า",
  description:
    "ห้องควบคุมสำหรับเจ้าของร้าน JAGUAR SPK ดูรายงานยอดขาย จัดการเมนูสินค้า สต็อก สมาชิก ของรางวัล และความปลอดภัย",
  robots: {
    index: false,
    follow: false,
  },
};

export default function OwnerLayout({ children }: { children: ReactNode }) {
  return children;
}
