export const PACKAGES = {
  free: {
    id: 'free',
    name: 'Free',
    badgeTh: '🆓 Free (ทดลองใช้)',
    color: '#94a3b8',
    maxPlayers: 10,
    maxGroups: 1,
    descTh: 'ทดลองใช้งานฟรีสำหรับก๊วนเล็ก: สูงสุด 10 คน, 1 สาย (สาย A), แชร์โปสเตอร์ติดลายน้ำ Snooker League Pro',
    defaults: {
      customBranding: false,
      bulkImport: false,
      posterWatermark: true,
      finance: false,
      backup: false,
      coins: false,
      playerAvatar: false,
      playerCard: false,
      handicapAnalyzer: false,
      liveDraw: false,
      customColors: false,
      lineBot: false,
      registration: false,
      appointments: true,
      albums: false,
      schedule: true,
      dailySummary: true,
      liveScore: false,
      aiOcr: false,
      aiPredict: false,
      security: false,
      bilingual: true,
      customDomain: false
    }
  },
  standard: {
    id: 'standard',
    name: 'Standard',
    badgeTh: '🥉 Standard',
    color: '#64748b',
    maxPlayers: 999,
    maxGroups: 4,
    descTh: 'เหมาะสำหรับโต๊ะที่ต้องการระบบตารางคะแนน สถิติ อัลบั้ม การเงิน Backup ZIP และใส่โลโก้ร้าน (ไม่จำกัดคน / 4 สาย)',
    defaults: {
      customBranding: true,
      bulkImport: true,
      posterWatermark: false,
      finance: true,
      backup: true,
      coins: false,
      playerAvatar: false,
      playerCard: false,
      handicapAnalyzer: false,
      liveDraw: false,
      customColors: false,
      lineBot: false,
      registration: false,
      appointments: true,
      albums: true,
      schedule: true,
      dailySummary: true,
      liveScore: false,
      aiOcr: false,
      aiPredict: false,
      security: false,
      bilingual: true,
      customDomain: false
    }
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    badgeTh: '🥈 Pro (แนะนำ)',
    color: '#38bdf8',
    maxPlayers: 999,
    maxGroups: 4,
    descTh: 'ครบเครื่องสำหรับลีคมืออาชีพ: เปิดระบบ Coin, การ์ดนักกีฬา PNG, วงล้อจับฉลาก, AI LINE Bot, รับสมัคร/สลิป และปรับสีอิสระ',
    defaults: {
      customBranding: true,
      bulkImport: true,
      posterWatermark: false,
      finance: true,
      backup: true,
      coins: true,
      playerAvatar: true,
      playerCard: true,
      handicapAnalyzer: true,
      liveDraw: true,
      customColors: true,
      lineBot: true,
      registration: true,
      appointments: true,
      albums: true,
      schedule: true,
      dailySummary: true,
      liveScore: true,
      aiOcr: false,
      aiPredict: false,
      security: false,
      bilingual: true,
      customDomain: false
    }
  },
  advance: {
    id: 'advance',
    name: 'Advance',
    badgeTh: '🥇 Advance (VIP)',
    color: '#eab308',
    maxPlayers: 999,
    maxGroups: 4,
    descTh: 'เต็มรูปแบบสูงสุด: รวม AI สแกนกระดาน OCR, AI วิเคราะห์ก่อนแข่ง, Security Auto-Block และโดเมนส่วนตัว',
    defaults: {
      customBranding: true,
      bulkImport: true,
      posterWatermark: false,
      finance: true,
      backup: true,
      coins: true,
      playerAvatar: true,
      playerCard: true,
      handicapAnalyzer: true,
      liveDraw: true,
      customColors: true,
      lineBot: true,
      registration: true,
      appointments: true,
      albums: true,
      schedule: true,
      dailySummary: true,
      liveScore: true,
      aiOcr: true,
      aiPredict: true,
      security: true,
      bilingual: true,
      customDomain: true
    }
  }
}

export const FEATURE_CATALOG = [
  { key: 'customBranding', labelTh: 'ใส่โลโก้ร้าน + 5 ธีมสี + 3 หน้าตา', labelEn: 'Club Logo & 5 Themes', minPackage: 'standard', highlight: true },
  { key: 'bulkImport', labelTh: 'นำเข้ารายชื่อ Excel / CSV ทีเดียว', labelEn: 'Bulk Excel/CSV Import', minPackage: 'standard' },
  { key: 'finance', labelTh: 'ระบบการเงิน (ค่าสมัคร / เงินรางวัล / รายรับ-รายจ่าย)', labelEn: 'Finance, Fees & Prizes', minPackage: 'standard', highlight: true },
  { key: 'backup', labelTh: 'ระบบสำรองข้อมูล (Backup ZIP)', labelEn: 'Full Backup ZIP', minPackage: 'standard', highlight: true },
  { key: 'albums', labelTh: 'อัลบั้มรูปผลแข่ง', labelEn: 'Match Albums', minPackage: 'standard' },
  { key: 'appointments', labelTh: 'ระบบนัดหมายเข้าโต๊ะ', labelEn: 'Table Appointments', minPackage: 'free' },
  { key: 'schedule', labelTh: 'ตารางแข่งขัน (Schedule)', labelEn: 'Match Schedule', minPackage: 'free' },
  { key: 'dailySummary', labelTh: 'สรุปผลรายวัน', labelEn: 'Daily Summary', minPackage: 'free' },
  { key: 'bilingual', labelTh: 'ระบบ 2 ภาษา (TH / EN)', labelEn: 'Bilingual (TH / EN)', minPackage: 'free' },
  { key: 'coins', labelTh: 'ระบบ Coin & แมตช์พิเศษ', labelEn: 'Coins & Special Matches', minPackage: 'pro', addOnPrice: 200, highlight: true },
  { key: 'playerAvatar', labelTh: 'ใส่รูปโปรไฟล์นักกีฬา (Player Photos)', labelEn: 'Player Profile Photos', minPackage: 'pro', addOnPrice: 150, highlight: true },
  { key: 'playerCard', labelTh: 'การ์ดโปรไฟล์นักกีฬาแบบแชร์รูป (Player Card PNG)', labelEn: 'Shareable Player Card PNG', minPackage: 'pro', addOnPrice: 150, highlight: true },
  { key: 'handicapAnalyzer', labelTh: 'วิเคราะห์ & ปรับแต้มต่ออัตโนมัติ (Real-Time Handicap Analyzer)', labelEn: 'Real-Time Handicap Analyzer', minPackage: 'pro', addOnPrice: 150, highlight: true },
  { key: 'liveDraw', labelTh: 'หน้าสุ่มจับฉลากสดขึ้นจอ (Live Draw)', labelEn: 'Live Lucky Draw & Bracket', minPackage: 'pro', addOnPrice: 150, highlight: true },
  { key: 'customColors', labelTh: 'ปรับสีอิสระ (Color Picker)', labelEn: 'Custom Color Picker', minPackage: 'pro', addOnPrice: 100 },
  { key: 'lineBot', labelTh: 'AI LINE Bot แยกร้าน', labelEn: 'Club AI LINE Bot', minPackage: 'pro', addOnPrice: 300, highlight: true },
  { key: 'registration', labelTh: 'รับสมัครออนไลน์ & สลิปเงินประกัน', labelEn: 'Registration & Deposit Slips', minPackage: 'pro', addOnPrice: 150 },
  { key: 'liveScore', labelTh: 'หน้าจอถ่ายทอดสด (Live)', labelEn: 'Live Scoreboard', minPackage: 'pro', addOnPrice: 150 },
  { key: 'aiOcr', labelTh: 'AI สแกนกระดานคะแนน (OCR)', labelEn: 'AI Scoreboard OCR', minPackage: 'advance', addOnPrice: 300 },
  { key: 'aiPredict', labelTh: 'AI วิเคราะห์โอกาสชนะ (%)', labelEn: 'AI Win Prediction', minPackage: 'advance', addOnPrice: 200 },
  { key: 'security', labelTh: 'Security Logs / Auto-Block (Super Admin)', labelEn: 'Security & Auto-Block', minPackage: 'advance' },
  { key: 'customDomain', labelTh: 'ผูกโดเมนส่วนตัวของร้าน', labelEn: 'Custom Club Domain', minPackage: 'advance' },
  { key: 'posterWatermark', labelTh: 'ลายน้ำ Snooker League Pro บนรูปแชร์ (Free)', labelEn: 'Share Poster Watermark', minPackage: 'free' }
]

export function getPackageLimits(packageId = 'standard') {
  const pkg = PACKAGES[packageId] || PACKAGES.standard
  return {
    maxPlayers: pkg.maxPlayers ?? 999,
    maxGroups: pkg.maxGroups ?? 4
  }
}

export function resolveEffectiveFeatures(packageId = 'standard', overrides = {}) {
  const pkg = PACKAGES[packageId] || PACKAGES.standard
  const merged = { ...pkg.defaults }
  if (overrides && typeof overrides === 'object') {
    Object.keys(overrides).forEach((k) => {
      if (typeof overrides[k] === 'boolean') {
        merged[k] = overrides[k]
      }
    })
  }
  return merged
}
