import { STORE } from "@/config/store";

/** Reusable Street Premium x Emerald embedded Google Map card for every page. */
export function StoreMapEmbed() {
  return (
    <section
      className="v3-map-embed"
      aria-label="แผนที่หน้าร้าน JAGUAR SPK ซอยบุญศิริ 6"
      data-testid="store-map-embed"
    >
      <div className="v3-map-embed__head">
        <div className="v3-map-embed__title-wrap">
          <div className="v3-map-embed__row">
            <strong>
              JAGUAR <span>SPK</span> · พิกัดหน้าร้าน
            </strong>
            <span className="v3-locator-pill">
              <span className="v3-locator-dot" aria-hidden="true" />
              เปิด 24 ชม.
            </span>
          </div>
          <p>97/56 ซอยบุญศิริ 6 สมุทรปราการ 10270 · ส่งไวบางเมือง–ปากน้ำ</p>
        </div>

        <div className="v3-map-embed__actions">
          <a
            className="v3-btn-emerald"
            href={STORE.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            นำทาง Google Maps
          </a>
          <a
            className="v3-btn-gold-outline"
            href={STORE.lineUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            ทักไลน์ {STORE.lineHandle}
          </a>
        </div>
      </div>

      <div className="v3-map-embed__frame">
        <iframe
          title="แผนที่ร้าน JAGUAR SPK ซอยบุญศิริ 6 สมุทรปราการ"
          src={STORE.mapsEmbedUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    </section>
  );
}
