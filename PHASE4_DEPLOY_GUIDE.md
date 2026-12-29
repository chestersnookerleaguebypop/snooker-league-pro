# 🚀 คู่มือขึ้นเทสจริงแบบคู่ขนานกับ Chester League (**เฟส 4 • `v1.4.0`**)

> **ปลอดภัย 100%:** ไม่ยุ่งเกี่ยวกับฐานข้อมูลเดิมของ Chester League และยังไม่ย้าย LINE Bot (น้องหงษ์เดิมยังทำงานที่เว็บ Chester เดิมตามปกติ)

---

## ขั้นตอนที่ 1: สร้าง Supabase Project ใหม่ (ฟรี 0 บาท • 2 นาที)
1. เข้า https://supabase.com → กด **New Project** ตั้งชื่อเช่น `snooker-league-pro` (เลือก Region: `Singapore`)
2. ไปที่เมนู **SQL Editor → New Query**
3. ก๊อปโค้ดทั้งหมดจากไฟล์ `supabase/schema.sql` มาวางแล้วกด **Run** (จะได้ตาราง `leagues`, `league_buckets`, `superadmin_security_logs`, `superadmin_blocked_ips` และ Storage `league-assets` ครบในครั้งเดียว)
4. ไปที่ **Project Settings → API** ก๊อปค่า 2 ตัวนี้มา:
   - `Project URL`
   - `anon public key`

---

## ขั้นตอนที่ 2: ใส่คีย์ใน `.env` ของ `E:\snooker-league-pro`
แก้ไขไฟล์ `E:\snooker-league-pro\.env`:
```env
VITE_APP_MODE=multi
VITE_DEFAULT_LEAGUE_SLUG=chester
VITE_DEMO_MODE=true
VITE_DATA_ADAPTER=supabase
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

---

## ขั้นตอนที่ 3: คัดลอกข้อมูล Chester Season 4 มาลง `/chester` (Read-Only 100%)
รันคำสั่งในโฟลเดอร์ `E:\snooker-league-pro`:
```powershell
# 1) ทดสอบอ่านดูก่อน (ยังไม่เขียนอะไรลงฐานข้อมูล)
node scripts/clone_chester_to_pro.mjs --dry-run

# 2) คัดลอกข้อมูลจริงของ Chester Season 4 ขึ้น Supabase ใหม่ (/chester)
node scripts/clone_chester_to_pro.mjs
```
- สคริปต์มีระบบนิรภัย **หยุดทันที** หากเผลอใส่ URL ชนกับ Supabase เดิมของ Chester
- หลังรันเสร็จจะได้ลีค **`/chester`** (`Snooker Chester League • Season 4`) พร้อมนักกีฬาและผลแข่งจริงครบทุกนัด!

---

## ขั้นตอนที่ 4: Deploy ขึ้น Vercel ใหม่ (`https://`)
1. สร้าง GitHub Repository ใหม่ชื่อ `snooker-league-pro` แล้ว Push โฟลเดอร์ `E:\snooker-league-pro` ขึ้นไป
2. เข้า Vercel Dashboard → **Add New Project** → เลือก Repo `snooker-league-pro`
3. ใส่ Environment Variables เหมือนใน `.env` (ตั้ง `VITE_DEMO_MODE=false` หากต้องการซ่อนแถบ Demo)
4. กด **Deploy** — เปิดใช้งานจริงได้ที่ `https://<ชื่อเว็บใหม่>.vercel.app/chester`
   - **หมายเหตุ:** บน `https://` จริง ปุ่ม **🖼️ คัดลอกรูป** (Copy Image วางใน LINE) จะทำงานได้สมบูรณ์ 100% ทั้งบนคอมและมือถือครับ!
