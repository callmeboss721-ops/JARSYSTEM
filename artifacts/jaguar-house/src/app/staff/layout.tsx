import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "พื้นที่ทำงานพนักงาน · เคาน์เตอร์ & สแกน QR",
  description:
    "ระบบเคาน์เตอร์พนักงาน JAGUAR SPK สำหรับสแกน QR สมาชิก บันทึกยอดซื้อกระท่อม/กัญชา ขายสินค้าทั่วไป และส่งมอบรางวัล",
  robots: {
    index: false,
    follow: false,
  },
};

export default function StaffLayout({ children }: { children: ReactNode }) {
  return children;
}
