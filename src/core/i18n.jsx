import { createContext, useContext, useState } from 'react'

const DICT = {
  th: {
    leaderboard: 'ตารางคะแนน',
    schedule: 'ตารางแข่ง',
    daily: 'สรุปรายวัน',
    appointments: 'นัดหมาย',
    albums: 'อัลบั้ม',
    special: 'แมตช์พิเศษ',
    stats: 'นักกีฬา & สถิติ',
    hof: 'หอเกียรติยศ',
    live: 'Live สด',
    admin: 'จัดการระบบ',
    login: 'เข้าสู่ระบบ Admin',
    logout: 'ออกจากระบบ',
    rank: 'อันดับ',
    player: 'นักกีฬา',
    group: 'สาย',
    played: 'แข่ง',
    won: 'ชนะ',
    lost: 'แพ้',
    frames: 'เฟรม',
    points: 'แต้ม',
    coins: 'คอยน์',
    shareTop10: 'แชร์รูปตารางคะแนน',
    allGroups: 'ทุกสาย (Overall)',
    noDataYet: 'ยังไม่มีข้อมูลการแข่งขันในลีคนี้',
    emptyLeagueHint: 'แอดมินสามารถเข้าสู่ระบบเพื่อตั้งค่าโลโก้ สี ธีม และเพิ่มรายชื่อนักกีฬาได้ทันที',
    branding: 'ตั้งค่าแบรนด์ & ธีม',
    lineBot: 'ตั้งค่า LINE Bot',
    players: 'นักกีฬา',
    matches: 'บันทึกผลแข่ง',
    seasons: 'ซีซั่น & กติกา',
    registrations: 'รับสมัคร / สลิป',
    security: 'Security & Backup',
    superAdmin: 'Super Admin',
    expiredAdminTitle: '⚠️ แจ้งเตือนเฉพาะ Admin: แพ็กเกจซอฟต์แวร์หมดอายุแล้ว',
    expiredAdminDesc: 'ผู้เล่นทั่วไปยังเปิดดูตารางคะแนนได้ปกติโดยไม่เห็นข้อความนี้ — กรุณาติดต่อผู้ให้บริการเพื่อต่ออายุจึงจะสามารถแก้ไขหรือบันทึกข้อมูลหลังบ้านได้'
  },
  en: {
    leaderboard: 'Leaderboard',
    schedule: 'Schedule',
    daily: 'Daily',
    appointments: 'Bookings',
    albums: 'Albums',
    special: 'Special',
    stats: 'Players & Stats',
    hof: 'Hall of Fame',
    live: 'Live',
    admin: 'Admin',
    login: 'Admin Login',
    logout: 'Logout',
    rank: 'Rank',
    player: 'Player',
    group: 'Group',
    played: 'P',
    won: 'W',
    lost: 'L',
    frames: 'Frames',
    points: 'Pts',
    coins: 'Coins',
    shareTop10: 'Share Poster',
    allGroups: 'All Groups (Overall)',
    noDataYet: 'No match records in this league yet',
    emptyLeagueHint: 'Admin can sign in to upload the club logo, choose a theme, and add players.',
    branding: 'Branding & Theme',
    lineBot: 'LINE Bot Setup',
    players: 'Players',
    matches: 'Matches',
    seasons: 'Seasons & Rules',
    registrations: 'Registrations',
    security: 'Security & Backup',
    superAdmin: 'Super Admin',
    expiredAdminTitle: '⚠️ Admin Notice: Subscription Expired',
    expiredAdminDesc: 'Public players can still view the leaderboard normally without seeing this notice. Please renew to unlock admin editing.'
  }
}

const LanguageContext = createContext({
  lang: 'th',
  setLang: () => {},
  t: (k) => k
})

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('th')
  const t = (key) => (DICT[lang] && DICT[lang][key]) || DICT.th[key] || key
  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLang() {
  return useContext(LanguageContext)
}
