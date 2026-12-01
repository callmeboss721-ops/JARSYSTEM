# 🐆 JAGUAR SPK — คู่มือย้ายขึ้น Vercel แบบ Standalone (ไม่ต้องพึ่ง Replit)

เว็บแอป **JAGUAR SPK (`artifacts/jaguar-house`)** รองรับการทำงานแบบ **Standalone 100% บน Vercel** แล้ว โดยมี Next.js Route Handlers (`/api/loyalty/*` และ `/api/healthz`) ทำงานแบบ same-origin ในโดเมน `https://jarsystem.vercel.app` โดยตรง

---

## 1. ตั้งค่า Environment Variables บน Vercel

ไปที่ **Vercel Dashboard → โปรเจกต์ `jarsystem` → Settings → Environment Variables** แล้วเพิ่มค่าต่อไปนี้ (ดูตัวอย่างใน [`.env.example`](../.env.example)):

| ตัวแปร | จำเป็น | ตัวอย่าง / คำอธิบาย |
|---|---|---|
| `DATABASE_URL` | ✅ จำเป็น | Connection String ของ Postgres (Supabase Pooler หรือ Neon) |
| `SESSION_SECRET` | ✅ จำเป็น | คีย์สุ่มความยาวอย่างน้อย 32 ตัวอักษร ใช้เซ็นชื่อ Cookie & QR |
| `STAFF_PIN` | ✅ จำเป็น | รหัส PIN พนักงานเริ่มต้น (ตัวเลข 4–12 หลัก ห้ามใช้ค่าซ้ำหรือ `2024`) |
| `OWNER_PIN` | ✅ จำเป็น | รหัส PIN เจ้าของร้านเริ่มต้น (ตัวเลข 6–12 หลัก ห้ามใช้ค่าซ้ำหรือ `8899`) |
| `NEXT_PUBLIC_SITE_URL` | แนะนำ | `https://jarsystem.vercel.app` |
| `SUPABASE_URL` | ถ้าแนบสลิป/รูป | `https://<project-ref>.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | ถ้าแนบสลิป/รูป | Service Role Key สำหรับสร้าง Signed URL |
| `SUPABASE_STORAGE_BUCKET` | ตัวเลือก | ชื่อ Private Bucket (ค่าเริ่มต้น `jaguar-private`) |

> **วิธีสุ่ม `SESSION_SECRET`:**
> ```bash
> node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
> ```

---

## 2. สร้างตารางฐานข้อมูล (Migrate DB ด้วย Drizzle)

เมื่อได้ `DATABASE_URL` จาก Supabase หรือ Neon แล้ว ให้รันคำสั่งสร้างตารางครั้งเดียวจากเครื่อง:

```bash
DATABASE_URL="postgresql://..." pnpm --filter @workspace/db run push
```

ตารางทั้งหมด (`jaguar_members`, `jaguar_point_balances`, `jaguar_sales`, `jaguar_point_transactions`, `jaguar_rewards`, `jaguar_redemptions`, `jaguar_products`, `jaguar_product_sales`, `jaguar_banking_*`, `jaguar_settings`, `jaguar_security_limits`) จะถูกสร้างพร้อม Check Constraints และ Unique Indexes โดยอัตโนมัติ

---

## 3. นำเข้าข้อมูลเดิมจาก Replit (CSV Migration)

1. Export ตารางสมาชิกและของรางวัลจาก Replit ออกมาเป็นไฟล์ `members.csv` และ `rewards.csv` วางรวมไว้ในโฟลเดอร์ (เช่น `./replit-export/`)
2. รันสคริปต์นำเข้า (คงค่า `member_code`, `balance`, `lifetime_earned` และเศษสะสมเดิมไว้ครบถ้วน):

```bash
DATABASE_URL="postgresql://..." pnpm --filter @workspace/scripts exec tsx src/import-replit-csv.ts ./replit-export
```

---

## 4. ตรวจสอบหลัง Deploy

1. เปิด `https://jarsystem.vercel.app/api/healthz` — ต้องได้:
   ```json
   {
     "status": "ok",
     "standalone": true,
     "databaseConfigured": true,
     "sessionSecretConfigured": true
   }
   ```
2. ทดสอบสมัครสมาชิก / เข้าสู่ระบบที่หน้า `/` และ `/card`
3. ทดสอบเข้าสู่ระบบพนักงานที่ `/staff` และเจ้าของร้านที่ `/owner` ด้วย PIN ที่ตั้งไว้
