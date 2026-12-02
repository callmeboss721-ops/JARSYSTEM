import type { Metadata } from "next";
import Link from "next/link";
import { STORE } from "@/config/store";
import { ComplianceFooter } from "@/components/brand/compliance-footer";

export const metadata: Metadata = {
  title: "นโยบายการคืนสินค้า",
  description:
    "นโยบายการคืนสินค้าและการเคลมของ JAGUAR SPK ซอยบุญศิริ 6 สมุทรปราการ เปิดบริการ 24 ชั่วโมง",
};

export default function ReturnPolicyPage() {
  return (
    <div className="v3-page">
      <main className="v3-stack v3-menu">
        <header className="v3-menu__header">
          <div className="v3-menu__header-top">
            <Link href="/order" className="v3-top-link">
              ← กลับหน้าสั่งซื้อ
            </Link>
            <Link href="/card" className="v3-top-link">
              บัตรสมาชิก VIP
            </Link>
          </div>
          <h1>นโยบายการคืนสินค้า (Return Policy)</h1>
          <p className="v3-menu__sub">
            JAGUAR SPK ให้ความสำคัญกับคุณภาพสินค้าและความพึงพอใจของลูกค้าทุกออเดอร์
          </p>
        </header>

        <section className="v3-order-box space-y-4">
          <div className="space-y-1.5">
            <h2 className="font-display text-base font-bold text-[var(--neon)] m-0">
              1. เงื่อนไขการเปลี่ยนหรือเคลมสินค้า
            </h2>
            <p className="text-sm text-[var(--text-2)] m-0 leading-relaxed">
              หากลูกค้าได้รับสินค้าไม่ตรงตามรายการที่สั่ง สินค้าชำรุด รั่วซึม หรือมีปัญหาด้านคุณภาพจากการจัดส่ง
              กรุณาแจ้งทีมงานภายใน 2 ชั่วโมงหลังได้รับสินค้า พร้อมแนบภาพถ่ายหรือวิดีโอตอนเปิดรับสินค้า
            </p>
          </div>

          <div className="space-y-1.5">
            <h2 className="font-display text-base font-bold text-[var(--neon)] m-0">
              2. กรณีที่ไม่สามารถคืนหรือเปลี่ยนสินค้าได้
            </h2>
            <p className="text-sm text-[var(--text-2)] m-0 leading-relaxed">
              สินค้าประเภทเครื่องดื่มสดและผลิตภัณฑ์สมุนไพรที่เปิดฝา เปิดซีล หรือมีการบริโภคแล้ว
              รวมถึงกรณีลูกค้ากรอกที่อยู่จัดส่งผิดพลาด จะไม่สามารถขอคืนเงินหรือเปลี่ยนสินค้าได้
              ยกเว้นกรณีเกิดความผิดพลาดจากทางร้านโดยตรง
            </p>
          </div>

          <div className="space-y-1.5">
            <h2 className="font-display text-base font-bold text-[var(--neon)] m-0">
              3. ช่องทางติดต่อเพื่อแจ้งเคลม (24 ชั่วโมง)
            </h2>
            <p className="text-sm text-[var(--text-2)] m-0 leading-relaxed">
              ติดต่อแจ้งเลขออเดอร์และหลักฐานได้ทันทีผ่าน LINE OA{" "}
              <a
                href={STORE.lineUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--neon)] font-semibold underline"
              >
                {STORE.lineHandle}
              </a>{" "}
              หรือโทร{" "}
              <a href={`tel:${STORE.phoneTel}`} className="text-[var(--gold-2)] font-semibold underline">
                {STORE.phoneDisplay}
              </a>
            </p>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-[var(--line)]">
            <h2 className="font-display text-base font-bold text-[var(--gold-2)] m-0">
              4. ข้อกำหนดด้านอายุและกฎหมาย (20+)
            </h2>
            <p className="text-sm text-[var(--text-2)] m-0 leading-relaxed">
              สงวนสิทธิ์การสั่งซื้อและรับบริการสำหรับผู้ที่มีอายุ 20 ปีบริบูรณ์ขึ้นไปเท่านั้น
              ไม่จำหน่ายให้แก่เยาวชน สตรีมีครรภ์ และสตรีให้นมบุตร
            </p>
          </div>
        </section>

        <ComplianceFooter />
      </main>
    </div>
  );
}
