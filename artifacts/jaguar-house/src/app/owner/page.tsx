"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { JaguarMark } from "@/components/brand/jaguar-mark";
import { BrandIcon, type BrandIconName } from "@/components/brand/brand-icon";
import { EmptyState, ErrorState, LoadingSpinner, LoadingState } from "@/components/brand/ui";
import { PinPad } from "@/components/brand/pin-pad";
import { PublicPoster } from "@/components/brand/shop-tools";
import { OwnerBanking } from "@/components/brand/banking";
import { OwnerProducts } from "@/components/brand/owner-products";
import { OwnerProductSales } from "@/components/brand/product-sales";
import { MenuStockPanel } from "@/components/brand/menu-stock-panel";
import { OWNER, api, clearScope, statusOf, isWholeBaht, cleanCode, codePattern, errorText, formulaLabels, json, type MemberCardData, type RedemptionData, type RewardData } from "@/components/brand/loyalty-api";
import { buildOwnerActivityCsv, buildOwnerSalesCsv, downloadCsvFile } from "@/components/brand/owner-reports-csv";
import { getGetOwnerSecurityQueryKey, getGetOwnerSummaryQueryKey, getGetOwnerAuditLogQueryKey, useGetOwnerSecurity, useUpdateCannabisPointsFeature, useGetOwnerSummary, useGetOwnerAuditLog, useListOwnerMemberHistory, type ListOwnerMemberHistoryParams, type OwnerAuditEntry } from "@workspace/api-client-react";
import { Input } from "@workspace/jaguar-spk-design-system/components/ui/input";
import { Label } from "@workspace/jaguar-spk-design-system/components/ui/label";
import { Textarea } from "@workspace/jaguar-spk-design-system/components/ui/textarea";
import { BrandV4Icon } from "@workspace/jaguar-spk-design-system/components/ui/brand-v4-icon";

type View="reports"|"product-sales"|"live-stock"|"members"|"rewards"|"products"|"pending"|"banking"|"security"|"poster";
const tabs:{id:View;label:string;icon:BrandIconName}[]=[
  {id:"reports",label:"ยอดขาย",icon:"dashboard"},
  {id:"product-sales",label:"ขายสินค้าทั่วไป",icon:"products"},
  {id:"live-stock",label:"สต็อกหน้าร้าน",icon:"products"},
  {id:"members",label:"สมาชิก",icon:"members"},
  {id:"rewards",label:"รางวัล",icon:"rewards"},
  {id:"products",label:"สินค้า",icon:"products"},
  {id:"pending",label:"แลกรางวัล",icon:"redeem"},
  {id:"banking",label:"บัญชี / โอน",icon:"banking"},
  {id:"security",label:"ความปลอดภัย",icon:"security"},
  {id:"poster",label:"ป้าย QR",icon:"qr"},
];
export default function OwnerPage(){
  const qc=useQueryClient();
  const [auth,setAuth]=useState<boolean|null>(null),[view,setView]=useState<View>("reports"),[pin,setPin]=useState(""),[pinError,setPinError]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
  const [search,setSearch]=useState(""),[searchQ,setSearchQ]=useState(""),[name,setName]=useState(""),[code,setCode]=useState(""),[phone,setPhone]=useState(""),[nickname,setNickname]=useState("");
  const [historySearch,setHistorySearch]=useState(""),[historyFrom,setHistoryFrom]=useState(""),[historyTo,setHistoryTo]=useState("");
  const [historyFilter,setHistoryFilter]=useState<ListOwnerMemberHistoryParams|null>(null);
  const [rewardName,setRewardName]=useState(""),[description,setDescription]=useState(""),[cost,setCost]=useState("");
  const [staffPin,setStaffPin]=useState(""),[ownerPin,setOwnerPin]=useState("");
   const summaryKey=getGetOwnerSummaryQueryKey();
   const summary=useGetOwnerSummary({query:{queryKey:summaryKey,enabled:auth===true,refetchInterval:30000,retry:false}});
   const auditKey=getGetOwnerAuditLogQueryKey();
   const audit=useGetOwnerAuditLog({query:{queryKey:auditKey,enabled:auth===true&&view==="reports",refetchInterval:15000,retry:false}});
   const history=useListOwnerMemberHistory(historyFilter??{q:""},{query:{enabled:auth===true&&view==="reports"&&historyFilter!==null,retry:false}});
  const members=useQuery<MemberCardData[]>({queryKey:[`${OWNER}/members`,searchQ],queryFn:()=>api(`${OWNER}/members?q=${encodeURIComponent(searchQ)}`),enabled:auth===true&&view==="members"});
  const rewards=useQuery<RewardData[]>({queryKey:[`${OWNER}/rewards`],queryFn:()=>api(`${OWNER}/rewards`),enabled:auth===true&&view==="rewards"});
  const visibleMembers=(members.data??[]).filter(m=>!m.is_demo);
  const visibleRewards=(rewards.data??[]).filter(r=>!r.is_demo);
  const pending=useQuery<RedemptionData[]>({queryKey:[`${OWNER}/pending`],queryFn:()=>api(`${OWNER}/pending`),enabled:auth===true,refetchInterval:15000});
  const pendingCount=pending.data?.length??0;
  const securityKey=getGetOwnerSecurityQueryKey();
  const security=useGetOwnerSecurity({query:{queryKey:securityKey,enabled:auth===true,retry:false}});
  const cannabisFeature=useUpdateCannabisPointsFeature();
  useEffect(()=>{void api(`${OWNER}/summary`).then(()=>setAuth(true)).catch(e=>{if(statusOf(e)!==401&&statusOf(e)!==403)setPinError(errorText(e));setAuth(false);});},[]);
  const login=async(e:FormEvent)=>{e.preventDefault();if(!/^\d{4,12}$/.test(pin)){setPinError("PIN เจ้าของร้านเป็นตัวเลข 4–12 หลัก");return;}setBusy(true);setPinError("");try{await api(`${OWNER}/login`,json("POST",{pin}));setPin("");setAuth(true);}catch(e){setPinError(errorText(e));}finally{setBusy(false);}};
  const logout=async()=>{try{await api(`${OWNER}/logout`,json("POST"));setAuth(false);clearScope(qc,"owner");}catch(e){setMessage(errorText(e));}};
  const createMember=async(e:FormEvent)=>{e.preventDefault();if(!codePattern.test(code)){setMessage("รหัสสมาชิกต้องมี 6–8 ตัว");return;}if(nickname.trim().length<2||nickname.trim().length>20){setMessage("ชื่อเล่นต้องมี 2–20 ตัวอักษร");return;}setBusy(true);try{await api(`${OWNER}/members`,json("POST",{name,member_code:code,phone,nickname:nickname.trim()}));setMessage("เพิ่มสมาชิกเรียบร้อย");setName("");setCode("");setPhone("");setNickname("");await members.refetch();}catch(e){setMessage(errorText(e));}finally{setBusy(false);}};
  const removeMember=async(m:MemberCardData)=>{if(!window.confirm(`ยืนยันปิดบัญชี ${m.display_name || m.member_code}?`))return;setBusy(true);try{await api(`${OWNER}/members/${encodeURIComponent(m.id)}`,json("DELETE"));setMessage("ปิดบัญชีสมาชิกแล้ว");await members.refetch();await summary.refetch();}catch(e){setMessage(errorText(e));}finally{setBusy(false);}};
  const addReward=async(e:FormEvent)=>{e.preventDefault();if(!isWholeBaht(cost)||Number(cost)<10||Number(cost)>100000){setMessage("แต้มที่ใช้ต้องเป็นจำนวนเต็มตั้งแต่ 10–100,000");return;}setBusy(true);try{await api(`${OWNER}/rewards`,json("POST",{name:rewardName,description,points_cost:Number(cost)}));setMessage("เพิ่มรางวัลแล้ว");setRewardName("");setDescription("");setCost("");await rewards.refetch();}catch(e){setMessage(errorText(e));}finally{setBusy(false);}};
  const toggleReward=async(r:RewardData)=>{setBusy(true);try{await api(`${OWNER}/rewards/${encodeURIComponent(r.id)}`,json("PATCH",{is_active:!r.is_active}));await rewards.refetch();setMessage(r.is_active?"ปิดรางวัลแล้ว":"เปิดรางวัลแล้ว");}catch(e){setMessage(errorText(e));}finally{setBusy(false);}};
  const confirmReward=async(id:string)=>{setBusy(true);try{await api(`${OWNER}/redemptions/${encodeURIComponent(id)}/confirm`,json("POST",{}));setMessage("ยืนยันการแลกรางวัลแล้ว");await pending.refetch();await summary.refetch();}catch(e){setMessage(errorText(e));}finally{setBusy(false);}};
  const changePins=async(e:FormEvent)=>{e.preventDefault();if(staffPin&&!/^\d{4,12}$/.test(staffPin)){setMessage("PIN พนักงานต้องเป็นตัวเลข 4–12 หลัก");return;}if(ownerPin&&!/^\d{6,12}$/.test(ownerPin)){setMessage("PIN เจ้าของร้านต้องเป็นตัวเลข 6–12 หลัก");return;}if(!staffPin&&!ownerPin){setMessage("กรอก PIN ใหม่อย่างน้อยหนึ่งช่อง");return;}setBusy(true);try{await api(`${OWNER}/pins`,json("POST",{...(staffPin?{staff_pin:staffPin}:{}),...(ownerPin?{owner_pin:ownerPin}:{})}));setStaffPin("");setOwnerPin("");setAuth(false);clearScope(qc,"owner");if(staffPin)clearScope(qc,"staff");setPinError("");setMessage("บันทึก PIN แล้ว กรุณาเข้าสู่ระบบใหม่");}catch(e){setMessage(errorText(e));}finally{setBusy(false);}};
  const searchMemberHistory=(e:FormEvent)=>{e.preventDefault();const q=historySearch.trim();if(!q){setMessage("กรอกรหัสหรือชื่อสมาชิกเพื่อค้นประวัติ");return;}if(historyFrom&&historyTo&&historyFrom>historyTo){setMessage("วันที่เริ่มต้นต้องไม่อยู่หลังวันที่สิ้นสุด");return;}setMessage("");setHistoryFilter({q,...(historyFrom?{from:historyFrom}:{}),...(historyTo?{to:historyTo}:{})});};
  const setCannabisFeature=async(enabled:boolean)=>{setMessage("");try{await cannabisFeature.mutateAsync({data:{enabled}});await qc.invalidateQueries({queryKey:securityKey});setMessage(enabled?"เปิดการสะสมแต้มกัญชาแล้ว":"ปิดการสะสมแต้มกัญชาแล้ว");}catch(e){setMessage(errorText(e));}};
  const maxFormulaBaht=Math.max(1,...(summary.data?.by_formula.map(r=>r.amount_baht)??[1]));
   return <div className="owner-workspace min-h-[100dvh]"><header className="staff-topline sticky top-0 z-40 border-b border-[var(--line)]"><div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-2"><Link href="/" className="flex items-center gap-2 no-underline min-h-11"><JaguarMark size={34}/><span className="font-display tracking-wider text-[var(--gold-2)]">JAGUAR <small className="text-[var(--emerald-2)]">OWNER</small></span></Link>{auth&&<div className="flex items-center gap-2"><Link href="/staff" className="btn btn-ghost !min-h-11 !px-3 text-xs">เคาน์เตอร์พนักงาน</Link><button className="btn btn-ghost !min-h-11 !px-4" onClick={logout}>ออกจากระบบ</button></div>}</div></header>
  <main className={`mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8 ${auth ? "v3-ops-shell" : ""}`}>
       {auth===null?<div className="max-w-sm mx-auto"><LoadingState label="กำลังตรวจสอบสิทธิ์เจ้าของร้าน" /></div>:!auth?<section className="staff-auth-grid owner-auth-grid">
         <div className="staff-auth-grid__main">
           <header className="staff-auth-intro mb-6"><p className="eyebrow">Owner access</p><h1 className="font-display text-3xl font-semibold mt-2">ห้องเจ้าของร้าน</h1><p className="text-sm text-[var(--muted)] mt-2">จัดการยอดขาย สมาชิก และระบบสะสมแต้ม</p></header>
           {message&&<p role="status" className="mb-4 rounded-xl border border-[var(--glass-line)] p-3 text-sm text-[var(--gold-2)]">{message}</p>}
           <form className="panel p-5 sm:p-6 space-y-4" onSubmit={login}>
             <div className="field"><Label htmlFor="owner-pin">PIN เจ้าของร้าน</Label><Input id="owner-pin" className="input !min-h-12 text-center !text-2xl !tracking-[.5em]" type="password" inputMode="numeric" autoComplete="one-time-code" maxLength={12} value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,"").slice(0,12))}/></div>
             <PinPad value={pin} onChange={setPin} tone="gold" label="แป้นตัวเลข PIN เจ้าของร้าน"/>
             {pinError&&<p role="alert" className="field-error">{pinError}</p>}
             <button className="btn btn-gold w-full min-h-12" disabled={busy}>{busy&&<LoadingSpinner className="loading-spinner--button"/>}{busy?"กำลังตรวจสอบ…":"เข้าสู่ห้องเจ้าของร้าน"}</button>
           </form>
           <Link href="/staff" className="flex justify-center items-center min-h-11 text-sm text-[var(--muted)] mt-5">เข้าสู่ระบบพนักงาน</Link>
         </div>
         <aside className="staff-auth-grid__aside panel">
           <BrandV4Icon name="shield-pin" size={68} assetBase="/brand/v4" />
           <p className="eyebrow">JAGUAR SPK · OWNER</p>
           <h2 className="font-display text-2xl font-semibold">ระบบดูแลร้าน</h2>
           <p className="text-sm text-[var(--muted)]">จัดการยอดขาย สมาชิก และระบบสะสมแต้มจากพื้นที่เจ้าของร้าน</p>
         </aside>
       </section>
    :<div className="space-y-5">
      <header className="flex flex-wrap justify-between items-end gap-3">
        <div><p className="eyebrow">Owner control room</p><h1 className="font-display text-2xl sm:text-4xl font-semibold">{tabs.find(t=>t.id===view)?.label ?? "ภาพรวมร้าน"}</h1></div>
        {pendingCount>0 && view!=="pending" && (
          <button type="button" className="v3-queue-alert sm:w-auto" onClick={()=>setView("pending")}>
            <span>คำขอแลกรางวัลรอยืนยัน {pendingCount} รายการ</span>
            <span className="font-mono text-xs">เปิดดู →</span>
          </button>
        )}
      </header>
      {(security.data?.staff_default_pin||security.data?.owner_default_pin)&&<p role="status" className="rounded-xl border border-[var(--glass-line)] p-3 text-sm text-[var(--gold-2)]">ยังมี PIN เริ่มต้นที่ต้องเปลี่ยนในเมนูความปลอดภัย</p>}
      {message&&<p role="status" className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-3 text-sm text-[var(--emerald-2)]">{message}</p>}
      <nav className="owner-menu-tabs v3-ops-tabstrip" aria-label="เมนูเจ้าของร้าน">
        {tabs.map(t=>(
          <button key={t.id} type="button" className="owner-menu-tab v3-ops-tabstrip__btn" aria-pressed={view===t.id} data-testid={`owner-tab-${t.id}`} onClick={()=>setView(t.id)}>
            <BrandIcon className="owner-menu-tab__image" name={t.icon} size={18} tone={view===t.id ? "gold" : "neutral"} />
            <span>{t.label}</span>
            {t.id==="pending" && pendingCount>0 && <span className="v3-ops-tabstrip__badge">{pendingCount}</span>}
          </button>
        ))}
      </nav>
     {view==="reports"&&(summary.isLoading?<LoadingState label="กำลังโหลดภาพรวมร้าน" />:summary.isError?<ErrorState message={errorText(summary.error)} onRetry={()=>void summary.refetch()} retrying={summary.isFetching}/>:summary.data&&<div className="space-y-5">
        <section className="v3-kpi-hero" aria-label="สรุปยอดขายวันนี้">
          <div className="v3-kpi-hero__top">
            <div>
              <p className="eyebrow">Today live pulse</p>
              <p className="text-xs text-[var(--muted)] mt-1">ยอดขายสะสมแต้มวันนี้ (เวลาไทย)</p>
              <p className="v3-kpi-hero__amount mt-1">฿{Number(summary.data.today_sales).toLocaleString("th-TH")}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className="btn btn-ghost !min-h-11 !px-3 text-xs" onClick={()=>void summary.refetch()} disabled={summary.isFetching}>{summary.isFetching?"กำลังอัปเดต…":"รีเฟรช"}</button>
              <button type="button" className="btn btn-gold !min-h-11 !px-4 text-xs" data-testid="button-export-sales-csv" onClick={()=>{const dateStamp=new Date().toISOString().slice(0,10);downloadCsvFile(`jaguar-sales-report-${dateStamp}.csv`,buildOwnerSalesCsv(summary.data));setMessage("ส่งออกรายงานยอดขายเป็นไฟล์ CSV แล้ว");}}>ส่งออกยอดขาย (CSV)</button>
            </div>
          </div>
          <div className="v3-kpi-hero__subgrid">
            <div className="v3-kpi-hero__stat"><small>แต้มที่ออกวันนี้</small><strong>{Number(summary.data.today_points_issued).toLocaleString("th-TH")} แต้ม</strong></div>
            <div className="v3-kpi-hero__stat"><small>จำนวนครั้งเข้าร้านวันนี้</small><strong>{Number(summary.data.today_visits).toLocaleString("th-TH")} ครั้ง</strong></div>
            <div className="v3-kpi-hero__stat"><small>แลกฟรีหน้าร้านวันนี้</small><strong>{Number(summary.data.today_redemptions).toLocaleString("th-TH")} ครั้ง</strong></div>
          </div>
        </section>
        <section aria-label="ตัวเลขภาพรวมสะสม" className="owner-report-highlights grid grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            ["สมาชิกซื้อกระท่อมจริง",summary.data.kratom_members,"คน","gold"],
            ["สมาชิกซื้อกัญชาจริง",summary.data.cannabis_members,"คน","green"],
            ["ยอดขายสะสมรวม",summary.data.total_sales,"บาท","default"],
            ["จำนวนเข้าร้านรวม",summary.data.total_visits,"ครั้ง","default"],
            ["แลกรางวัลรวม",summary.data.redemptions,"ครั้ง","default"],
            ["สมาชิกทั้งหมด",summary.data.members,"คน","default"],
          ].map(([label,value,unit,tone])=><div className="panel p-4 sm:p-5" data-tone={tone} key={String(label)}><p className="text-xs text-[var(--muted)]">{label}</p><p className="font-display text-xl sm:text-2xl font-semibold mt-1.5 tabular-nums">{Number(value).toLocaleString("th-TH")} <span className="text-xs font-normal text-[var(--muted)]">{unit}</span></p></div>)}
        </section>
      <section className="panel p-4 sm:p-6"><div className="flex flex-wrap items-end justify-between gap-3 mb-4"><div><p className="eyebrow">Sales mix</p><h2 className="font-display text-xl font-semibold mt-1">ยอดขายแยกตามสูตร</h2></div><span className="text-xs text-[var(--muted)]">{summary.data.by_formula.length} สูตร</span></div>{!summary.data.by_formula.length?<EmptyState title="ยังไม่มีรายการยอดขาย"/>:<>
         <div className="space-y-2.5 sm:hidden">{summary.data.by_formula.map(row=>{const sharePct=Math.max(6,Math.round((row.amount_baht/maxFormulaBaht)*100));return <article key={row.formula} className="rounded-xl border border-[var(--line)] p-3.5 grid gap-2"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="font-semibold text-sm">{formulaLabels[row.formula]}</p><p className="text-xs text-[var(--muted)]">วันนี้ {row.today_sales_count} บิล · {row.today_bottles_sold} ขวด</p><p className="text-xs text-[var(--muted)]">รวม {row.sales_count} บิล · {row.bottles_sold} ขวด</p></div><div className="text-right shrink-0"><p className="font-mono font-semibold text-[var(--gold-2)]">วันนี้ ฿{row.today_amount_baht.toLocaleString("th-TH")}</p><p className="font-mono text-xs">รวม ฿{row.amount_baht.toLocaleString("th-TH")}</p></div></div><div className="v3-formula-bar" aria-hidden="true"><span className="v3-formula-bar__fill" style={{width:`${sharePct}%`}}/></div><p className="text-xs text-[var(--gold-2)]">แต้มที่ให้วันนี้ {row.today_points_awarded} · รวม {row.points_awarded}</p></article>;})}</div>
         <div className="hidden sm:block overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead><tr className="text-xs text-[var(--muted)] border-b border-[var(--line)]"><th className="py-3">สูตร</th><th className="py-3 text-right">บิลวันนี้</th><th className="py-3 text-right">ยอดวันนี้</th><th className="py-3 text-right">บิลรวม</th><th className="py-3 text-right">ขวดรวม</th><th className="py-3 text-right">แต้มรวม</th><th className="py-3 text-right">ยอดรวม</th></tr></thead><tbody>{summary.data.by_formula.map(row=>{const sharePct=Math.max(6,Math.round((row.amount_baht/maxFormulaBaht)*100));return <tr key={row.formula} className="border-b border-[var(--line)]"><th className="py-3 font-medium"><div>{formulaLabels[row.formula]}</div><div className="v3-formula-bar mt-1.5 max-w-[180px]" aria-hidden="true"><span className="v3-formula-bar__fill" style={{width:`${sharePct}%`}}/></div></th><td className="py-3 text-right font-mono">{row.today_sales_count}</td><td className="py-3 text-right font-mono">฿{row.today_amount_baht.toLocaleString("th-TH")}</td><td className="py-3 text-right font-mono">{row.sales_count}</td><td className="py-3 text-right font-mono">{row.bottles_sold}</td><td className="py-3 text-right font-mono">{row.points_awarded}</td><td className="py-3 text-right font-mono">฿{row.amount_baht.toLocaleString("th-TH")}</td></tr>;})}</tbody></table></div>
       </>}</section>
       <section className="owner-audit-panel panel p-4 sm:p-6" aria-labelledby="owner-history-heading">
         <div className="owner-audit-panel__heading"><div><p className="eyebrow">Member transaction history</p><h2 id="owner-history-heading" className="font-display text-xl font-semibold">ค้นประวัติรายการสมาชิก</h2></div><div className="flex items-center gap-2"><span className="owner-audit-panel__count">{history.data?.length ?? 0} รายการ</span>{history.data?.length?<button type="button" className="btn btn-ghost !min-h-11 !px-3 text-xs" data-testid="button-export-history-csv" onClick={()=>{const dateStamp=new Date().toISOString().slice(0,10);downloadCsvFile(`jaguar-member-history-${dateStamp}.csv`,buildOwnerActivityCsv(history.data));setMessage("ส่งออกประวัติรายการสมาชิกเป็นไฟล์ CSV แล้ว");}}>ส่งออก CSV</button>:null}</div></div>
         <form onSubmit={searchMemberHistory} className="grid grid-cols-1 sm:grid-cols-[minmax(0,1.5fr)_minmax(140px,1fr)_minmax(140px,1fr)_auto] gap-3 items-end mt-4">
           <div className="field"><Label htmlFor="owner-history-query">รหัสหรือชื่อสมาชิก</Label><Input id="owner-history-query" className="input !min-h-12" value={historySearch} onChange={e=>setHistorySearch(e.target.value)} maxLength={64} autoComplete="off" required placeholder="กรอกรหัส ชื่อจริง หรือชื่อเล่น"/></div>
           <div className="field"><Label htmlFor="owner-history-from">ตั้งแต่วันที่</Label><Input id="owner-history-from" className="input !min-h-12" type="date" value={historyFrom} onChange={e=>setHistoryFrom(e.target.value)}/></div>
           <div className="field"><Label htmlFor="owner-history-to">ถึงวันที่</Label><Input id="owner-history-to" className="input !min-h-12" type="date" value={historyTo} onChange={e=>setHistoryTo(e.target.value)}/></div>
           <button className="btn btn-gold !min-h-12" type="submit" disabled={history.isFetching}>ค้นประวัติ</button>
         </form>
         <p className="text-xs text-[var(--muted)] mt-3">ค้นได้ด้วยรหัส ชื่อจริง หรือชื่อเล่น · วันที่อ้างอิงเวลาไทย · แสดงสูงสุด 200 รายการ</p>
         {history.isLoading?<div className="mt-4"><LoadingState label="กำลังค้นประวัติรายการสมาชิก" compact/></div>
           :history.isError?<div className="mt-4"><ErrorState message={errorText(history.error)} onRetry={()=>void history.refetch()} retrying={history.isFetching}/></div>
           :historyFilter&&!history.data?.length?<div className="mt-4"><EmptyState title="ไม่พบประวัติในช่วงที่เลือก"/></div>
           :history.data?.length?<ActivityEntries events={history.data}/>
           :<div className="mt-4"><EmptyState title="กรอกรหัสหรือชื่อสมาชิกเพื่อเริ่มค้นหา"/></div>}
       </section>
       <section className="owner-audit-panel panel p-4 sm:p-6" aria-labelledby="owner-audit-heading">
         <div className="owner-audit-panel__heading"><div><p className="eyebrow">Persistent activity log</p><h2 id="owner-audit-heading" className="font-display text-xl font-semibold">กิจกรรมล่าสุดของร้าน</h2></div><div className="flex items-center gap-2"><span className="owner-audit-panel__count">{audit.data?.length ?? 0} รายการ</span>{audit.data?.length?<button type="button" className="btn btn-ghost !min-h-11 !px-3 text-xs" data-testid="button-export-audit-csv" onClick={()=>{const dateStamp=new Date().toISOString().slice(0,10);downloadCsvFile(`jaguar-activity-log-${dateStamp}.csv`,buildOwnerActivityCsv(audit.data));setMessage("ส่งออกกิจกรรมล่าสุดเป็นไฟล์ CSV แล้ว");}}>ส่งออก CSV</button>:null}</div></div>
         {audit.isLoading?<LoadingState label="กำลังโหลดประวัติกิจกรรม" compact />:audit.isError?<ErrorState message={errorText(audit.error)} onRetry={()=>void audit.refetch()} retrying={audit.isFetching}/>:!audit.data?.length?<EmptyState title="ยังไม่มีประวัติกิจกรรม"/>:<ActivityEntries events={audit.data}/>}
       </section>
     </div>)}
       {view==="members"&&<div className="grid lg:grid-cols-[1fr_.72fr] gap-5 items-start"><section className="panel p-5 sm:p-6"><h2 className="font-display text-xl font-semibold mb-4">สมาชิก</h2><form onSubmit={e=>{e.preventDefault();setSearchQ(search.trim());}} className="flex gap-2"><div className="field flex-1"><Label htmlFor="owner-member-q">ค้นหาชื่อ รหัส หรือเบอร์</Label><Input id="owner-member-q" className="input !min-h-12" value={search} onChange={e=>setSearch(e.target.value)}/></div><button className="btn btn-ghost self-end min-h-12">ค้นหา</button></form>{members.isLoading?<div className="mt-4"><LoadingState label="กำลังโหลดรายชื่อสมาชิก" compact /></div>:members.isError?<ErrorState message={errorText(members.error)} onRetry={()=>void members.refetch()} retrying={members.isFetching}/>:!visibleMembers.length?<div className="mt-4"><EmptyState title={searchQ?"ไม่พบสมาชิก":"ยังไม่มีสมาชิก"}/></div>:<div className="owner-member-table-wrap"><table className="owner-member-table"><thead><tr><th scope="col">สมาชิก</th><th scope="col">รหัสสมาชิก</th><th scope="col">ยอดแต้ม</th><th scope="col">สถานะ</th><th scope="col">จัดการ</th></tr></thead><tbody>{visibleMembers.map(m=><tr key={m.id}><td data-label="สมาชิก"><strong>{m.display_name||"สมาชิก"}</strong></td><td data-label="รหัสสมาชิก" className="font-mono">{m.member_code}</td><td data-label="ยอดแต้ม" className="font-mono">{m.balance}</td><td data-label="สถานะ"><span className={m.balance>=10?"ready-badge":"owner-member-status"}>{m.balance>=10?"แลกได้":m.status}</span></td><td data-label="จัดการ"><button className="btn btn-danger !min-h-11 !px-3 text-xs" disabled={busy} onClick={()=>void removeMember(m)}>ปิดบัญชี</button></td></tr>)}</tbody></table></div>}</section>
       <section className="panel p-5 sm:p-6"><p className="eyebrow">Create member</p><h2 className="font-display text-xl font-semibold mb-4">เพิ่มสมาชิก</h2><form className="space-y-4" onSubmit={createMember}><Field id="owner-name" label="ชื่อจริง" value={name} set={setName}/><Field id="owner-nickname" label="ชื่อเล่น" value={nickname} set={setNickname}/><Field id="owner-code" label="รหัส 6–8 ตัว" value={code} set={v=>setCode(cleanCode(v))}/><Field id="owner-phone" label="เบอร์มือถือ" value={phone} set={setPhone}/><button className="btn btn-neon w-full" disabled={busy}>เพิ่มบัญชี</button></form></section></div>}
     {view==="rewards"&&<div className="grid lg:grid-cols-[.8fr_1.2fr] gap-5 items-start"><section className="panel p-5 sm:p-6"><p className="eyebrow">New reward</p><h2 className="font-display text-xl font-semibold mb-4">เพิ่มของรางวัล</h2><form onSubmit={addReward} className="space-y-4"><Field id="reward-name" label="ชื่อรางวัล" value={rewardName} set={setRewardName}/><div className="field"><Label htmlFor="reward-desc">รายละเอียด</Label><Textarea id="reward-desc" className="input !min-h-12 !py-3" value={description} onChange={e=>setDescription(e.target.value)}/></div><div className="field"><Label htmlFor="reward-cost">แต้มที่ใช้</Label><Input id="reward-cost" className="input !min-h-12" type="number" min="1" step="1" value={cost} onChange={e=>setCost(e.target.value)} required/></div><button className="btn btn-neon w-full min-h-12" disabled={busy}>เพิ่มรางวัล</button></form></section><section className="panel p-5 sm:p-6"><h2 className="font-display text-xl font-semibold mb-4">รายการรางวัล</h2>{rewards.isLoading?<LoadingState label="กำลังโหลดของรางวัล" compact />:rewards.isError?<ErrorState message={errorText(rewards.error)} onRetry={() => void rewards.refetch()} retrying={rewards.isFetching}/>:!visibleRewards.length?<EmptyState title="ยังไม่มีรางวัล"/>:<ul className="space-y-3 list-none p-0">{visibleRewards.map(r=><li key={r.id} className="rounded-xl border border-[var(--line-2)] p-4 flex items-start gap-3"><div className="min-w-0 flex-1"><p className="font-semibold">{r.name}</p><p className="text-sm text-[var(--muted)]">{r.points_cost} แต้ม{r.description?` · ${r.description}`:""}</p><span className={`chip ${r.is_active?"chip-done":"chip-pending"} mt-2 inline-flex`}>{r.is_active?"เปิดใช้งาน":"ปิดชั่วคราว"}</span></div><button className="btn btn-ghost !min-h-11 !px-3 text-xs" disabled={busy} onClick={()=>void toggleReward(r)}>{r.is_active?"ปิด":"เปิด"}</button></li>)}</ul>}</section></div>}
     {view==="pending"&&<section className="panel p-5 sm:p-6"><h2 className="font-display text-xl font-semibold mb-4">คำขอแลกรางวัล</h2>{pending.isLoading?<LoadingState label="กำลังโหลดคำขอ" compact />:pending.isError?<ErrorState message={errorText(pending.error)} onRetry={()=>void pending.refetch()} retrying={pending.isFetching}/>:!pending.data?.length?<EmptyState title="ไม่มีคำขอรอยืนยัน"/>:<ul className="grid md:grid-cols-2 gap-3 list-none p-0">{pending.data.map(r=><li key={r.id} className="rounded-xl border border-[var(--line-2)] p-4"><p className="font-semibold">{r.reward_name}</p><p className="text-sm text-[var(--muted)]">{r.member_nickname || r.member_code} · {r.phone_last4 ? `ลงท้าย ${r.phone_last4} · ` : ""}{r.points_spent} แต้ม · {new Date(r.created_at).toLocaleString("th-TH")}</p><button className="btn btn-gold w-full mt-3" disabled={busy} onClick={()=>void confirmReward(r.id)}>ยืนยันส่งมอบ</button></li>)}</ul>}</section>}
     {view==="security"&&(security.isLoading?<LoadingState label="กำลังโหลดสถานะความปลอดภัย" />:security.isError?<ErrorState message={errorText(security.error)} onRetry={()=>void security.refetch()} retrying={security.isFetching}/>:<div className="space-y-4 max-w-2xl">
       <section className="panel p-5 sm:p-6"><p className="eyebrow">Separate access</p><h2 className="font-display text-xl font-semibold mb-2">PIN พนักงานและเจ้าของร้าน</h2><p className="text-sm text-[var(--muted)] mb-5">เปลี่ยนอย่างใดอย่างหนึ่งหรือทั้งสองอย่างได้ ระบบจะปิดห้องเจ้าของร้านหลังบันทึก</p><form onSubmit={changePins} className="space-y-4"><Field id="staff-new-pin" label={`PIN ใหม่สำหรับพนักงาน${security.data?.staff_default_pin?" · ยังเป็นค่าเริ่มต้น":""}`} value={staffPin} set={v=>setStaffPin(v.replace(/\D/g,""))} type="password"/><Field id="owner-new-pin" label={`PIN ใหม่สำหรับเจ้าของร้าน${security.data?.owner_default_pin?" · ยังเป็นค่าเริ่มต้น":""}`} value={ownerPin} set={v=>setOwnerPin(v.replace(/\D/g,""))} type="password"/><p className="text-xs text-[var(--muted)]">พนักงาน 4–12 หลัก · เจ้าของร้าน 6–12 หลัก · ค่า PIN จะไม่แสดงในหน้าจอหลังบันทึก</p><button className="btn btn-neon w-full" disabled={busy}>บันทึก PIN</button></form></section>
       <section className="panel p-5 sm:p-6"><p className="eyebrow">Loyalty feature</p><h2 className="font-display text-xl font-semibold mb-2">แต้มสะสมกัญชา</h2><p className="text-sm text-[var(--muted)] mb-4">ปิดไว้โดยค่าเริ่มต้น การเปิดใช้อนุญาตให้พนักงานบันทึกการซื้อเพื่อสะสมแต้มกัญชา</p>
         <Label className="owner-feature-switch counter-feature-disabled p-4" htmlFor="owner-cannabis-feature">
           <span><strong className="block text-[var(--text)]">เปิดรับแต้มจากการซื้อกัญชา</strong><span className="owner-feature-status" role="status">{security.data?.cannabis_points_enabled ? "เปิดใช้งานแล้ว" : "ปิดอยู่ · พนักงานบันทึกการซื้อไม่ได้"}</span></span>
           <input id="owner-cannabis-feature" data-testid="owner-cannabis-feature" type="checkbox" checked={security.data?.cannabis_points_enabled ?? false} disabled={cannabisFeature.isPending} onChange={e=>void setCannabisFeature(e.target.checked)} />
         </Label>
       </section>
     </div>)}
    {view==="poster"&&<PublicPoster/>}
    {view==="banking"&&<OwnerBanking/>}
    {view==="products"&&<OwnerProducts/>}
     {view==="product-sales"&&<OwnerProductSales/>}
     {view==="live-stock"&&<MenuStockPanel/>}
    </div>}
  </main>
  {auth && (
    <nav className="v3-ops-dock" aria-label="แถบทางลัดเจ้าของร้านบนมือถือ">
      <button type="button" className="v3-ops-dock__btn" data-active={view==="reports"} onClick={()=>setView("reports")}>
        <BrandIcon name="dashboard" size={18} tone={view==="reports"?"gold":"neutral"} />
        <span>ยอดขาย</span>
      </button>
      <button type="button" className="v3-ops-dock__btn" data-active={view==="products"} onClick={()=>setView("products")}>
        <BrandIcon name="products" size={18} tone={view==="products"?"gold":"neutral"} />
        <span>เมนูสินค้า</span>
      </button>
      <button type="button" className="v3-ops-dock__btn" data-active={view==="product-sales"} onClick={()=>setView("product-sales")}>
        <BrandIcon name="lightning" size={18} tone={view==="product-sales"?"gold":"neutral"} />
        <span>ขายทั่วไป</span>
      </button>
      <button type="button" className="v3-ops-dock__btn" data-active={view==="members"} onClick={()=>setView("members")}>
        <BrandIcon name="members" size={18} tone={view==="members"?"gold":"neutral"} />
        <span>สมาชิก</span>
      </button>
      <button type="button" className="v3-ops-dock__btn" data-active={view==="pending"} onClick={()=>setView("pending")}>
        <span className="v3-ops-dock__icon-wrap">
          <BrandIcon name="redeem" size={18} tone={view==="pending"?"gold":"neutral"} />
          {pendingCount>0 && <span className="v3-ops-dock__badge">{pendingCount}</span>}
        </span>
        <span>แลกรางวัล</span>
      </button>
    </nav>
  )}
  </div>;
}
function Field({id,label,value,set,type="text"}:{id:string;label:string;value:string;set:(v:string)=>void;type?:"text"|"password"}){return <div className="field"><Label htmlFor={id}>{label}</Label><Input id={id} type={type} className="input !min-h-12" value={value} onChange={e=>set(e.target.value)} maxLength={type==="password"?12:120} autoComplete="off" required={type==="text"}/></div>}

function ActivityEntries({events}:{events:OwnerAuditEntry[]}){
  return <ol className="owner-audit-list">{events.map(event=><li key={`${event.event_type}-${event.id}`} data-event={event.event_type}>
    <span className="owner-audit-list__mark" aria-hidden="true"><BrandIcon name={event.status==="corrected"?"security":event.event_type==="redemption"?"crown":"success"} size={18} tone={event.status==="corrected"?"gold":"emerald"} /></span>
    <div className="owner-audit-list__copy"><div className="owner-audit-list__title"><strong>{event.member_label || event.member_code}</strong><span>{({sale:"ซื้อสินค้า",cannabis:"ซื้อกัญชา",redemption:"แลกรางวัล",points:"เพิ่มแต้ม",correction:"แก้ไขรายการ"} as const)[event.event_type]}</span></div><p>{event.description}</p><small>{event.member_code} · {new Date(event.created_at).toLocaleString("th-TH")} · {({completed:"สำเร็จ",redeemed:"แลกแล้ว",pending:"รอยืนยัน",confirmed:"ยืนยันแล้ว",rejected:"ปฏิเสธแล้ว",corrected:"แก้ไขแล้ว"} as const)[event.status]}</small></div>
    <strong className="owner-audit-list__points">{event.points_delta>0?"+":""}{event.points_delta} <span>แต้ม</span></strong>
  </li>)}</ol>;
}
