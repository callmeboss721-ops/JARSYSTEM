"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode, type TouchEvent } from "react";
import Image from "next/image";
import { JaguarPackLogo } from "./jaguar-pack-logo";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { useQueryClient } from "@tanstack/react-query";
import { STAMPS } from "./loyalty-card";
import { LoginForm, RegisterForm, type AuthClub } from "./auth-forms";
import { V3Icon } from "./v3-icon";
import {
  api,
  errorText,
  json,
  type MemberCardData,
  type RedemptionData,
  type RewardData,
} from "./loyalty-api";
import {
  canRequestRewardRedemption,
  createRedemptionAttemptTracker,
  createSingleFlightGuard,
  hasActivePendingRedemption,
} from "./redemption-guard";
import { STORE } from "@/config/store";

export type WalletClub = AuthClub;

export type WalletHistoryItem = {
  id: string;
  title: string;
  detail: string;
  createdAt: string;
  delta: number;
};

export type WalletQrState = {
  value?: string;
  loading: boolean;
  error?: string;
  retry?: () => void;
  retrying?: boolean;
};

type WalletMemberPassProps = {
  club: WalletClub;
  switchMode: "state" | "route";
  onClubChange?: (next: WalletClub) => void;
  signedIn: boolean;
  authLoading?: boolean;
  initialAuthTab?: "login" | "register";
  onAuthenticated?: (card: MemberCardData, club: WalletClub) => void;
  memberCode?: string;
  memberLabel?: string;
  phoneMasked?: string | null;
  balance?: number;
  remainderLabel?: string;
  clubError?: string;
  onRetryClub?: () => void;
  retryingClub?: boolean;
  qr: WalletQrState;
  historyItems?: WalletHistoryItem[];
  historyLoading?: boolean;
  rewards?: RewardData[];
  rewardsLoading?: boolean;
  redemptions?: RedemptionData[];
  redemptionsLoading?: boolean;
  fullCardHref?: string;
  footerSlot?: ReactNode;
  popKey?: number;
};

const CLUB_META: Record<
  WalletClub,
  {
    passTag: string;
    shortTitle: string;
    subTag: string;
    cardName: string;
    iconSrc: string;
    ruleShort: string;
    rewardShort: string;
    routeHref: string;
  }
> = {
  kratom: {
    passTag: "KRATOM PASS · CROWN GOLD",
    shortTitle: "KRATOM PASS",
    subTag: "CROWN GOLD",
    cardName: "บัตรสมาชิกกระท่อม",
    iconSrc: "/brand/icon-card-kratom-2026.webp",
    ruleShort: "ครบ ฿100 สะสม = 1 แต้ม",
    rewardShort: "ครบ 10 แต้ม รับฟรี 1 รายการ",
    routeHref: "/card",
  },
  cannabis: {
    passTag: "CANNABIS PASS · JAGUAR GREEN",
    shortTitle: "CANNABIS PASS",
    subTag: "JAGUAR GREEN",
    cardName: "บัตรสมาชิกกัญชา",
    iconSrc: "/brand/icon-card-cannabis-2026.webp",
    ruleShort: "ครบ 100 g สะสม = 1 แต้ม",
    rewardShort: "ครบ 10 แต้ม รับฟรี 1 รายการ",
    routeHref: "/card/cannabis",
  },
};

export function WalletMemberPass({
  club,
  switchMode,
  onClubChange,
  signedIn,
  authLoading = false,
  initialAuthTab = "login",
  onAuthenticated,
  memberCode,
  memberLabel,
  phoneMasked,
  balance = 0,
  remainderLabel,
  clubError,
  onRetryClub,
  retryingClub = false,
  qr,
  historyItems = [],
  historyLoading = false,
  rewards = [],
  rewardsLoading = false,
  redemptions = [],
  redemptionsLoading = false,
  fullCardHref,
  footerSlot,
  popKey = 0,
}: WalletMemberPassProps) {
  const router = useRouter();
  const qc = useQueryClient();
  const qrDialogRef = useRef<HTMLDialogElement>(null);
  const qrDialogTitleId = useId();
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const attemptTrackerRef = useRef(createRedemptionAttemptTracker());
  const redeemFlightRef = useRef(createSingleFlightGuard());

  const [authTab, setAuthTab] = useState<"login" | "register">(initialAuthTab);
  const [guestHint, setGuestHint] = useState<string | null>(null);
  const [activeDrawer, setActiveDrawer] = useState<"history" | "redeem" | null>(null);
  const [confirmReward, setConfirmReward] = useState<RewardData | null>(null);
  const [redeemBusy, setRedeemBusy] = useState(false);
  const [redeemError, setRedeemError] = useState<string | null>(null);
  const [redeemSuccess, setRedeemSuccess] = useState<string | null>(null);

  const meta = CLUB_META[club];
  const safeBalance = signedIn && !clubError ? Math.max(balance, 0) : 0;
  const filledSlots = Math.min(safeBalance, STAMPS);
  const remainingSlots = Math.max(STAMPS - filledSlots, 0);
  const isReady = signedIn && !clubError && safeBalance >= STAMPS;
  const pendingRequests = redemptions.filter((r) => r.status.trim().toLowerCase() === "pending");
  const hasPending = hasActivePendingRedemption(redemptions);
  const activeRewards = rewards.filter((r) => r.is_active && !r.is_demo);

  const switchClub = (next: WalletClub) => {
    if (next === club) return;
    setGuestHint(null);
    setRedeemError(null);
    setConfirmReward(null);
    if (switchMode === "state") {
      onClubChange?.(next);
    } else {
      router.push(CLUB_META[next].routeHref, { scroll: false });
    }
  };

  const onSwitchKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    switchClub(club === "kratom" ? "cannabis" : "kratom");
  };

  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    if (event.target instanceof Element && event.target.closest("button, a, input, select, textarea, dialog")) {
      touchStartRef.current = null;
      return;
    }
    const t = event.touches[0];
    touchStartRef.current = t ? { x: t.clientX, y: t.clientY } : null;
  };

  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const t = event.changedTouches.length === 1 ? event.changedTouches[0] : undefined;
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    if (club === "kratom" && dx < 0) switchClub("cannabis");
    else if (club === "cannabis" && dx > 0) switchClub("kratom");
  };

  const focusLoginInput = (hint: string) => {
    setAuthTab("login");
    setGuestHint(hint);
    requestAnimationFrame(() => {
      const input = document.getElementById("login-identifier");
      input?.scrollIntoView({ behavior: "smooth", block: "center" });
      input?.focus();
    });
  };

  const openQrModal = () => {
    if (!signedIn) {
      focusLoginInput("กรุณาเข้าสู่ระบบบนบัตรเพื่อแสดง QR ส่วนตัวสำหรับสแกนที่เคาน์เตอร์");
      return;
    }
    if (qr.value && qrDialogRef.current && !qrDialogRef.current.open) {
      qrDialogRef.current.showModal();
    }
  };

  const handleHistoryAction = () => {
    if (!signedIn) {
      focusLoginInput("เข้าสู่ระบบเพื่อดูประวัติการสะสมและใช้แต้มจริงของคุณ");
      return;
    }
    setActiveDrawer((prev) => (prev === "history" ? null : "history"));
  };

  const handleRedeemAction = () => {
    if (!signedIn) {
      const promoEl = document.getElementById("compact-promo-check");
      if (promoEl) {
        promoEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      focusLoginInput("สะสมครบ 10 แต้ม รับฟรี 1 รายการ · เข้าสู่ระบบเพื่อตรวจสอบสิทธิ์");
      return;
    }
    setRedeemError(null);
    setActiveDrawer((prev) => (prev === "redeem" ? null : "redeem"));
  };

  const submitRedemptionRequest = async (reward: RewardData) => {
    if (redeemFlightRef.current.isBusy()) return;
    if (!canRequestRewardRedemption({
      balance: safeBalance,
      pointsCost: reward.points_cost,
      hasPending,
      isSubmitting: redeemBusy,
    })) {
      return;
    }
    const requestId = attemptTrackerRef.current.getOrCreateRequestId(reward.id);
    await redeemFlightRef.current.run(async () => {
      setRedeemBusy(true);
      setRedeemError(null);
      try {
        const created = await api<RedemptionData>(
          "/api/loyalty/redemptions",
          json("POST", { reward_id: reward.id, request_id: requestId }),
        );
        attemptTrackerRef.current.clear(reward.id);
        setConfirmReward(null);
        setRedeemSuccess(created.reward_name || reward.name);
        await Promise.all([
          qc.invalidateQueries({ queryKey: ["/api/loyalty/card"] }),
          qc.invalidateQueries({ queryKey: ["/api/loyalty/redemptions"] }),
          qc.invalidateQueries({ queryKey: ["/api/loyalty/redeem-page"] }),
        ]);
      } catch (err) {
        setRedeemError(errorText(err));
      } finally {
        setRedeemBusy(false);
      }
    });
  };

  return (
    <div className="wallet-stage">
      {/* Apple Wallet Club Pass Switcher */}
      <nav
        className="wallet-club-tabs"
        aria-label="สลับหมวดบัตรสมาชิก"
        onKeyDown={onSwitchKeyDown}
      >
        {(["kratom", "cannabis"] as const).map((item) => {
          const itemMeta = CLUB_META[item];
          const active = club === item;
          const testId = item === "kratom" ? "link-switch-kratom" : "link-switch-cannabis";
          if (switchMode === "route") {
            return (
              <Link
                key={item}
                href={itemMeta.routeHref}
                aria-current={active ? "page" : undefined}
                className="wallet-club-tab"
                data-club={item}
                data-active={active}
                data-testid={testId}
              >
                <span className="wallet-club-tab__icon">
                  <Image src={itemMeta.iconSrc} alt="" aria-hidden="true" width={20} height={20} sizes="20px" />
                </span>
                <span className="wallet-club-tab__text">
                  <strong>{itemMeta.shortTitle}</strong>
                  <small>{itemMeta.subTag}</small>
                </span>
              </Link>
            );
          }
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              className="wallet-club-tab"
              data-club={item}
              data-active={active}
              data-testid={testId}
              onClick={() => switchClub(item)}
            >
              <span className="wallet-club-tab__icon">
                <Image src={itemMeta.iconSrc} alt="" aria-hidden="true" width={20} height={20} sizes="20px" />
              </span>
              <span className="wallet-club-tab__text">
                <strong>{itemMeta.shortTitle}</strong>
                <small>{itemMeta.subTag}</small>
              </span>
            </button>
          );
        })}
      </nav>

      {/* 390px Apple Wallet Member Card */}
      <article
        className={`wallet-pass ${club === "cannabis" ? "t-cannabis" : "t-kratom"}`}
        data-kind={club}
        data-pop-key={popKey}
        data-testid={club === "kratom" ? "card-member" : "card-cannabis-member"}
        aria-label={meta.cardName}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onTouchCancel={() => { touchStartRef.current = null; }}
      >
        <div className="wallet-pass__inner" data-testid="swipe-card-surface">
          <header className="wallet-pass__header">
            <div className="wallet-pass__identity">
              <span className="wallet-pass__emblem">
                <JaguarPackLogo size={36} title="ตรา JAGUAR SPK" />
              </span>
              <div className="wallet-pass__titles">
                <span className="wallet-pass__tag" data-testid={`pass-tag-${club}`}>
                  {meta.passTag}
                </span>
                <span className="wallet-pass__brand">{meta.cardName}</span>
              </div>
            </div>
            {signedIn && !clubError ? (
              <span className="wallet-pass__status wallet-pass__status--3d" role="status">
                <img
                  src={
                    isReady
                      ? "/ui/luxury-3d-2026/status/badge-ready-to-redeem.png"
                      : "/ui/luxury-3d-2026/status/badge-collecting.png"
                  }
                  alt={isReady ? "พร้อมแลกฟรี" : "กำลังสะสม"}
                />
              </span>
            ) : (
              <span className="wallet-pass__status pill" role="status">
                {!signedIn ? "รอเข้าใช้" : "ปิดชั่วคราว"}
              </span>
            )}
          </header>

          {/* Primary Wallet Strip: Points + Member Info */}
          <div className="wallet-pass__strip">
            <div className="wallet-pass__field">
              <span className="wallet-pass__label">POINTS · แต้มสะสม</span>
              {signedIn && !clubError ? (
                <>
                  <div className="wallet-pass__points-value">
                    <strong data-testid={club === "kratom" ? "text-balance" : "text-cannabis-balance"}>
                      {safeBalance}
                    </strong>
                    <span>/{STAMPS}</span>
                  </div>
                  <span className="wallet-pass__sub">
                    {remainderLabel ?? meta.ruleShort}
                  </span>
                  {safeBalance > STAMPS && (
                    <span className="wallet-pass__sub" data-testid="text-extra-points">
                      แต้มคงเหลือรวม {safeBalance} แต้ม
                    </span>
                  )}
                </>
              ) : (
                <>
                  <div className="wallet-pass__points-value" aria-label="ยังไม่แสดงแต้มจนกว่าจะเข้าสู่ระบบ">
                    <strong>—</strong>
                    <span>/{STAMPS}</span>
                  </div>
                  <span className="wallet-pass__sub">{meta.ruleShort}</span>
                </>
              )}
            </div>

            <div className="wallet-pass__field wallet-pass__field--right">
              <span className="wallet-pass__label">MEMBER PASS</span>
              {signedIn && memberCode ? (
                <>
                  <span
                    className="wallet-pass__member-code"
                    data-testid={club === "kratom" ? "text-member-code" : "cannabis-member-code"}
                  >
                    @{memberCode}
                  </span>
                  <span className="wallet-pass__member-name">
                    {memberLabel || "สมาชิก JAGUAR"}
                  </span>
                  {phoneMasked && <span className="wallet-pass__sub mono">{phoneMasked}</span>}
                </>
              ) : (
                <>
                  <span className="wallet-pass__member-code">JAGUAR SPK</span>
                  <span className="wallet-pass__sub">ล็อกอินแยกหมวด</span>
                </>
              )}
            </div>
          </div>

          {/* Design System v3 10-Slot Collecting Track */}
          <div className="wallet-pass__track" role="group" aria-label={`ช่องสะสมแต้ม ${meta.cardName}`}>
            <div className="wallet-pass__track-top">
              <span>{meta.rewardShort}</span>
              <strong>
                {!signedIn
                  ? "เข้าใช้เพื่อดูช่องสะสม"
                  : clubError
                    ? "ยังไม่เปิดใช้งาน"
                    : isReady
                      ? `แลกได้ ${Math.floor(safeBalance / STAMPS)} สิทธิ์`
                      : `อีก ${remainingSlots} แต้มครบสิทธิ์`}
              </strong>
            </div>
            <ol className="wallet-pass__slots-grid">
              {Array.from({ length: STAMPS }, (_, idx) => {
                const done = signedIn && !clubError && idx < filledSlots;
                const next = signedIn && !clubError && !isReady && idx === filledSlots;
                const isFreeSlot = idx === STAMPS - 1;
                const stampSrc = done
                  ? club === "cannabis"
                    ? "/ui/luxury-3d-2026/stamps/stamp-leaf-neon.png"
                    : "/ui/luxury-3d-2026/stamps/stamp-paw-neon.png"
                  : isFreeSlot
                    ? "/ui/luxury-3d-2026/stamps/stamp-free-10-gold.png"
                    : `/ui/luxury-3d-2026/stamps/stamp-0${idx + 1}-gold.png`;
                return (
                  <li
                    key={`${popKey}-${idx}`}
                    className={`slot is-3d${done ? " done" : next ? " next" : ""}`}
                    data-free={isFreeSlot ? "true" : undefined}
                    data-testid={`${club === "kratom" ? "stamp" : "cannabis-stamp"}-${idx + 1}`}
                  >
                    <img src={stampSrc} alt="" aria-hidden="true" loading="eager" />
                    <span className="sr-only">
                      ช่องที่ {idx + 1} {done ? "สะสมแล้ว" : next ? "ช่องถัดไป" : "ยังไม่สะสม"}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="wallet-pass__divider" aria-hidden="true" />

          {/* QR Pedestal (Signed-In) OR Club-Separated Login/Register (Signed-Out) */}
          {authLoading ? (
            <div className="wallet-pass__qr-zone">
              <div className="wallet-pass__qr-loading" role="status">
                กำลังตรวจสอบสถานะบัตร…
              </div>
            </div>
          ) : signedIn ? (
            clubError ? (
              <div className="wallet-pass__qr-error" role="alert">
                <span>{clubError}</span>
                {onRetryClub && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={onRetryClub}
                    disabled={retryingClub}
                  >
                    {retryingClub ? "รอสักครู่…" : "ลองใหม่"}
                  </button>
                )}
              </div>
            ) : (
              <div
                id="member-qr-target"
                className="wallet-pass__qr-zone"
                data-testid={club === "kratom" ? "member-qr" : "cannabis-member-qr"}
              >
                {qr.loading ? (
                  <div className="wallet-pass__qr-loading" aria-label="กำลังโหลด QR">
                    กำลังเตรียม QR…
                  </div>
                ) : qr.error || !qr.value ? (
                  <div className="wallet-pass__qr-error" role="alert">
                    <span>QR ไม่พร้อมใช้งานชั่วคราว</span>
                    {qr.retry && (
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={qr.retry}
                        disabled={qr.retrying}
                      >
                        {qr.retrying ? "รอ…" : "โหลดใหม่"}
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      className="wallet-pass__qr-button"
                      aria-haspopup="dialog"
                      aria-label={`ขยาย QR สมาชิก ${memberCode ?? ""} สำหรับให้พนักงานสแกน`}
                      onClick={openQrModal}
                    >
                      <QRCodeSVG
                        value={qr.value}
                        size={132}
                        level="M"
                        includeMargin
                        bgColor="var(--text)"
                        fgColor="var(--bg)"
                        aria-label={`QR สมาชิก ${memberCode ?? ""}`}
                      />
                      <span className="wallet-pass__qr-caption">แตะเพื่อขยายสแกนที่เคาน์เตอร์</span>
                    </button>
                    <span className="wallet-pass__qr-hint">
                      QR เฉพาะบุคคล (แยกจากรหัสล็อกอิน) · อัปเดตแต้มอัตโนมัติ
                    </span>
                  </>
                )}
              </div>
            )
          ) : (
            <section className="wallet-auth" aria-label={`เข้าสู่ระบบ ${meta.shortTitle}`}>
              <div className="wallet-auth__head">
                <span className="wallet-auth__club-badge">
                  <V3Icon name={club === "cannabis" ? "leaf" : "crown"} size={16} />
                  <span>{meta.passTag}</span>
                </span>
                <span className="wallet-auth__notice">ไม่แสดงแต้ม/QR จำลอง</span>
              </div>

              {guestHint && (
                <p className="wallet-auth__notice" role="status">
                  {guestHint}
                </p>
              )}

              <div className="wallet-auth__mode-switch" role="tablist" aria-label="เลือกรูปแบบการเข้าใช้งาน">
                <button
                  type="button"
                  role="tab"
                  id="tab-login"
                  aria-selected={authTab === "login"}
                  tabIndex={authTab === "login" ? 0 : -1}
                  className="wallet-auth__mode-btn"
                  data-testid="tab-login"
                  onClick={() => setAuthTab("login")}
                >
                  เข้าใช้บัตร
                </button>
                <button
                  type="button"
                  role="tab"
                  id="tab-register"
                  aria-selected={authTab === "register"}
                  tabIndex={authTab === "register" ? 0 : -1}
                  className="wallet-auth__mode-btn"
                  data-testid="tab-register"
                  onClick={() => setAuthTab("register")}
                >
                  สมัครสมาชิกใหม่
                </button>
              </div>

              <div role="tabpanel" aria-labelledby={authTab === "login" ? "tab-login" : "tab-register"}>
                {authTab === "login" ? (
                  <LoginForm
                    club={club}
                    variant="wallet"
                    onAuthenticated={(card, authedClub) => {
                      setGuestHint(null);
                      onAuthenticated?.(card, authedClub);
                    }}
                  />
                ) : (
                  <RegisterForm
                    club={club}
                    variant="wallet"
                    onAuthenticated={(card, authedClub) => {
                      setGuestHint(null);
                      onAuthenticated?.(card, authedClub);
                    }}
                  />
                )}
              </div>
            </section>
          )}

          {/* Quick Actions on the 390px Card (min-height: var(--tap) = 44px+) */}
          <div className="wallet-pass__actions" role="group" aria-label="เมนูลัดประจำบัตร">
            <button
              type="button"
              className="wallet-action-btn wallet-action-btn--3d"
              data-testid="card-action-scan"
              onClick={openQrModal}
            >
              <img src="/ui/luxury-3d-2026/actions/btn-show-qr.png" alt="แสดง QR สแกนที่เคาน์เตอร์" />
              <span className="sr-only">สแกนที่เคาน์เตอร์</span>
            </button>
            <button
              type="button"
              className="wallet-action-btn"
              data-active={activeDrawer === "history"}
              aria-expanded={signedIn ? activeDrawer === "history" : undefined}
              data-testid="card-action-history"
              onClick={handleHistoryAction}
            >
              <V3Icon name="history" size={19} />
              <span>ประวัติแต้ม</span>
            </button>
            <button
              type="button"
              className="wallet-action-btn wallet-action-btn--3d"
              data-active={activeDrawer === "redeem"}
              data-highlight={isReady}
              aria-expanded={signedIn ? activeDrawer === "redeem" : undefined}
              data-testid="card-action-redeem"
              onClick={handleRedeemAction}
            >
              <img
                src={
                  isReady
                    ? "/ui/luxury-3d-2026/actions/btn-redeem-reward.png"
                    : "/ui/luxury-3d-2026/actions/btn-need-10-pts.png"
                }
                alt={isReady ? "แลกของรางวัล" : "ต้องมี 10 แต้ม"}
              />
              <span className="sr-only">สิทธิ์รับของฟรี</span>
            </button>
          </div>

          {(fullCardHref || footerSlot) && (
            <div className="wallet-pass__footer-bar">
              <span>{STORE.address}</span>
              {footerSlot ?? (
                fullCardHref ? (
                  <Link
                    href={fullCardHref}
                    className="wallet-pass__open-link"
                    data-testid={club === "kratom" ? "link-hero-kratom-card" : "link-hero-cannabis-card"}
                  >
                    <span>เปิดหน้าบัตรเต็ม</span>
                    <V3Icon name="arrow_right" size={15} />
                  </Link>
                ) : null
              )}
            </div>
          )}
        </div>
      </article>

      {/* Expandable Live Point History Drawer */}
      {signedIn && activeDrawer === "history" && (
        <section className="wallet-drawer" aria-label={`ประวัติแต้ม ${meta.cardName}`} data-testid="wallet-history-drawer">
          <div className="wallet-drawer__head">
            <h3>ประวัติแต้มล่าสุด · {meta.shortTitle}</h3>
            <button
              type="button"
              className="btn-icon"
              aria-label="ปิดประวัติแต้ม"
              onClick={() => setActiveDrawer(null)}
            >
              <V3Icon name="cancel" size={18} />
            </button>
          </div>
          {historyLoading ? (
            <p className="wallet-pass__sub">กำลังโหลดรายการแต้ม…</p>
          ) : historyItems.length === 0 ? (
            <p className="wallet-pass__sub">ยังไม่มีรายการสะสมหรือใช้แต้มในหมวดนี้</p>
          ) : (
            <ul className="wallet-drawer__list">
              {historyItems.slice(0, 5).map((item) => (
                <li key={item.id} className="wallet-drawer__item">
                  <div className="wallet-drawer__item-copy">
                    <strong>{item.title}</strong>
                    <small>
                      {item.detail} · {new Date(item.createdAt).toLocaleString("th-TH")}
                    </small>
                  </div>
                  <span
                    className="wallet-drawer__delta"
                    data-negative={item.delta < 0}
                  >
                    {item.delta > 0 ? `+${item.delta}` : item.delta} แต้ม
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Expandable Duplicate-Safe Free Reward Drawer */}
      {signedIn && activeDrawer === "redeem" && (
        <section className="wallet-drawer" aria-label="สิทธิ์รับของฟรี" data-testid="wallet-redeem-drawer">
          <div className="wallet-drawer__head">
            <h3>สิทธิ์รับของฟรี · {meta.shortTitle}</h3>
            <button
              type="button"
              className="btn-icon"
              aria-label="ปิดหน้าต่างสิทธิ์รับของฟรี"
              onClick={() => {
                setActiveDrawer(null);
                setConfirmReward(null);
              }}
            >
              <V3Icon name="cancel" size={18} />
            </button>
          </div>

          {redeemSuccess && (
            <div className="wallet-drawer__item" role="status">
              <div className="wallet-drawer__item-copy">
                <strong>ส่งคำขอแลก “{redeemSuccess}” แล้ว</strong>
                <small>แต้มจะถูกหักเมื่อพนักงานยืนยันการรับของที่เคาน์เตอร์เท่านั้น (ไม่หักซ้ำ)</small>
              </div>
            </div>
          )}

          {club === "cannabis" ? (
            <div className="grid gap-2.5">
              <p className="wallet-pass__sub">
                {isReady
                  ? `คุณมี ${safeBalance} แต้ม (แลกได้ ${Math.floor(safeBalance / STAMPS)} สิทธิ์) · แสดง QR ให้พนักงานสแกนยืนยันแลกรับฟรีที่เคาน์เตอร์ได้ทันที`
                  : `สะสมอีก ${remainingSlots} แต้มเพื่อรับฟรี 1 รายการ (ครบทุก 100 g = 1 แต้ม)`}
              </p>
              <button
                type="button"
                className="btn btn-primary"
                data-testid="member-redeem-cta"
                onClick={openQrModal}
              >
                <V3Icon name="qr" size={18} />
                <span>เปิด QR ให้พนักงานสแกน</span>
              </button>
            </div>
          ) : (
            <div className="grid gap-2.5">
              {hasPending && (
                <div className="wallet-drawer__item" role="status" data-testid="wallet-pending-redemption">
                  <div className="wallet-drawer__item-copy">
                    <strong>มีคำขอรอยืนยัน: {pendingRequests[0]?.reward_name ?? "รางวัลสมาชิก"}</strong>
                    <small>ระบบจำกัดคำขอค้าง 1 รายการต่อบัญชีเพื่อป้องกันการตัดแต้มซ้ำ แสดงบัตรที่เคาน์เตอร์ได้เลย</small>
                  </div>
                </div>
              )}

              {safeBalance < STAMPS && (
                <p className="wallet-pass__sub">
                  ต้องมีอย่างน้อย 10 แต้มจึงจะขอแลกได้ · ขณะนี้ขาดอีก {STAMPS - safeBalance} แต้ม
                </p>
              )}

              {rewardsLoading || redemptionsLoading ? (
                <p className="wallet-pass__sub">กำลังตรวจสอบรายการรางวัล…</p>
              ) : activeRewards.length === 0 ? (
                <p className="wallet-pass__sub">
                  โปรโมชันสะสม 10 แต้ม รับฟรี 1 รายการ · สอบถามสินค้าที่ร่วมรายการและแลกผ่านพนักงานที่เคาน์เตอร์
                </p>
              ) : confirmReward ? (
                <div className="grid gap-2.5" data-testid="wallet-redeem-confirm">
                  <div className="wallet-drawer__item">
                    <div className="wallet-drawer__item-copy">
                      <strong>ยืนยันขอแลก “{confirmReward.name}”?</strong>
                      <small>
                        ใช้ {confirmReward.points_cost} แต้ม · แต้มจะหักเมื่อพนักงานยืนยันที่ร้านเท่านั้น
                      </small>
                    </div>
                  </div>
                  {redeemError && (
                    <p className="wallet-auth__error" role="alert">
                      {redeemError}
                    </p>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      className="btn btn-ghost"
                      disabled={redeemBusy}
                      onClick={() => {
                        setConfirmReward(null);
                        setRedeemError(null);
                      }}
                    >
                      ยกเลิก
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={redeemBusy || hasPending}
                      data-testid="wallet-redeem-confirm-submit"
                      onClick={() => void submitRedemptionRequest(confirmReward)}
                    >
                      {redeemBusy ? "กำลังส่งคำขอ…" : "ยืนยันขอแลก"}
                    </button>
                  </div>
                </div>
              ) : (
                <ul className="wallet-drawer__list">
                  {activeRewards.map((reward) => {
                    const eligible = canRequestRewardRedemption({
                      balance: safeBalance,
                      pointsCost: reward.points_cost,
                      hasPending,
                      isSubmitting: redeemBusy,
                    });
                    return (
                      <li key={reward.id} className="wallet-drawer__item">
                        <div className="wallet-drawer__item-copy">
                          <strong>{reward.name}</strong>
                          <small>
                            ใช้ {reward.points_cost} แต้ม{reward.description ? ` · ${reward.description}` : ""}
                          </small>
                        </div>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          disabled={!eligible}
                          data-testid="member-redeem-cta"
                          onClick={() => {
                            attemptTrackerRef.current.getOrCreateRequestId(reward.id);
                            setRedeemError(null);
                            setConfirmReward(reward);
                          }}
                        >
                          {hasPending ? "รอยืนยัน" : eligible ? "แลกสิทธิ์" : `${reward.points_cost} แต้ม`}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

              <Link href="/redeem" className="btn btn-ghost">
                <span>เปิดหน้าแลกรางวัลทั้งหมด</span>
                <V3Icon name="arrow_right" size={16} />
              </Link>
            </div>
          )}
        </section>
      )}

      {/* Fullscreen Counter QR Dialog */}
      {signedIn && qr.value && (
        <dialog
          ref={qrDialogRef}
          className="v3-qr-dialog"
          aria-labelledby={qrDialogTitleId}
          onClick={(e) => {
            if (e.target === qrDialogRef.current) qrDialogRef.current.close();
          }}
        >
          <div className="v3-qr-dialog__sheet">
            <div className="v3-qr-dialog__card" data-kind={club}>
              <div className="v3-qr-dialog__top">
                <div className="grid gap-0.5">
                  <span className="wallet-pass__tag" id={qrDialogTitleId}>
                    {meta.passTag}
                  </span>
                  <strong className="mono">@{memberCode}</strong>
                </div>
                <button
                  type="button"
                  className="btn-icon"
                  aria-label="ปิดหน้าต่าง QR"
                  onClick={() => qrDialogRef.current?.close()}
                >
                  <V3Icon name="cancel" size={20} />
                </button>
              </div>
              <div className="v3-qr-dialog__paper">
                <QRCodeSVG
                  value={qr.value}
                  size={248}
                  level="H"
                  includeMargin
                  bgColor="var(--text)"
                  fgColor="var(--bg)"
                  aria-label={`QR สมาชิก ${memberCode ?? ""} สำหรับสแกนที่เคาน์เตอร์`}
                />
              </div>
              <p className="wallet-pass__qr-hint">
                ยื่นหน้าจอนี้ให้พนักงานสแกนที่เคาน์เตอร์เพื่อสะสมแต้มหรือยืนยันรับของฟรี
              </p>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}
