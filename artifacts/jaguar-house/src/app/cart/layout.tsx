import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "ตะกร้าสินค้า",
  description: "สรุปรายการสั่งซื้อ JAGUAR SPK ส่งให้ร้านทาง LINE @880beqva หรือโทร 099-612-5914",
};

export default function CartLayout({ children }: { children: ReactNode }) {
  return children;
}
