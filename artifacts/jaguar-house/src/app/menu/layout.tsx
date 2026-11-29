import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "เมนูและโปรโมชัน",
  description:
    "เมนูเครื่องดื่มกระท่อมและสายพันธุ์กัญชา JAGUAR SPK ซอยบุญศิริ 6 เปิด 24 ชั่วโมง คำนวณโปรโมชันและส่งรายการสั่งผ่าน LINE @880beqva หรือโทร 0996125914",
};

export default function MenuLayout({ children }: { children: ReactNode }) {
  return children;
}
