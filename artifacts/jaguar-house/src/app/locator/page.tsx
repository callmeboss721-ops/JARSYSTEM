"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Script from "next/script";
import { STORE } from "@/config/store";
import { ComplianceFooter } from "@/components/brand/compliance-footer";

const MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
const PLACE_ID = "ChIJDxvJJHuh4jARidTbyNYu1S0";
const STORE_COORDS = { lat: 13.6078933, lng: 100.6027725 };
const DIRECTIONS_URL = `https://www.google.com/maps/search/?api=1&query=${STORE_COORDS.lat},${STORE_COORDS.lng}&query_place_id=${PLACE_ID}`;
const EMBED_URL = `https://maps.google.com/maps?q=${STORE_COORDS.lat},${STORE_COORDS.lng}&ll=${STORE_COORDS.lat},${STORE_COORDS.lng}&z=16&hl=th&output=embed`;

const JAGUAR_DARK_MAP_STYLES = [
  { elementType: "geometry", stylers: [{ color: "#0c100e" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#b8c0cc" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#070908" }] },
  {
    featureType: "administrative.locality",
    elementType: "labels.text.fill",
    stylers: [{ color: "#f3efe6" }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [{ color: "#8a94a0" }],
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#0f2419" }],
  },
  {
    featureType: "poi.park",
    elementType: "labels.text.fill",
    stylers: [{ color: "#34d399" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#19201c" }],
  },
  {
    featureType: "road",
    elementType: "geometry.stroke",
    stylers: [{ color: "#0b0e0c" }],
  },
  {
    featureType: "road.arterial",
    elementType: "geometry",
    stylers: [{ color: "#1d2b23" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#143824" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry.stroke",
    stylers: [{ color: "#00a651" }],
  },
  {
    featureType: "road.highway",
    elementType: "labels.text.fill",
    stylers: [{ color: "#d4af37" }],
  },
  {
    featureType: "transit",
    elementType: "geometry",
    stylers: [{ color: "#121a16" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#060b09" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#3a5a4a" }],
  },
];

const LOCATOR_CONFIGURATION = {
  locations: [
    {
      title: "🍃Jaguar🍃 Kratom & Cannabis กระท่อม กัญชา น้ำท่อม ใกล้ฉัน",
      address1: "97/56 ซอยบุญศิริ 6",
      address2: "เมืองสมุทรปราการ, สมุทรปราการ 10270",
      coords: STORE_COORDS,
      placeId: PLACE_ID,
    },
  ],
  mapOptions: {
    center: STORE_COORDS,
    fullscreenControl: true,
    mapTypeControl: false,
    streetViewControl: false,
    zoom: 15,
    zoomControl: true,
    maxZoom: 18,
    styles: JAGUAR_DARK_MAP_STYLES,
  },
  mapsApiKey: MAPS_API_KEY,
  capabilities: {
    input: true,
    autocomplete: true,
    directions: true,
    distanceMatrix: true,
    details: true,
    actions: true,
  },
};

type StoreLocatorElement = HTMLElement & {
  configureFromQuickBuilder?: (config: typeof LOCATOR_CONFIGURATION) => void;
};

export default function LocatorPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const hasApiKey = Boolean(MAPS_API_KEY && MAPS_API_KEY !== "YOUR_API_KEY_HERE");

  useEffect(() => {
    if (!hasApiKey) return;
    let cancelled = false;
    async function initLocator() {
      if (typeof window === "undefined" || !("customElements" in window)) return;
      await window.customElements.whenDefined("gmpx-store-locator");
      if (cancelled || !containerRef.current) return;
      const locator = containerRef.current.querySelector("gmpx-store-locator") as StoreLocatorElement | null;
      locator?.configureFromQuickBuilder?.(LOCATOR_CONFIGURATION);
    }
    void initLocator();
    return () => {
      cancelled = true;
    };
  }, [hasApiKey]);

  return (
    <div className="v3-locator-shell" data-testid="locator-page">
      {hasApiKey ? (
        <Script
          type="module"
          src="https://ajax.googleapis.com/ajax/libs/@googlemaps/extended-component-library/0.6.15/index.min.js"
          strategy="afterInteractive"
        />
      ) : null}

      <header className="v3-locator-topbar">
        <div className="v3-locator-brand">
          <div>
            <h1 className="v3-locator-title">
              JAGUAR <span>SPK</span> · พิกัดหน้าร้าน
            </h1>
            <p className="v3-locator-sub">
              97/56 ซอยบุญศิริ 6 สมุทรปราการ 10270 · ส่งไวบางเมือง–ปากน้ำ
            </p>
          </div>
          <span className="v3-locator-pill">
            <span className="v3-locator-dot" aria-hidden="true" />
            เปิด 24 ชม.
          </span>
        </div>

        <div className="v3-locator-actions">
          <a
            className="v3-btn-emerald"
            href={DIRECTIONS_URL}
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
          <Link href="/order" className="v3-top-link">
            สั่งซื้อออนไลน์
          </Link>
          <Link href="/card" className="v3-top-link">
            บัตร VIP
          </Link>
        </div>
      </header>

      <main className="v3-locator-main">
        {hasApiKey ? (
          <div
            ref={containerRef}
            className="v3-locator-gmpx"
            dangerouslySetInnerHTML={{
              __html: `<gmpx-api-loader key="${MAPS_API_KEY}" solution-channel="GMP_QB_locatorplus_v11_cABD"></gmpx-api-loader><gmpx-store-locator></gmpx-store-locator>`,
            }}
          />
        ) : (
          <div className="v3-locator-split">
            <aside className="v3-locator-sidebar">
              <span className="v3-woven-tag">● STORE LOCATOR · 24H</span>
              <h2 className="v3-locator-card-title">
                JAGUAR SPK · กระท่อม กัญชา น้ำท่อม ใกล้ฉัน
              </h2>
              <p className="v3-locator-card-addr">
                97/56 ซอยบุญศิริ 6 ตำบลบางเมือง อำเภอเมืองสมุทรปราการ สมุทรปราการ 10270
              </p>

              <dl className="v3-locator-facts">
                <div>
                  <dt>เวลาทำการ</dt>
                  <dd className="is-open">เปิดบริการ 24 ชั่วโมง (ทุกวัน)</dd>
                </div>
                <div>
                  <dt>โซนส่งฟรี 150฿</dt>
                  <dd>{STORE.deliveryZone}</dd>
                </div>
                <div>
                  <dt>โทรด่วน</dt>
                  <dd>
                    <a href={`tel:${STORE.phoneTel}`}>{STORE.phoneDisplay}</a>
                  </dd>
                </div>
                <div>
                  <dt>LINE OA</dt>
                  <dd>
                    <a href={STORE.lineUrl} target="_blank" rel="noopener noreferrer">
                      {STORE.lineHandle}
                    </a>
                  </dd>
                </div>
              </dl>

              <div className="v3-locator-sidebar-cta">
                <a
                  className="v3-btn-emerald"
                  href={DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  เปิดเส้นทางใน Google Maps →
                </a>
                <a className="v3-btn-gold-outline" href={`tel:${STORE.phoneTel}`}>
                  โทร {STORE.phoneDisplay}
                </a>
              </div>
            </aside>

            <div className="v3-locator-mapframe">
              <iframe
                title="แผนที่ร้าน JAGUAR SPK ซอยบุญศิริ 6 สมุทรปราการ"
                src={EMBED_URL}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        )}
      </main>

      <div className="v3-locator-footer-wrap">
        <ComplianceFooter hideMap />
      </div>
    </div>
  );
}
