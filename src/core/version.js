export const APP_NAME = 'Snooker League Pro'
export const APP_VERSION = '1.6.1'
export const APP_RELEASE_DATE = '2026-12-30'

export const VERSION_HISTORY = [
  {
    version: '1.6.1',
    date: '2026-12-30',
    title: 'Interactive Handicap Rules Popup Button (Player Profile & Admin Analyzer)',
    changes: [
      'เพิ่มปุ่ม "📖 กติกาปรับแต้มต่อ" ในการ์ดประเมินแต้มต่อหน้าประวัตินักกีฬา และปุ่ม "📖 อ่านกติกาเต็ม" ในหน้า Admin วิเคราะห์แต้มต่อ แสดงตารางเกณฑ์การปรับตามกติกาของลีคนั้นๆ พร้อมสูตรคำนวณและตัวอย่างเข้าใจง่าย'
    ]
  },
  {
    version: '1.6.0',
    date: '2026-12-29',
    title: 'Real-Time Handicap Analyzer Module (Pro+ / Add-on) with LINE Image/Text Share',
    changes: [
      'เพิ่มโมดูล "📊 วิเคราะห์ & ปรับแต้มต่ออัตโนมัติ (Real-Time Handicap Analyzer)" เริ่มต้นที่แพ็กเกจ Pro ขึ้นไป (และซื้อแยกเป็น Add-on ได้ใน Super Admin)',
      'ดูการคาดการณ์ปรับแต้มต่อแบบ Real-Time ได้ทันทีแม้ลีคยังไม่จบ พร้อมสวิตช์สลับดู "คาดการณ์สดทุกคน" vs "เฉพาะคนที่ครบเกณฑ์ 80%" และตั้งค่าเกณฑ์ % / ขั้นแต้มต่อ (±2/±4, ±1/±2, ±3/±6, ±7/±14) ได้รายลีค',
      'รองรับแชร์ผลวิเคราะห์แต้มต่อลง LINE ได้ทั้งแบบ ข้อความ (คัดลอก / ส่ง LINE) และ รูปโปสเตอร์ติดโลโก้ร้าน (คัดลอก/แชร์รูป / PNG) + Export CSV + ปุ่มกดปรับใช้ลงระบบใน 1 คลิก',
      'เพิ่มการ์ด "🔮 ประเมินแต้มต่อลีคหน้า (Real-Time)" ในหน้าประวัตินักกีฬา และสวิตช์ "ใช้แต้มต่อใหม่ที่วิเคราะห์กับซีซั่นใหม่อัตโนมัติ" ในหน้า Season Rollover Wizard'
    ]
  },
  {
    version: '1.5.14',
    date: '2026-12-29',
    title: 'Fix Cloud Sync 409 Conflict on New Leagues, Season Subtitle & 0-Match Hall of Fame',
    changes: [
      'แก้บั๊กสำคัญ POST 409 Conflict ตอนสร้างลีคใหม่และบันทึกข้อมูลขึ้น Supabase Cloud: ซิงค์แถวลีคใหม่และ bucket ขึ้น Cloud ทันทีตอนสร้างลีค พร้อมระบุ onConflict และระบบ auto-heal FK อัตโนมัติ ทำให้รีเฟรช /super-admin หรือเปิดจากเครื่องอื่นเห็นข้อมูลครบ 100%',
      'แก้ชื่อซีซั่นบนหัวเว็บและหัวตารางไม่ให้ซ้อนกันเป็น "Season 2 • Season 1" โดยอัปเดต subtitle ตามซีซั่นที่เปิดใหม่อัตโนมัติ',
      'แก้หน้าหอเกียรติยศ (/hof) ไม่ให้แสดงชื่อแชมป์ (0 แต้ม • 0 แมตช์) ในซีซั่นที่ยังไม่เริ่มแข่ง โดยขึ้นเป็น "ยังไม่มีผลแข่ง" แทน'
    ]
  },
  {
    version: '1.5.13',
    date: '2026-12-29',
    title: 'Fix Live Draw Page Crash (Missing leagueData Reference)',
    changes: [
      'แก้บั๊กหน้าจับฉลากสด (Live Draw) ที่เปิดไม่ได้เนื่องจากตัวแปร leagueData ตกหล่นตอนเชื่อมต่อ Multi-Season'
    ]
  },
  {
    version: '1.5.12',
    date: '2026-12-29',
    title: 'Share Appointments Queue to LINE as Image Poster or Text',
    changes: [
      'อัปเกรดปุ่มแชร์ในหน้านัดหมายเข้าโต๊ะเป็น "🖼️ แชร์ไป LINE (รูป / ข้อความ)" เลือกได้ทั้ง คัดลอกข้อความ, ส่งข้อความไป LINE, คัดลอก/แชร์รูปโปสเตอร์โพยนัดเข้าโต๊ะติดโลโก้ร้าน และดาวน์โหลด PNG',
      'ปรับ Dropdown เลือกชื่อนักกีฬาในหน้านัดหมายให้แสดงเฉพาะนักกีฬาในซีซั่นปัจจุบัน'
    ]
  },
  {
    version: '1.5.11',
    date: '2026-12-29',
    title: 'Admin-Only Share/Send Controls on Daily Summary Page',
    changes: [
      'จำกัดปุ่มส่ง/แชร์สรุปผลการแข่งขัน (รูปโปสเตอร์, คัดลอกข้อความ, ส่งไป LINE) บนหน้าสรุปผลให้แสดงเฉพาะ Admin ที่ล็อกอินแล้วเท่านั้น (ผู้ชมทั่วไปดูผลแข่งได้อย่างเดียว)'
    ]
  },
  {
    version: '1.5.10',
    date: '2026-12-29',
    title: 'Share Daily/All Match Summary as Image Poster or Text to LINE',
    changes: [
      'เพิ่มปุ่ม "📸 แชร์รูป / ข้อความ" ในหน้าสรุปผลการแข่งขัน (รองรับทั้งโหมดรายวันและผลทั้งหมด) สร้างโปสเตอร์ติดโลโก้ร้านพร้อมไฮไลต์ผู้ชนะสีเขียว เลือกได้ทั้ง คัดลอกข้อความ, ส่งข้อความไป LINE, คัดลอก/แชร์รูป และดาวน์โหลด PNG'
    ]
  },
  {
    version: '1.5.9',
    date: '2026-12-29',
    title: 'Move Head-to-Head (H2H) Section Directly Below Remaining Opponents',
    changes: [
      'ย้ายกล่องเปรียบเทียบสถิติ Head-to-Head (H2H) + AI วิเคราะห์โอกาสชนะ ขึ้นมาวางต่อจากรายชื่อคู่แข่งที่เหลือโดยตรง เพื่อให้กดคลิกชื่อคู่แข่งที่เหลือแล้วเห็นผลเทียบ H2H ทันทีไม่ต้องเลื่อนลงล่าง'
    ]
  },
  {
    version: '1.5.8',
    date: '2026-12-29',
    title: 'Share Remaining Opponents to LINE (Image Poster or Text)',
    changes: [
      'เพิ่มปุ่ม "📤 แชร์ลง LINE (รูป / ข้อความ)" ในหน้าสถิตินักกีฬา ตรงหัวข้อรายชื่อคู่แข่งที่เหลือ เลือกได้ทั้ง คัดลอกข้อความ, ส่งข้อความเข้า LINE ทันที, คัดลอก/แชร์รูปโปสเตอร์ติดโลโก้ร้าน, และดาวน์โหลด PNG'
    ]
  },
  {
    version: '1.5.7',
    date: '2026-12-29',
    title: 'Show Played, Remaining & Completion % on Leaderboard (All 3 Layouts)',
    changes: [
      'เพิ่มคอลัมน์ "% แข่ง" (แถบสีเขียว >=90%, ฟ้า 60–89%, เทา <60%) คู่กับช่อง "แข่ง" และ "เหลือ" บนหน้าตารางคะแนนครบทั้ง 3 รูปแบบ (Classic, Broadcast, Minimal)'
    ]
  },
  {
    version: '1.5.6',
    date: '2026-12-29',
    title: 'Full-League Remaining Opponents & Cross-Group Schedule Fixtures',
    changes: [
      'ปรับระบบคำนวณคู่แข่งที่เหลือ (Remaining Matches & % ความคืบหน้า) ให้แสดงคู่แข่งที่ยังไม่ได้แข่งครบทุกคนในลีค (ทุกสาย ไม่จำกัดเฉพาะสายเดียวกัน) พร้อมป้ายสายและแต้มต่อ',
      'อัปเกรดหน้าตารางแข่งขัน (Schedule) ให้แสดงคู่แข่งครบทุกคู่แบบพบกันหมดทั้งลีค (รวมคู่ข้ามสาย เช่น สาย A vs B) และกรองดูรายคนได้ครบทุกคนที่เหลือ'
    ]
  },
  {
    version: '1.5.5',
    date: '2026-12-29',
    title: 'Always Display Section 3 (Alumni / Comeback Players) in Rollover Wizard',
    changes: [
      'แสดงหัวข้อ 3 (🌟 ดึงนักกีฬาเก่าจากซีซั่นก่อนๆ) ตลอดเวลาในหน้าเปิดซีซั่นใหม่ พร้อมข้อความอธิบายกรณีลีคเพิ่งมีซีซั่นเดียว (และแสดงรายชื่อศิษย์เก่าให้ติ๊กเลือกทันทีเมื่อมีหลายซีซั่น เช่น /chester)'
    ]
  },
  {
    version: '1.5.4',
    date: '2026-12-29',
    title: 'Fix Scrollbar in Season Rollover Wizard Modal',
    changes: [
      'แก้บั๊ก Modal หน้าเปิดซีซั่นใหม่ (Rollover Wizard) ที่ไม่มีแถบเลื่อน (Scrollbar) โดยย้าย Form ไปไว้ใน Modal.Body และกำหนด overflowY: auto ให้เลื่อนลงดูหัวข้อ 3 (ดึงนักกีฬาเก่า) และปุ่มยืนยันได้ลื่นไหลทั้งบนคอมและมือถือ'
    ]
  },
  {
    version: '1.5.3',
    date: '2026-12-29',
    title: 'Alumni / Comeback Players Picker in Rollover Wizard & Admin Players Tab',
    changes: [
      'เพิ่มหัวข้อ "🌟 3. ดึงนักกีฬาเก่าจากซีซั่นก่อนๆ กลับมาลงแข่ง" ในหน้าเปิดซีซั่นใหม่ (Season Rollover Wizard) แสดงรายชื่อศิษย์เก่าที่ไม่ได้ลงซีซั่นล่าสุด พร้อมค้นหา ติ๊กดึงกลับ และเลือกยกยอดเงินประกันได้',
      'เพิ่มปุ่ม "🌟 ดึงนักกีฬาเก่า" ในหน้า Admin จัดการนักกีฬา เพื่อดึงศิษย์เก่าจากซีซั่นก่อนเข้าซีซั่นปัจจุบันได้ตลอดเวลา โดยประวัติและรูปโปรไฟล์ยังเชื่อมเป็นคนเดิม 100%'
    ]
  },
  {
    version: '1.5.2',
    date: '2026-12-29',
    title: 'Direct Carry-Over Deposit Toggle in Manual Registration Form',
    changes: [
      'เพิ่มช่องติ๊ก "🔄 ยกยอดเงินประกันจากซีซั่นก่อน (จ่ายเฉพาะค่าสมัคร)" พร้อมป้ายคำนวณยอดโอนจริงอัตโนมัติในฟอร์มเพิ่มใบสมัครหน้า 📝 รับสมัคร โดยตรง (นอกเหนือจากการสร้างอัตโนมัติผ่าน Season Rollover Wizard)'
    ]
  },
  {
    version: '1.5.1',
    date: '2026-12-29',
    title: 'Configurable Scoring Modes (Chester 5-Point System) & Exact 28-Player Season 4 Sync',
    changes: [
      'เพิ่มระบบเลือกสูตรคิดคะแนนต่อซีซั่น (Scoring Formula) ในหน้าตั้งค่าซีซั่น: มาตรฐาน (ชนะ 3 แต้ม), แบบ Chester 5 แต้ม (3-0=5:0, 3-1=4:1, 3-2=3:2 พร้อมจัดอันดับตามแต้มเฉลี่ยและผลต่างเฟรม), และนับตามจำนวนเฟรมที่ได้',
      'อัปเกรดสคริปต์ดึงข้อมูล Chester ให้ดึงรายชื่อผู้สมัครที่อนุมัติแล้ว (REG_DATA) ครบ 28 คนตรงตามเว็บเดิม 100% พร้อมแต้มต่อแมตช์จริง (player1_points/player2_points) และผลแข่งล่าสุด 106 แมตช์ + คอยน์อัปเดตล่าสุด'
    ]
  },
  {
    version: '1.5.0',
    date: '2026-12-29',
    title: 'Multi-Season Architecture, Season Rollover Wizard (Coin Policy & Deposit Carry-Over) & Full Chester Historical Clone',
    changes: [
      'แยกข้อมูลนักกีฬา, ผลการแข่งขัน, การรับสมัคร, และอัลบั้มรูปตามรายซีซั่นชัดเจนผ่าน Season Roster — ไม่มีปัญหานักกีฬาซีซั่นเก่าปนกับซีซั่นปัจจุบัน 100%',
      'เพิ่ม Dropdown สลับดูซีซั่นย้อนหลัง (🏆 Season X ▾) บนแถบหัวเว็บ ดูตารางคะแนน, ตารางแข่ง, สรุปรายวัน, สถิติ และทำเนียบแชมป์ทุกซีซั่น (Hall of Fame) ย้อนหลังได้ครบ',
      'เพิ่ม Season Rollover Wizard ในหน้า Admin จัดการซีซั่น: เลือกนโยบายคอยน์เมื่อขึ้นซีซั่นใหม่ได้ (รีเซ็ตเริ่มใหม่ vs ยกยอดสะสมต่อ), ติ๊กเลือกนักกีฬาที่เล่นต่อ/ไม่เล่นต่อเป็นรายคน, และติ๊ก "🔄 ยกยอดเงินประกันมาต่อ" เพื่อให้คนที่เล่นต่อจ่ายเฉพาะค่าสมัครอย่างเดียว',
      'เพิ่มป้าย "🔄 ยกยอดเงินประกัน" และปุ่ม "💸 คืนเงินประกัน" ในหน้าผู้สมัคร พร้อมแยกยอดเงินประกันใหม่ vs เงินประกันยกยอดในหน้าการเงิน',
      'อัปเกรดสคริปต์ดึงข้อมูล Chester League (Read-Only 100%) ให้โคลนครบทั้ง 4 ซีซั่นย้อนหลัง (Season 4, Season 3, Season 1, ลีคเก่า รวม 931 แมตช์) ขึ้น Cloud /chester เรียบร้อย'
    ]
  },
  {
    version: '1.4.6',
    date: '2026-12-29',
    title: 'Auto-Hydrate Cloud Leagues in Showcase & Super Admin',
    changes: [
      'เพิ่มการซิงค์รายชื่อลีคจาก Supabase Cloud อัตโนมัติในหน้า ShowcaseHub และ SuperAdminPage เมื่อเปิดโหมด VITE_DATA_ADAPTER=supabase'
    ]
  },
  {
    version: '1.4.5',
    date: '2026-12-29',
    title: 'Mobile-First Dropdown Navigation Menu (2-Column Grid for 375px Screens)',
    changes: [
      'ปรับเมนูนำทางบนมือถือ (<768px) เป็นปุ่ม Dropdown แสดงชื่อหน้าปัจจุบัน (เช่น 🏆 ตารางคะแนน ▾ เมนูทั้งหมด) กดแล้วกางตาราง 2 คอลัมน์เห็นครบทุกหน้าในจอเดียว ไม่มีเมนูตกขอบขวา',
      'คงแถบตัวกรองสาย/สถานะเป็นปุ่มกดเลื่อนไว และตัวกรองรายบุคคลเป็น Dropdown เหมือนเดิม'
    ]
  },
  {
    version: '1.4.4',
    date: '2026-12-29',
    title: 'Added All-English Demo League (/demo-en — London 147 International)',
    changes: [
      'เพิ่มลีคตัวอย่างภาษาอังกฤษล้วน "London 147 International (/demo-en)" นักกีฬาชื่อภาษาอังกฤษครบ 16 คน (สาย A–B), 32 แมตช์, รูปโปรไฟล์ตัวอย่าง 10 คน, ธีม Championship Red หน้าตา Pro Broadcast'
    ]
  },
  {
    version: '1.4.3',
    date: '2026-12-29',
    title: 'Auto-Compress Player Avatars (160px ~6KB) + 10 Sample Portraits in /demo-32',
    changes: [
      'เพิ่มระบบย่อขนาดและบีบอัดรูปโปรไฟล์นักกีฬาอัตโนมัติ (160x160 JPEG ~5–8 KB/คน) + lazy loading เพื่อไม่ให้กินที่และโหลดไวมากแม้มีนักกีฬา 32–64 คน',
      'ใส่รูปโปรไฟล์ตัวอย่างให้นักกีฬา 10 คนแรกในลีค 32 คน (/demo-32) เพื่อให้เห็นภาพจริงทั้งหน้าตารางคะแนน, หน้าประวัติ และการ์ดนักกีฬา PNG'
    ]
  },
  {
    version: '1.4.2',
    date: '2026-12-29',
    title: 'Player Profile Photos (Pro+) & Modular Add-on Pricing Calculator in Super Admin',
    changes: [
      'เพิ่มระบบอัปโหลดรูปโปรไฟล์นักกีฬา (Player Photos — เริ่มต้นแพ็กเกจ Pro ขึ้นไป หรือซื้อ Add-on) แสดงบนตารางคะแนน, หน้าประวัติ, หน้า Admin และบนการ์ดนักกีฬา PNG',
      'เพิ่มระบบคำนวณราคา Add-on รายโมดูลในหน้า Super Admin (เช่น ลูกค้าซื้อ Standard + ซื้อแยกเฉพาะ AI LINE Bot +฿300/ด. ระบบคำนวณยอดรวมให้อัตโนมัติพร้อมปุ่ม [ใช้ราคานี้])'
    ]
  },
  {
    version: '1.4.1',
    date: '2026-12-29',
    title: 'Added Freemium "Free" Package (Max 10 Players, 1 Group & Branded Poster Watermark)',
    changes: [
      'เพิ่มแพ็กเกจ 🆓 Free (ผู้เล่นสูงสุด 10 คน, 1 สาย สาย A เท่านั้น, ปิดโลโก้/ธีม/การเงิน/Backup/Coin/Import Excel)',
      'เพิ่มลายน้ำ "🎱 Powered by Snooker League Pro" ด้านล่างรูปโปสเตอร์ตารางคะแนนและโปสเตอร์โปรแกรมแข่งสำหรับแพ็กเกจ Free (หายอัตโนมัติเมื่ออัปเกรดเป็น Standard ขึ้นไป)',
      'เพิ่มตัวเลือกสลับแพ็กเกจ Free ↔ Standard ↔ Pro ↔ Advance แบบ Real-time ใน Demo Switcher, Super Admin และหน้า Showcase'
    ]
  },
  {
    version: '1.4.0',
    date: '2026-12-29',
    title: 'Phase 4 Cloud Prep — Multi-Tenant Supabase Schema, Cloud Data Adapter & Read-Only Chester Clone Script',
    changes: [
      'สร้างไฟล์ supabase/schema.sql สำหรับฐานข้อมูล Multi-League ใหม่แยกขาดจาก Chester 100% (leagues, league_buckets, superadmin_security_logs, league-assets storage)',
      'อัปเกรด dataAdapter.js & leagueContext.jsx รองรับสลับโหมด Local Demo ↔ Supabase Cloud ผ่าน .env ได้ทันที',
      'สร้างสคริปต์ scripts/clone_chester_to_pro.mjs (Read-Only 100% พร้อมโหมด --dry-run และตัวกันเขียนทับ DB เดิม) สำหรับดูดข้อมูลจริงของ Chester Season 4 มาเทสคู่ขนานใน /chester',
      'จัดทำคู่มือ PHASE4_DEPLOY_GUIDE.md ขั้นตอนสร้าง Supabase ใหม่และ Deploy ขึ้น Vercel (https://)'
    ]
  },
  {
    version: '1.3.14',
    date: '2026-12-29',
    title: 'Player Title Field, Full Edit Player Modal & Registration Transfer Slip Upload/Viewer',
    changes: [
      'เพิ่มช่องใส่ฉายา (Title) ตอนเพิ่มนักกีฬา + ปุ่ม "✏️ แก้ไขข้อมูลนักกีฬา" (แก้ชื่อ, รหัสย่อ, สาย, แต้มต่อ, High Break, และฉายาพร้อมปุ่มเลือกเร็ว)',
      'เพิ่มปุ่ม "📎 แนบรูปสลิปโอนเงิน" ตอนรับสมัคร + ปุ่ม "🧾 แนบสลิป / เปลี่ยนสลิป" และ "👁️ ดูสลิป" ขยายเต็มจอบนทุกรายการสมัคร พร้อมเก็บรูปสลิปลง Backup ZIP อัตโนมัติ'
    ]
  },
  {
    version: '1.3.13',
    date: '2026-12-29',
    title: 'Special Match Poster Share/Copy & Schedule Player Filter with Remaining Count',
    changes: [
      'เพิ่มปุ่ม "📸 แชร์รูป" ในหน้าแมตช์พิเศษ สร้างโปสเตอร์ติดโลโก้พร้อมปุ่มคัดลอกข้อความ, คัดลอกรูป, ส่งลง LINE และดาวน์โหลด PNG',
      'เพิ่ม Dropdown "👤 เลือกดูรายคน" คู่กับช่องค้นหาในหน้าตารางจับคู่แข่งขัน พร้อมแถบสรุปทันทีว่านักกีฬาคนนั้นแข่งไปแล้วกี่นัดและเหลือยังไม่แข่งกี่นัด'
    ]
  },
  {
    version: '1.3.12',
    date: '2026-12-29',
    title: 'Fix Admin Navigation Tabs Wrapping (No Off-Screen Coin Tab)',
    changes: [
      'ปรับแถบปุ่มเมนูในหน้าศูนย์จัดการ Admin เป็น flex-wrap ให้ปุ่ม "คอยน์ & แมตช์พิเศษ" และทุกปุ่มแสดงครบในหน้าจอ ไม่หลุดขอบขวาทั้งบนคอมและมือถือ'
    ]
  },
  {
    version: '1.3.11',
    date: '2026-12-29',
    title: 'Show Player Handicap, Played/Remaining Matches, Completion % & Unplayed Opponents List',
    changes: [
      'หน้าตารางคะแนนแสดงป้าย 🎯 แต้มต่อ, จำนวนแมตช์ที่แข่งแล้ว และจำนวนแมตช์ที่ยังไม่แข่ง (ครบทั้ง 3 Layout)',
      'หน้านักกีฬา & สถิติแสดงแถบความคืบหน้า (% แข่งไปแล้ว), จำนวนแมตช์ที่แข่ง/เหลือ, แต้มต่อ และรายชื่อคู่แข่งที่เหลือที่ยังไม่ได้แข่ง (คลิกเทียบ H2H ได้ทันที)'
    ]
  },
  {
    version: '1.3.10',
    date: '2026-12-29',
    title: 'Ranks 1-5 Colors, Winner Highlight, Schedule Search, Copy Text/Image Choice & Mobile Admin Coin Fix',
    changes: [
      'เพิ่มทางเลือก Copy ทั้ง "📝 คัดลอกข้อความ" และ "🖼️ คัดลอกรูป" (รองรับ Clipboard บน HTTPS/localhost, Mobile Native Share Sheet และ Fallback ดาวน์โหลด PNG บน HTTP LAN)',
      'หน้าสรุปผลรายวันไฮไลต์ชื่อและสกอร์ผู้ชนะเป็นสีเขียวมรกต + ไอคอน 🏆 ชัดเจน',
      'หน้าตารางคะแนนใส่สีแยกอันดับ 1–5 ชัดเจนครบทั้ง 3 Layout (🥇 ทอง, 🥈 เงิน, 🥉 ทองแดง, 💎 ฟ้า, 🌟 เขียว)',
      'เพิ่มช่องค้นหาชื่อนักกีฬาในหน้าตารางจับคู่แข่งขัน (Schedule)',
      'แก้เลย์เอาต์ปุ่ม "± คอยน์" ในหน้า Admin นักกีฬาให้จัดเป็น 2 แถวสวยงามบนมือถือ ไม่หลุดขอบจอ 100%'
    ]
  },
  {
    version: '1.3.9',
    date: '2026-12-29',
    title: 'Poster W-L & Copy Image, Daily/All Summary + LINE Share, Card Copy/LINE, Admin-Only Draw & All-Matches Album',
    changes: [
      'โปสเตอร์ตารางคะแนนแสดงสถิติชนะ-แพ้ (W-L) ทุกบรรทัด พร้อมปุ่ม "📋 คัดลอกรูป" (Copy Image)',
      'หน้าสรุปผลรายวันสลับดูได้ทั้ง "📅 รายวัน" และ "📋 ผลทั้งหมด", แสดงวันที่แข่งบนทุกรายการ, พร้อมปุ่ม "📋 คัดลอกลงกลุ่ม LINE" และ "💬 แชร์ไป LINE"',
      'การ์ดโปรไฟล์นักกีฬาเพิ่มปุ่ม "📋 คัดลอกรูป" และ "💬 ส่งลง LINE"',
      'จำกัดหน้าสุ่มจับฉลากสดให้เข้าใช้งานได้เฉพาะ Admin เท่านั้น (ซ่อนเมนูและล็อกหน้าเมื่อไม่ใช่ Admin)',
      'หน้าอัลบั้มผลแข่งเพิ่มโฟลเดอร์หลัก "📸 รวมผลการแข่งขันทั้งหมด" คล้าย Chester League คู่กับโฟลเดอร์รายนักกีฬา'
    ]
  },
  {
    version: '1.3.8',
    date: '2026-12-29',
    title: 'Enhanced Share Poster (Top 10 / All Players 2-Column / Coin Ranking)',
    changes: [
      'อัปเกรดหน้าต่างแชร์รูปโปสเตอร์ตารางคะแนนให้เลือกได้ 3 แบบ: 🏆 Top 10, 📋 ทั้งหมด (จัด 2 คอลัมน์อัตโนมัติเมื่อมีเกิน 12 คน) และ 🪙 อันดับคอยน์ พร้อมสวิตช์แสดง/ซ่อนคอยน์ในรูป'
    ]
  },
  {
    version: '1.3.7',
    date: '2026-12-29',
    title: 'Added Full 32-Player Demo League (/demo-32) with 72 Matches',
    changes: [
      'เพิ่มลีคตัวอย่างขนาดใหญ่ "Bangkok 32 Championship (/demo-32)" นักกีฬาครบ 32 คน (4 สาย A–D สายละ 8 คน), ผลการแข่งขัน 72 แมตช์, คิวนัดหมาย, คอยน์เชียร์ และบัญชีการเงิน ฿32,000 เพื่อทดสอบประสิทธิภาพและการแสดงผลข้อมูลจำนวนมาก'
    ]
  },
  {
    version: '1.3.6',
    date: '2026-12-29',
    title: 'Share & Copy Appointments Queue to LINE',
    changes: [
      'เพิ่มปุ่ม "📋 คัดลอกลงกลุ่ม LINE" (รองรับทั้ง HTTPS และ HTTP LAN บนมือถือ) และ "💬 แชร์ไป LINE" ในหน้านัดหมายเข้าโต๊ะ พร้อมสรุปรายชื่อ เวลา จำนวนแมตช์ และสถานะหน้างาน'
    ]
  },
  {
    version: '1.3.5',
    date: '2026-12-29',
    title: 'Unified "นักกีฬา & สถิติ" Tab (Merged Player List & Stats)',
    changes: [
      'ยุบรวมแท็บ รายชื่อนักกีฬา และ สถิติ/H2H เหลือแท็บเดียว "👥 นักกีฬา & สถิติ" ลดความซ้ำซ้อนบนมือถือ',
      'รวมปุ่มสลับมุมมอง ตาราง/การ์ด, ตัวกรองสาย (รวมรอจับสาย), ช่องค้นหา และป้าย 🎯 แต้มต่อประจำตัวไว้ครบในหน้าเดียว'
    ]
  },
  {
    version: '1.3.4',
    date: '2026-12-29',
    title: 'Player List Table/Card View Switcher & Player Name in Card PNG Filename',
    changes: [
      'เพิ่มปุ่มสลับมุมมอง "📋 ตาราง / 🃏 การ์ด" ในหน้า รายชื่อนักกีฬา (ค่าเริ่มต้นแบบตารางกระชับ สแกนง่ายบนมือถือ)',
      'ตั้งชื่อไฟล์ตอนดาวน์โหลดการ์ดโปรไฟล์นักกีฬาให้ขึ้นต้นด้วยชื่อนักกีฬาจริง เช่น ต้น_สุขุมวิท_demo-pro_card.png'
    ]
  },
  {
    version: '1.3.3',
    date: '2026-12-29',
    title: 'Simplify Match Recording Form (Remove Match Handicap Field)',
    changes: [
      'นำช่องกรอกแต้มต่อออกจากหน้าบันทึกผลการแข่งขันเพื่อให้กรอกผลได้กระชับและเร็วที่สุด (คงแต้มต่อประจำตัวไว้ที่ข้อมูลนักกีฬา)'
    ]
  },
  {
    version: '1.3.2',
    date: '2026-12-28',
    title: 'Public Player List Tab & Per-Player Handicap Rating',
    changes: [
      'เพิ่มแท็บ "รายชื่อนักกีฬา (Player List)" บนเมนูหลัก แสดงนักกีฬาทุกคนในลีคพร้อมช่องค้นหา, ตัวกรองสาย (รวมรอจับสาย) และป้ายแต้มต่อประจำตัว',
      'เพิ่มช่อง "🎯 แต้มต่อประจำตัว (Handicap)" ให้นักกีฬาแต่ละคน ทั้งตอนเพิ่มนักกีฬา, Dropdown แก้ไขเร็วในหน้า Admin, หน้าประวัตินักกีฬา และรองรับคอลัมน์แต้มต่อใน Import Excel/CSV'
    ]
  },
  {
    version: '1.3.1',
    date: '2026-12-28',
    title: 'Interactive Spinning Wheel Live Draw (1-by-1 Group & Knockout Draw) + Unassigned Registration',
    changes: [
      'รองรับสถานะ "รอจับสาย" ตั้งแต่ตอนรับสมัคร, เพิ่มนักกีฬา, และนำเข้า Excel/CSV ที่ยังไม่ระบุสาย',
      'อัปเกรดหน้าจับฉลากสดเป็น "วงล้อหมุน (Spinning Wheel)" พร้อมเข็มชี้และแอนิเมชันชะลอหยุด กดหมุนจับทีละคน (คนที่ถูกจับแล้วจะถูกนำออกจากวงล้ออัตโนมัติ)',
      'รองรับ 2 โหมดในหน้าเดียว: โหมดจับฉลากแบ่งสาย (2–4 สาย A–D พร้อมปุ่มบันทึกสายเข้าตารางลีคทันที) และโหมดจับคู่น็อกเอาท์ พร้อมดาวน์โหลดรูป PNG'
    ]
  },
  {
    version: '1.3.0',
    date: '2026-12-28',
    title: 'Live Lucky Draw, Matchday Poster PNG, Shareable Player Card PNG (Pro+) & Live Floor Queue Status',
    changes: [
      'เพิ่มหน้าสุ่มจับฉลากสดขึ้นจอ (Live Draw / Lucky Draw) พร้อมแอนิเมชันสุ่มประกบคู่, เลือก Top 4/8/16, บันทึกสายน็อกเอาท์ และดาวน์โหลดรูป PNG (Pro+)',
      'เพิ่มปุ่มสร้างโปสเตอร์ "โปรแกรมแข่งคืนนี้" (Matchday Poster PNG) ในหน้าตารางแข่ง ติดโลโก้ร้าน + รายชื่อคู่แข่ง + ป้ายแต้มต่อ',
      'เพิ่มปุ่มสร้างการ์ดโปรไฟล์นักกีฬา (Player Card PNG) ในหน้าสถิติ เริ่มต้นที่แพ็กเกจ Pro ขึ้นไป (Standard แสดงสถานะล็อกชัดเจน)',
      'เพิ่มสถานะคิวหน้างานในหน้านัดหมายให้ Admin กดติ๊ก "มาถึงแล้ว / กำลังแข่ง โต๊ะ 1–VIP / เสร็จแล้ว" ป้องกันคิวชนกันหน้างาน'
    ]
  },
  {
    version: '1.2.5',
    date: '2026-12-28',
    title: 'Admin Manual Coin Adjust (+ Auto Ledger) & Thai Snooker Handicap System',
    changes: [
      'เพิ่มปุ่ม "± คอยน์" ให้ Admin แจก/บวก/หัก/แลกคอยน์รายคน (เช่น โบนัสเข้าซ้อม แลกชั่วโมงโต๊ะ/เครื่องดื่ม) พร้อมบันทึกลง Coin Ledger อัตโนมัติ',
      'เพิ่มระบบแต้มต่อ (Handicap) ในหน้าบันทึกผลแข่ง (พร้อมปุ่มเลือกเร็ว ต่อ 7/14/21 แต้ม, ต่อ 1 เฟรม), หน้าตารางแข่ง (Admin ตั้งแต้มต่อล่วงหน้าได้), หน้าสรุปรายวัน + ข้อความส่ง LINE และหน้าประวัติแมตช์นักกีฬา'
    ]
  },
  {
    version: '1.2.4',
    date: '2026-12-28',
    title: 'Fix UTF-8 (No BOM) Thai CSV Import Mojibake & Column Mapping',
    changes: [
      'แก้บั๊กอัปโหลดไฟล์ .csv ภาษาไทย (UTF-8 ไม่มี BOM) ที่ตัวอักษรเพี้ยนและไม่แยกคอลัมน์ โดยถอดรหัสผ่าน UTF-8 (พร้อม fallback Windows-874)',
      'เพิ่มการรองรับหัวคอลัมน์ภาษาไทย/อังกฤษหลากหลายรูปแบบ (ชื่อนักกีฬา/ชื่อ, สาย/กลุ่ม, คอยน์/เหรียญ, เบรกสูงสุด/High Break/HB)'
    ]
  },
  {
    version: '1.2.3',
    date: '2026-12-28',
    title: 'Hide Settled Special Match Banner & Live Coin Pool Calculation',
    changes: [
      'ซ่อนแบนเนอร์ "เชียร์คอยน์ →" บนหน้าตารางคะแนนอัตโนมัติเมื่อแมตช์พิเศษปิดจบไปแล้ว พร้อมคำนวณยอดกองกลางจริงแบบเรียลไทม์'
    ]
  },
  {
    version: '1.2.2',
    date: '2026-12-28',
    title: 'Player Search, Bulk Excel/CSV Import & Coin History Ledger',
    changes: [
      'เพิ่มช่องค้นหานักกีฬา (Search) ในหน้าตารางคะแนน, หน้าสถิติผู้เล่น และหน้า Admin จัดการนักกีฬา (รองรับลีค 32–64+ คนสบาย)',
      'เพิ่มปุ่มนำเข้ารายชื่อนักกีฬาทีเดียวจากไฟล์ Excel/CSV (.xlsx/.xls/.csv) พร้อมปุ่มดาวน์โหลดไฟล์ตัวอย่างและข้ามชื่อซ้ำอัตโนมัติ',
      'เพิ่มระบบประวัติเข้า-ออกของ Coin (Coin Ledger): บันทึกอัตโนมัติทุกครั้งที่ลงเชียร์, Admin แก้ไข/ลบ, และจ่ายรางวัล พร้อมปุ่มกดดูประวัติย้อนหลังทั้งหน้าแมตช์พิเศษและหน้าประวัตินักกีฬา'
    ]
  },
  {
    version: '1.2.1',
    date: '2026-12-28',
    title: 'Backup ZIP Enabled for All Packages (Standard / Pro / Advance)',
    changes: [
      'ปรับให้ระบบสำรองข้อมูล (Backup ZIP) มีให้ใช้งานในทุกแพ็กเกจ (Standard / Pro / Advance) เป็นค่าเริ่มต้น',
      'เพิ่มปุ่ม "⬇️ Backup ZIP" ที่หน้าศูนย์จัดการ Admin ของแต่ละลีค เพื่อดาวน์โหลดข้อมูล CSV + JSON + รูปอัลบั้มของลีคตัวเองได้ทันที',
      'อัปเดตตารางแพ็กเกจในหน้า Showcase และคู่มือ USER_MANUAL.md ให้ตรงกัน'
    ]
  },
  {
    version: '1.2.0',
    date: '2026-12-27',
    title: 'Phase 3 — Full Super Admin Console, 14-Feature Matrix, Real Backup ZIP & Super-Admin-Only Security Center',
    changes: [
      'เพิ่มระบบล็อกอิน Super Admin (Demo: superadmin / 1470) พร้อมแดชบอร์ดสรุปลีคใช้งานปกติ, ใกล้หมดอายุ, หมดอายุ และรายได้เช่ารายเดือน',
      'หน้าต่างตั้งค่าลีคเชิงลึก: แก้ชื่อร้าน, ค่าเช่ารายเดือน, อีเมล/รหัสผ่าน Admin ร้าน และสวิตช์เปิด-ปิดอิสระครบทั้ง 14 ฟีเจอร์ + ปุ่มลบลีค',
      'ระบบดาวน์โหลด Backup ZIP จริง (jszip) แยกรายลีคและรวมทุกลีค (พร้อมไฟล์ CSV ภาษาไทย, JSON และรูปอัลบั้ม)',
      'ศูนย์ Security Logs & Auto-Block เฉพาะ Super Admin: บันทึก Admin Login อัตโนมัติ, กรองตามลีค/ประเภท, บล็อก/ปลดบล็อก IP และปุ่มจำลองบอท Auto-Block'
    ]
  },
  {
    version: '1.1.4',
    date: '2026-12-27',
    title: 'Dedicated Deposit Held KPI Card in Finance Dashboard',
    changes: [
      'เพิ่มการ์ด "ยอดเงินประกัน" แยกออกมาเป็นอีก 1 ช่องชัดเจนในหน้า การเงิน (แสดงยอดอนุมัติแล้วและยอดรอตรวจสลิป แยกจากรายรับสุทธิของลีค)'
    ]
  },
  {
    version: '1.1.3',
    date: '2026-12-27',
    title: 'League Finance Module — Entry Fees, Prize Pool & Income/Expense Ledger (Standard Default, Toggleable)',
    changes: [
      'เพิ่มโมดูล การเงิน (FinanceAdminTab) เป็นฟังก์ชันเริ่มต้นตั้งแต่แพ็กเกจ Standard และสามารถเปิด/ปิดได้อิสระรายลีค',
      'แต่ละลีคกำหนดค่าสมัครต่อคนและเงินประกันต่อคนต่างกันได้ พร้อมบันทึกค่าสมัครเข้าบัญชีอัตโนมัติเมื่ออนุมัติผู้สมัคร',
      'กำหนดรายการเงินรางวัล (ที่ 1, ที่ 2, High Break ฯลฯ) พร้อมติ๊กสถานะจ่ายแล้ว/ยังไม่จ่าย',
      'ระบบบันทึกรายรับ-รายจ่าย (Income/Expense Ledger) แยกหมวดหมู่ พร้อมสรุปยอดคงเหลือสุทธิเรียลไทม์'
    ]
  },
  {
    version: '1.1.2',
    date: '2026-12-27',
    title: 'Configurable Max Frames & Dropdown Frame Selector',
    changes: [
      'เพิ่มการตั้งค่า "จำนวนเฟรมสูงสุดต่อแมตช์" ในหน้า ซีซั่น & กติกา (ค่าเริ่มต้น 0–3 เฟรม ปรับได้ถึง 10 เฟรม)',
      'เปลี่ยนช่องกรอกเฟรมในหน้าบันทึกผลการแข่งขันเป็น Dropdown List (0 ถึงค่าที่ตั้งไว้) กดง่ายบนมือถือและกันพิมพ์ผิด 100%'
    ]
  },
  {
    version: '1.1.1',
    date: '2026-12-27',
    title: 'Mobile UX Polish — Clickable Player Stats, Thai Calendar Picker, Super-Admin-Only Security & Clear Match Form',
    changes: [
      'คลิกชื่อนักกีฬาบนหน้าตารางคะแนน (ครบทั้ง 3 Layout) เพื่อเข้าดูรายละเอียดสถิติ + ประวัติแมตช์ของคนนั้นทันทีเหมือน Chester League',
      'เพิ่มหน้าต่างปฏิทินภาษาไทย (Calendar Popup) ใช้งานได้ชัวร์ทั้งมือถือและคอมทุกจุดที่เลือกวันที่',
      'ย้าย Security Logs & Auto-Block ไปไว้ที่ Super Admin เท่านั้น (เอาออกจากหน้า Admin ของแต่ละลีค)',
      'ปรับหน้าบันทึกผลการแข่งขันแยกกล่อง นักกีฬา 1 + เฟรมของคนนี้ VS นักกีฬา 2 + เฟรมของคนนี้ ชัดเจนไม่สับสนบนมือถือ'
    ]
  },
  {
    version: '1.1.0',
    date: '2026-12-27',
    title: 'Phase 2 — Complete Competition Modules (Mobile-First & Per-League Isolated)',
    changes: [
      'โมดูล Coins & แมตช์พิเศษ: สร้างคู่, ลงคอยน์เชียร์, Admin แก้ไข/ลบคอยน์เชียร์, ปิดแมตช์จ่ายคอยน์อัตโนมัติ (ซ่อน 100% เมื่อปิด Coin)',
      'โมดูลสถิติผู้เล่น H2H + AI วิเคราะห์โอกาสชนะ (%) (Advance) และหน้าหอเกียรติยศ (Hall of Fame)',
      'โมดูลตารางแข่งขัน (Round-Robin), สรุปผลรายวันพร้อมปุ่มคัดลอกส่ง LINE, นัดหมายเข้าโต๊ะ, อัลบั้มรูปผลแข่งแยกโฟลเดอร์, และหน้าจอ Live TV',
      'โมดูลรับสมัคร/เงินประกัน (อนุมัติแล้วเพิ่มเข้าตารางนักกีฬาอัตโนมัติ), จัดการซีซั่น & กติกา 90%, AI OCR สแกนกระดาน และตั้งค่า LINE Bot แยกร้าน'
    ]
  },
  {
    version: '1.0.0',
    date: '2026-12-27',
    title: 'Phase 1 — Modular SaaS Foundation, Multi-League Isolation, White-Label Branding & Real-Time Demo Engine',
    changes: [
      'สร้างสถาปัตยกรรมแยกโมดูล (Core + Modules) แยกขาดจาก Chester League 100%',
      'ระบบแยกข้อมูลรายลีค 100% พร้อมลีคตัวอย่าง 3 ลีค (Demo Pro, Demo VIP Advance, ลีคเปล่า)',
      'ระบบ White-Label: โลโก้ทุกจุด (หัวเว็บ, Login, โปสเตอร์แชร์, หน้าคะแนนแบบกะทัดรัด), 5 ธีมสี, 3 หน้าตา Layout, และ Custom Color Picker (Admin Only)',
      'ระบบแพ็กเกจ Standard / Pro / Advance + สวิตช์เปิด-ปิด Coin และฟีเจอร์ย่อยรายลีค',
      'แถบ Demo Switcher สลับแพ็กเกจ/ฟีเจอร์/ธีมแบบ Real-time รองรับ Mobile-First 100%',
      'ระบบตรวจสอบวันหมดอายุที่แจ้งเตือนเฉพาะ Admin (ผู้เล่นทั่วไปไม่เห็น)'
    ]
  }
]
