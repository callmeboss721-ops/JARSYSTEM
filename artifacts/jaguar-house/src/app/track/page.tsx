import type { Metadata } from "next";
import Link from "next/link";
import { V3BottomNav } from "@/components/brand/v3-bottom-nav";
import { V3Icon } from "@/components/brand/v3-icon";
import { ComplianceFooter } from "@/components/brand/compliance-footer";
import { STORE } from "@/config/store";

export const metadata: Metadata = {
  title: "ติดตามออเดอร์",
  description: "ติดตามสถานะออเดอร์ JAGUAR SPK ผ่าน LINE @880beqva หรือโทร 099-612-5914",
};

const STEPS = [
  { title: "ส่งรายการให้ร้าน", detail: "คัดลอกสรุปจากตะกร้า แล้วส่งทาง LINE หรือโทรหาร้าน" },
  { title: "ร้านยืนยันยอดและค่าส่ง", detail: "ร้านตอบกลับยืนยันสต็อก ยอดรวม และพื้นที่จัดส่ง" },
  { title: "ติดตามสถานะในแชท", detail: "ร้านแจ้งสถานะการจัดส่งในห้องแชท LINE เดียวกัน" },
] as const;

export default function TrackPage() {
  return (
    <div className="v3-page">
      <main className="v3-stack v3-menu">
        <header className="v3-menu__header">
          <div className="v3-menu__header-top">
            <Link href="/order" className="v3-top-link">
              ← กลับหน้าสั่งซื้อ
            </Link>
            <Link href="/cart" className="v3-top-link">
              ตะกร้า
            </Link>
          </div>
          <h1>ติดตามออเดอร์</h1>
          <p className="v3-menu__sub">
            ตอนนี้ยังไม่มีระบบติดตามออนไลน์บนเว็บ — สถานะออเดอร์ทั้งหมดแจ้งผ่าน LINE {STORE.lineHandle} หรือโทร{" "}
            {STORE.phoneDisplay}
          </p>
        </header>

        <ol className="v3-track-steps" data-testid="track-steps">
          {STEPS.map((step, idx) => (
            <li key={step.title}>
              <span className="v3-track-steps__n">{idx + 1}</span>
              <span>
                <strong>{step.title}</strong>
                <small>{step.detail}</small>
              </span>
            </li>
          ))}
        </ol>

        <div className="v3-home-menu__cta">
          <a href={STORE.lineUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            <V3Icon name="line" size={17} />
            <span>เช็กสถานะทาง LINE</span>
          </a>
          <a href={`tel:${STORE.phoneTel}`} className="btn btn-secondary">
            <V3Icon name="phone" size={17} />
            <span>โทร {STORE.phoneDisplay}</span>
          </a>
        </div>
        <ComplianceFooter />
      </main>
      <V3BottomNav mode="order" />
    </div>
  );
}
