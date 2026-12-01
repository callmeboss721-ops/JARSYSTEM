import type { Metadata } from "next";
import type { ReactNode } from "react";
import { STORE } from "@/config/store";

export const metadata: Metadata = {
  title: "สั่งซื้อออนไลน์",
  description: `สั่งน้ำท่อม 3 สูตรและดอกกัญชา JAGUAR SPK ${STORE.address} · ${STORE.freeDeliveryRule} · LINE ${STORE.lineHandle} โทร ${STORE.phoneDisplay}`,
};

export default function OrderLayout({ children }: { children: ReactNode }) {
  return children;
}
