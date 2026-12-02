"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getGetCannabisMemberCardQueryKey,
  getGetMemberCardQueryKey,
  getListMemberActivityQueryKey,
  useGetCannabisMemberCard,
  useGetMemberCard,
  useListMemberActivity,
  type CannabisCard,
} from "@workspace/api-client-react";
import {
  api,
  errorText,
  formulaLabels,
  json,
  type MemberCardData,
  type RedemptionData,
  type RewardData,
  type Sale,
} from "./loyalty-api";
import { clearMemberCache, setSessionHint } from "./api-utils";
import { V3Icon } from "./v3-icon";
import { V3BottomNav } from "./v3-bottom-nav";
import { WalletMemberPass, type WalletClub, type WalletHistoryItem } from "./wallet-member-pass";
import { STORE } from "@/config/store";

const GOOGLE_MAPS_URL = STORE.mapsUrl;
const GOOGLE_MAPS_EMBED_URL = STORE.mapsEmbedUrl;
const LINE_CONTACT_URL = STORE.lineUrl;
const STORE_PHONE = STORE.phoneTel;

export function Welcome({
  initialTab,
  initialClub = "kratom",
}: {
  initialTab?: "login" | "register";
  initialClub?: WalletClub;
}) {
  const router = useRouter();
  const qc = useQueryClient();
  const [club, setClub] = useState<WalletClub>(initialClub);
  const [visible, setVisible] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setClub(initialClub);
  }, [initialClub]);

  useEffect(() => {
    const onVisibility = () => setVisible(document.visibilityState === "visible");
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const session = useQuery<{ authenticated: boolean }>({
    queryKey: ["/api/loyalty/session"],
    queryFn: () => api("/api/loyalty/session"),
    retry: false,
    refetchOnWindowFocus: true,
  });

  const isSignedIn = Boolean(session.data?.authenticated);
  const cardKey = getGetMemberCardQueryKey();
  const cardQuery = useGetMemberCard({
    query: {
      queryKey: cardKey,
      enabled: isSignedIn,
      refetchInterval: isSignedIn && visible ? 4000 : false,
      refetchIntervalInBackground: false,
      refetchOnWindowFocus: true,
      retry: false,
    },
  });

  const cannabisKey = getGetCannabisMemberCardQueryKey();
  const cannabisQuery = useGetCannabisMemberCard({
    query: {
      queryKey: cannabisKey,
      enabled: isSignedIn && club === "cannabis",
      refetchInterval: (q) => (q.state.data && visible ? 4000 : false),
      refetchIntervalInBackground: false,
      refetchOnWindowFocus: true,
      retry: false,
    },
  });

  const memberCode = cardQuery.data?.member_code ?? (cannabisQuery.data as CannabisCard | undefined)?.member_code;

  const qrQuery = useQuery<{ qr: string }>({
    queryKey: ["/api/loyalty/qr", memberCode],
    queryFn: () => api("/api/loyalty/qr"),
    enabled: isSignedIn && Boolean(memberCode),
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  });

  const salesQuery = useQuery<Sale[]>({
    queryKey: ["/api/loyalty/sales"],
    queryFn: () => api("/api/loyalty/sales"),
    enabled: isSignedIn && club === "kratom",
    refetchOnWindowFocus: false,
    retry: false,
  });

  const activityKey = getListMemberActivityQueryKey();
  const activityQuery = useListMemberActivity({
    query: {
      queryKey: activityKey,
      enabled: isSignedIn && club === "kratom",
      refetchOnWindowFocus: false,
      retry: false,
    },
  });

  const rewardsQuery = useQuery<RewardData[]>({
    queryKey: ["/api/loyalty/rewards"],
    queryFn: () => api("/api/loyalty/rewards"),
    enabled: isSignedIn && club === "kratom",
    refetchOnWindowFocus: false,
    retry: false,
  });

  const redemptionsQuery = useQuery<RedemptionData[]>({
    queryKey: ["/api/loyalty/redemptions"],
    queryFn: () => api("/api/loyalty/redemptions"),
    enabled: isSignedIn && club === "kratom",
    refetchInterval: isSignedIn && visible ? 15000 : false,
    refetchOnWindowFocus: false,
    retry: false,
  });

  const kratomHistory = useMemo<WalletHistoryItem[]>(() => {
    const purchaseItems = (salesQuery.data ?? []).map((sale) => ({
      id: `sale-${sale.id}`,
      createdAt: sale.created_at,
      title: `${formulaLabels[sale.formula] || sale.formula} · ${sale.bottle_count} ขวด`,
      detail: `฿${sale.amount_baht.toLocaleString("th-TH")}`,
      delta: sale.points_awarded,
    }));
    const pointItems = (activityQuery.data ?? [])
      .filter((ev) => !ev.reason.includes("ซื้อสินค้า"))
      .map((ev) => ({
        id: `act-${ev.id}`,
        createdAt: ev.created_at,
        title: ev.delta < 0 ? "แลกแต้ม" : "รับแต้ม",
        detail: ev.reason,
        delta: ev.delta,
      }));
    return [...purchaseItems, ...pointItems]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [activityQuery.data, salesQuery.data]);

  const cannabisCard = cannabisQuery.data as CannabisCard | undefined;
  const cannabisHistory = useMemo<WalletHistoryItem[]>(() => {
    return (cannabisCard?.recent_transactions ?? []).slice(0, 5).map((tx) => ({
      id: `can-${tx.id}`,
      createdAt: tx.created_at,
      title: tx.reason,
      detail: tx.grams_purchased > 0 ? `ซื้อ ${tx.grams_purchased} กรัม` : "รายการแต้มกัญชา",
      delta: tx.delta,
    }));
  }, [cannabisCard?.recent_transactions]);

  const handleSignOut = async () => {
    setLoggingOut(true);
    try {
      await api("/api/loyalty/logout", json("POST"));
      setSessionHint(false);
      clearMemberCache(qc);
      await qc.invalidateQueries({ queryKey: ["/api/loyalty/session"] });
    } catch {
      /* ignore transient logout error */
    } finally {
      setLoggingOut(false);
    }
  };

  const handleAuthenticated = (card: MemberCardData, authedClub: WalletClub) => {
    setClub(authedClub);
    qc.setQueryData(cardKey, card);
    qc.setQueryData(["/api/loyalty/session"], { authenticated: true });
    if (initialTab !== undefined) {
      router.push(authedClub === "cannabis" ? "/card/cannabis" : "/card");
    }
  };

  const activeBalance =
    club === "cannabis"
      ? (cannabisCard?.balance ?? cardQuery.data?.cannabis_balance ?? 0)
      : (cardQuery.data?.balance ?? 0);

  const activeRemainder =
    club === "cannabis"
      ? `เศษสะสม ${cannabisCard?.grams_remainder ?? cardQuery.data?.cannabis_remainder_grams ?? 0} g / 100 g ทบต่อ`
      : `เศษสะสม ฿${cardQuery.data?.kratom_remainder_baht ?? 0} / 100 ทบต่อ`;

  const cannabisError =
    club === "cannabis" && cannabisQuery.isError && (cannabisQuery.error as { status?: number })?.status !== 401
      ? errorText(cannabisQuery.error)
      : undefined;

  const kratomError =
    club === "kratom" && cardQuery.isError && (cardQuery.error as { status?: number })?.status !== 401
      ? errorText(cardQuery.error)
      : undefined;

  /* Dedicated /login or /register entry preserving existing auth test contracts */
  if (initialTab !== undefined) {
    return (
      <div className="v3-landing">
        <header className="v3-topbar">
          <div className="v3-topbar__inner">
            <Link href="/" className="v3-brand-lockup" aria-label="JAGUAR SPK หน้าแรก">
              <Image
                src="/brand/jaguar-spk-emblem-crisp.webp"
                alt="โลโก้ JAGUAR SPK"
                width={76}
                height={76}
                priority
                sizes="38px"
              />
              <span className="v3-brand-lockup__copy">
                <strong>JAGUAR SPK</strong>
                <small>{STORE.address}</small>
              </span>
            </Link>
            <nav className="v3-topbar__actions" aria-label="เมนูบัตรสมาชิก">
              <Link href="/card" className="v3-top-link" data-testid="link-card-top">
                บัตรสมาชิก
              </Link>
              <Link href="/brand" className="v3-top-link" data-testid="link-brand">
                แบรนด์
              </Link>
            </nav>
          </div>
        </header>

        <main className="v3-stack">
          <section className="v3-layer" aria-labelledby="auth-wallet-heading">
            <div className="v3-layer-head">
              <span className="v3-layer-kicker">MEMBER WALLET ACCESS</span>
              <span className="v3-layer-sub">แยกหมวดบัตรชัดเจน</span>
            </div>
            <h1 id="auth-wallet-heading" className="sr-only">
              เข้าสู่บัตรสมาชิก JAGUAR SPK
            </h1>

            {isSignedIn && (
              <div className="v3-promo-card mb-3" data-testid="panel-session">
                <div className="v3-promo-card__banner">
                  <div className="v3-promo-card__headline">
                    <h2>เข้าสู่ระบบแล้ว</h2>
                    <p>เลือกเปิดหน้าบัตรเต็มของหมวดที่ต้องการได้ทันที</p>
                  </div>
                  <Link
                    href={club === "cannabis" ? "/card/cannabis" : "/card"}
                    className="btn btn-secondary"
                    data-testid="link-open-card"
                  >
                    เปิดบัตรสมาชิก
                  </Link>
                </div>
              </div>
            )}

            <WalletMemberPass
              club={club}
              switchMode="state"
              onClubChange={setClub}
              signedIn={isSignedIn}
              authLoading={session.isLoading}
              initialAuthTab={initialTab}
              onAuthenticated={handleAuthenticated}
              memberCode={memberCode}
              memberLabel={cardQuery.data?.nickname || cardQuery.data?.display_name || cannabisCard?.display_name}
              phoneMasked={cardQuery.data?.phone_masked ?? cannabisCard?.phone_masked}
              balance={activeBalance}
              remainderLabel={activeRemainder}
              clubError={club === "cannabis" ? cannabisError : kratomError}
              onRetryClub={() => {
                if (club === "cannabis") void cannabisQuery.refetch();
                else void cardQuery.refetch();
              }}
              retryingClub={club === "cannabis" ? cannabisQuery.isFetching : cardQuery.isFetching}
              qr={{
                value: qrQuery.data?.qr,
                loading: qrQuery.isLoading,
                error: qrQuery.isError ? errorText(qrQuery.error) : undefined,
                retry: () => void qrQuery.refetch(),
                retrying: qrQuery.isFetching,
              }}
              historyItems={club === "cannabis" ? cannabisHistory : kratomHistory}
              historyLoading={club === "cannabis" ? cannabisQuery.isLoading : salesQuery.isLoading || activityQuery.isLoading}
              rewards={rewardsQuery.data ?? []}
              rewardsLoading={rewardsQuery.isLoading}
              redemptions={redemptionsQuery.data ?? []}
              redemptionsLoading={redemptionsQuery.isLoading}
              fullCardHref={club === "cannabis" ? "/card/cannabis" : "/card"}
            />
          </section>
        </main>
      </div>
    );
  }

  /* ============================================================
     3-Tier Storefront Landing Page (/)
     Layer 1: 390px Apple Wallet Card + QR + Quick Actions (Top)
     Layer 2: Compact Points & Promotion Check (Middle)
     Layer 3: Store Info, Map & Direct Call (Bottom)
     ============================================================ */
  return (
    <div className="v3-landing">
      <header className="v3-topbar">
        <div className="v3-topbar__inner">
          <Link href="/" className="v3-brand-lockup" aria-label="JAGUAR SPK หน้าแรก">
            <Image
              src="/brand/jaguar-spk-emblem-crisp.webp"
              alt="โลโก้ JAGUAR SPK"
              width={76}
              height={76}
              priority
              sizes="38px"
            />
            <span className="v3-brand-lockup__copy">
              <strong>JAGUAR SPK</strong>
              <small>{STORE.address}</small>
            </span>
          </Link>
          <div className="v3-topbar__actions">
            {isSignedIn ? (
              <button
                type="button"
                className="v3-top-link"
                disabled={loggingOut}
                data-testid="button-logout"
                onClick={() => void handleSignOut()}
              >
                <V3Icon name="log_out" size={16} />
                <span>ออก</span>
              </button>
            ) : null}
            <Link href="/redeem" className="v3-top-link" data-testid="link-redeem-top">
              แลกรางวัล
            </Link>
            <Link href="/brand" className="v3-top-link" data-testid="link-brand">
              แบรนด์
            </Link>
          </div>
        </div>
      </header>

      <main className="v3-stack">
        {/* LAYER 1: 390px Wallet Member Card + QR + Quick Actions */}
        <section
          id="wallet-layer"
          className="v3-layer"
          aria-labelledby="landing-title"
          data-testid="landing-layer-card"
        >
          <div className="v3-layer-head">
            <span className="v3-layer-kicker">01 · MEMBER WALLET PASS</span>
            <span className="v3-layer-sub">เปิด 24 ชั่วโมง</span>
          </div>
          <h1 id="landing-title" className="sr-only">
            JAGUAR SPK — บัตรสมาชิกดิจิทัล ซอยบุญศิริ 6 สมุทรปราการ
          </h1>

          <WalletMemberPass
            club={club}
            switchMode="state"
            onClubChange={setClub}
            signedIn={isSignedIn}
            authLoading={session.isLoading}
            onAuthenticated={handleAuthenticated}
            memberCode={memberCode}
            memberLabel={cardQuery.data?.nickname || cardQuery.data?.display_name || cannabisCard?.display_name}
            phoneMasked={cardQuery.data?.phone_masked ?? cannabisCard?.phone_masked}
            balance={activeBalance}
            remainderLabel={activeRemainder}
            clubError={club === "cannabis" ? cannabisError : kratomError}
            onRetryClub={() => {
              if (club === "cannabis") void cannabisQuery.refetch();
              else void cardQuery.refetch();
            }}
            retryingClub={club === "cannabis" ? cannabisQuery.isFetching : cardQuery.isFetching}
            qr={{
              value: qrQuery.data?.qr,
              loading: qrQuery.isLoading,
              error: qrQuery.isError ? errorText(qrQuery.error) : undefined,
              retry: () => void qrQuery.refetch(),
              retrying: qrQuery.isFetching,
            }}
            historyItems={club === "cannabis" ? cannabisHistory : kratomHistory}
            historyLoading={club === "cannabis" ? cannabisQuery.isLoading : salesQuery.isLoading || activityQuery.isLoading}
            rewards={rewardsQuery.data ?? []}
            rewardsLoading={rewardsQuery.isLoading}
            redemptions={redemptionsQuery.data ?? []}
            redemptionsLoading={redemptionsQuery.isLoading}
            fullCardHref={club === "cannabis" ? "/card/cannabis" : "/card"}
          />
        </section>

        {/* LAYER 2: Compact Points & Promotion Check */}
        <section
          id="compact-promo-check"
          className="v3-layer"
          aria-labelledby="promo-check-title"
          data-testid="landing-layer-promo"
        >
          <div className="v3-layer-head">
            <span className="v3-layer-kicker">02 · POINTS &amp; PROMO</span>
            <span className="v3-layer-sub">กติกาสะสมแยกหมวด</span>
          </div>

          <div className="v3-promo-card">
            <div className="v3-promo-card__banner">
              <div className="v3-promo-card__headline">
                <h2 id="promo-check-title">สะสม 10 แต้ม รับฟรี 1 รายการ</h2>
                <p>แต้มคำนวณฝั่งเซิร์ฟเวอร์ · หักแต้มเมื่อพนักงานยืนยันรับของเท่านั้น</p>
              </div>
              <span className="pill ready">10 PT</span>
            </div>

            <div className="v3-promo-rules">
              <div className="v3-promo-rule" data-club="kratom">
                <span className="v3-promo-rule__tag">KRATOM · CROWN GOLD</span>
                <strong>
                  {isSignedIn && cardQuery.data
                    ? `${cardQuery.data.balance}/10 แต้ม`
                    : "ครบ ฿100 = 1 แต้ม"}
                </strong>
                <small>
                  {isSignedIn && cardQuery.data
                    ? `เศษสะสม ฿${cardQuery.data.kratom_remainder_baht}/100 ทบต่อ`
                    : "ทบเศษยอดซื้อต่อเนื่องทุกบิล"}
                </small>
              </div>

              <div className="v3-promo-rule" data-club="cannabis">
                <span className="v3-promo-rule__tag">CANNABIS · JAGUAR GREEN</span>
                <strong>
                  {isSignedIn && (cannabisCard || cardQuery.data?.cannabis_balance !== null)
                    ? `${cannabisCard?.balance ?? cardQuery.data?.cannabis_balance ?? 0}/10 แต้ม`
                    : "ครบ 100 g = 1 แต้ม"}
                </strong>
                <small>
                  {isSignedIn && cardQuery.data
                    ? `เศษสะสม ${cannabisCard?.grams_remainder ?? cardQuery.data.cannabis_remainder_grams}/100 g`
                    : "แยกยอดแต้มไม่ปะปนกับกระท่อม"}
                </small>
              </div>
            </div>

            <ol className="v3-how-steps" aria-label="วิธีสะสมแต้ม">
              <li>
                <span className="v3-how-steps__num">1</span>
                <span>ซื้อครบทุก ฿100 = 1 แต้ม (เศษยอดทบให้รอบถัดไปอัตโนมัติ)</span>
              </li>
              <li>
                <span className="v3-how-steps__num">2</span>
                <span>สะสมครบ 10 แต้ม กดแลกรับฟรี 1 รายการได้ทันที</span>
              </li>
              <li>
                <span className="v3-how-steps__num">3</span>
                <span>แสดง QR บนบัตรให้พนักงานสแกนยืนยันตอนรับของที่เคาน์เตอร์</span>
              </li>
            </ol>
          </div>
        </section>

        {/* LAYER 3: Store Info, Map & Direct Call (Lowest Layer) */}
        <section
          id="store-contact"
          className="v3-layer"
          aria-labelledby="store-info-title"
          data-testid="landing-layer-store"
        >
          <div className="v3-layer-head">
            <span className="v3-layer-kicker">03 · STORE &amp; LOCATION</span>
            <span className="v3-layer-sub">สมุทรปราการ</span>
          </div>

          <div className="v3-store-card">
            <div className="v3-store-card__head">
              <div>
                <h2 id="store-info-title">JAGUAR SPK · ซอยบุญศิริ 6</h2>
                <p>{STORE.address} · โซนส่ง: {STORE.deliveryZone}</p>
              </div>
              <span className="v3-store-hours">24 HRS</span>
            </div>

            <div className="v3-store-actions">
              <a
                href={LINE_CONTACT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary v3-store-line"
                data-testid="link-delivery-contact"
              >
                <V3Icon name="line" size={18} />
                <span>ติดต่อ / สั่งด่วนทาง LINE {STORE.lineHandle}</span>
              </a>
              <a
                href={`tel:${STORE_PHONE}`}
                className="btn btn-secondary"
                data-testid="link-store-call"
              >
                <V3Icon name="phone" size={17} />
                <span>โทร {STORE.phoneDisplay}</span>
              </a>
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost"
                data-testid="link-home-map"
              >
                <V3Icon name="map_pin" size={17} />
                <span>เปิดแผนที่</span>
              </a>
            </div>

            <div className="v3-store-map">
              <iframe
                src={GOOGLE_MAPS_EMBED_URL}
                title={`แผนที่ร้าน JAGUAR SPK ${STORE.address}`}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
              <p className="v3-store-map__caption" data-testid="map-caption">
                <span>📍 {STORE.address}</span>
                <a href={`tel:${STORE_PHONE}`}>โทร {STORE.phoneDisplay}</a>
              </p>
            </div>
          </div>

          <footer className="v3-store-footer v3-compliance-footer" data-testid="compliance-footer">
            <p className="v3-compliance-footer__info">
              JAGUAR SPK • 97/56 ซอยบุญศิริ 6 สมุทรปราการ • เปิดบริการ 24 ชั่วโมง • โทร 099-612-5914 •
              LINE OA: @880beqva
            </p>
            <div className="v3-store-footer__row">
              <span>JAGUAR SPK · {STORE.slogan}</span>
              <nav aria-label="ลิงก์เพิ่มเติม">
                <Link href="/locator">พิกัดหน้าร้าน</Link>
                <Link href="/brand">รู้จักแบรนด์</Link>
                <Link href="/redeem">แลกรางวัล</Link>
                <Link href="/return-policy">นโยบายการคืนสินค้า</Link>
              </nav>
            </div>
            <p className="v3-store-footer__compliance">
              สงวนสิทธิ์สำหรับผู้ที่มีอายุ 20 ปีบริบูรณ์ขึ้นไปเท่านั้น
            </p>
          </footer>
        </section>
      </main>
      <V3BottomNav mode="card" />
    </div>
  );
}
