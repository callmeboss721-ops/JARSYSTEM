import Link from "next/link";
import { StoreMapEmbed } from "./store-map-embed";

type ComplianceFooterProps = {
  /** Set true on /locator where the full-screen map is already displayed above. */
  hideMap?: boolean;
};

/** Standard JAGUAR SPK Compliance 20+ footer with embedded Street Premium map across all pages. */
export function ComplianceFooter({ hideMap = false }: ComplianceFooterProps) {
  return (
    <div className="v3-footer-bundle">
      {!hideMap ? <StoreMapEmbed /> : null}
      <footer className="v3-store-footer v3-compliance-footer" data-testid="compliance-footer">
        <p className="v3-compliance-footer__info">
          JAGUAR SPK • 97/56 ซอยบุญศิริ 6 สมุทรปราการ • เปิดบริการ 24 ชั่วโมง • โทร 099-612-5914 •
          LINE OA: @880beqva
        </p>
        <div className="v3-compliance-footer__links">
          <Link href="/locator" className="v3-compliance-footer__link">
            พิกัดหน้าร้าน 24 ชม.
          </Link>
          <Link href="/return-policy" className="v3-compliance-footer__link">
            นโยบายการคืนสินค้า
          </Link>
        </div>
        <p className="v3-store-footer__compliance">
          สงวนสิทธิ์สำหรับผู้ที่มีอายุ 20 ปีบริบูรณ์ขึ้นไปเท่านั้น
        </p>
      </footer>
    </div>
  );
}
