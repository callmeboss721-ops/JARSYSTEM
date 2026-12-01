import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { V3Icon } from "@/components/brand/v3-icon";
import { STORE } from "@/config/store";

export const metadata: Metadata = {
  title: "ระบบแอดมิน (พนักงาน & เจ้าของร้าน)",
  description: "พอร์ทัลระบบหลังบ้าน JAGUAR SPK สำหรับพนักงานเคาน์เตอร์และเจ้าของร้าน",
  robots: { index: false, follow: false },
};

type AdminPortalProps = {
  searchParams: Promise<{ desk?: string | string[] }>;
};

export default async function AdminPortalPage({ searchParams }: AdminPortalProps) {
  const { desk } = await searchParams;
  if (desk === "staff") redirect("/staff");
  if (desk === "owner") redirect("/owner");

  return (
    <div className="v3-landing">
      <header className="v3-topbar">
        <div className="v3-topbar__inner">
          <div className="v3-brand-lockup">
            <Image
              src="/brand/jaguar-spk-emblem-crisp.webp"
              alt="โลโก้ JAGUAR SPK"
              width={76}
              height={76}
              priority
              sizes="38px"
            />
            <span className="v3-brand-lockup__copy">
              <strong>JAGUAR SPK · ADMIN</strong>
              <small>ระบบหลังบ้านสำหรับพนักงานและเจ้าของร้าน</small>
            </span>
          </div>
          <span className="v3-store-hours">INTERNAL</span>
        </div>
      </header>

      <main className="v3-stack">
        <section className="v3-layer" aria-labelledby="admin-portal-title" data-testid="admin-portal">
          <div className="v3-layer-head">
            <span className="v3-layer-kicker">ADMIN PORTAL · ระบบจัดการร้าน</span>
            <span className="v3-layer-sub">แยกสิทธิ์ด้วย PIN</span>
          </div>

          <div className="v3-store-card">
            <div className="v3-store-card__head">
              <div>
                <h1 id="admin-portal-title" className="font-display text-lg font-bold text-[var(--text)]">
                  เลือกโหมดการทำงาน
                </h1>
                <p>หน้านี้สำหรับเจ้าหน้าที่ร้านเท่านั้น แยกขาดจากหน้าลูกค้าและหน้าสั่งซื้อ</p>
              </div>
            </div>

            <div className="grid gap-3">
              <Link
                href="/staff"
                className="btn btn-primary w-full justify-between !px-5 !min-h-[56px]"
                data-testid="admin-link-staff"
              >
                <span className="inline-flex items-center gap-2.5">
                  <V3Icon name="qr" size={20} />
                  <span>เคาน์เตอร์พนักงาน (Staff Desk)</span>
                </span>
                <span className="font-mono text-xs opacity-80">/staff →</span>
              </Link>

              <Link
                href="/owner"
                className="btn btn-secondary w-full justify-between !px-5 !min-h-[56px]"
                data-testid="admin-link-owner"
              >
                <span className="inline-flex items-center gap-2.5">
                  <V3Icon name="crown" size={20} />
                  <span>แดชบอร์ดเจ้าของร้าน (Owner)</span>
                </span>
                <span className="font-mono text-xs opacity-80">/owner →</span>
              </Link>
            </div>

            <p className="v3-home-menu__note">
              {STORE.name} · {STORE.address} · {STORE.hours}
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
