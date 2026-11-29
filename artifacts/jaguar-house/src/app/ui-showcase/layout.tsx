import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "UI Button & Menu Design System Showcase",
  description:
    "หน้ารวมและทดสอบระบบปุ่มเมนูและปุ่มแอคชั่น JAGUAR SPK (SVG + PNG AssetIcon, ActionButton, QtyStepper, FilterPillButton, StickyCartBar, BottomNavMenu)",
  robots: {
    index: false,
    follow: false,
  },
};

export default function UiShowcaseLayout({ children }: { children: ReactNode }) {
  return children;
}
