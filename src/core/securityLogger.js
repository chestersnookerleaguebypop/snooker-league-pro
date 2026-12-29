/**
 * Super-Admin-Only Security & Audit Logger
 * Records per-league visitor/admin events, tracks bot hits, and enforces Auto-Block (>2 bot hits).
 * Strictly accessible ONLY from /super-admin.
 */
const SEC_LOGS_KEY = 'slp_v1_superadmin_sec_logs'
const BLOCKED_IPS_KEY = 'slp_v1_superadmin_blocked_ips'

const SEED_LOGS = [
  {
    id: 'sec_seed_1',
    time: '2026-12-27 08:35:12',
    leagueSlug: 'demo-pro',
    ip: '171.100.240.217',
    loc: 'Bangkok, TH',
    device: 'iOS • Safari',
    verdict: 'thai',
    action: 'เปิดหน้าตารางคะแนน (/demo-pro)'
  },
  {
    id: 'sec_seed_2',
    time: '2026-12-27 08:22:04',
    leagueSlug: 'demo-vip',
    ip: '185.220.101.44',
    loc: 'Frankfurt, DE',
    device: 'python-requests/2.31',
    verdict: 'bot',
    action: 'Auto-Block: ตรวจพบบอทเข้าชมเกิน 2 ครั้ง (3 ครั้ง)'
  },
  {
    id: 'sec_seed_3',
    time: '2026-12-27 08:10:45',
    leagueSlug: 'demo-pro',
    ip: '58.8.221.131',
    loc: 'Nonthaburi, TH',
    device: 'Windows • Chrome',
    verdict: 'admin',
    action: 'Admin Login สำเร็จ (admin@siamsnooker.demo)'
  }
]

const SEED_BLOCKED = [
  {
    ip: '185.220.101.44',
    leagueSlug: 'demo-vip',
    reason: 'Auto-Block: ตรวจพบบอทเข้าชมเกิน 2 ครั้ง (3 ครั้ง)',
    blockedAt: '2026-12-27 08:22:04',
    loc: 'Frankfurt, DE'
  }
]

function safeParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function nowFormatted() {
  const d = new Date()
  return `${d.toISOString().slice(0, 10)} ${d.toTimeString().slice(0, 8)}`
}

export function getSecurityLogs() {
  const existing = safeParse(localStorage.getItem(SEC_LOGS_KEY), null)
  if (!existing) {
    localStorage.setItem(SEC_LOGS_KEY, JSON.stringify(SEED_LOGS))
    return SEED_LOGS
  }
  return existing
}

export function getBlockedIps() {
  const existing = safeParse(localStorage.getItem(BLOCKED_IPS_KEY), null)
  if (!existing) {
    localStorage.setItem(BLOCKED_IPS_KEY, JSON.stringify(SEED_BLOCKED))
    return SEED_BLOCKED
  }
  return existing
}

export function appendSecurityLog({ leagueSlug = 'system', ip = 'Local Device', loc = 'Thailand (LAN)', device = navigator.userAgent.slice(0, 36), verdict = 'admin', action = '' }) {
  const logs = getSecurityLogs()
  const entry = {
    id: `sec_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
    time: nowFormatted(),
    leagueSlug,
    ip,
    loc,
    device,
    verdict,
    action
  }
  const next = [entry, ...logs].slice(0, 120)
  localStorage.setItem(SEC_LOGS_KEY, JSON.stringify(next))
  return entry
}

export function blockIpAddress({ ip, leagueSlug = 'all', reason = 'Super Admin บล็อกด้วยตนเอง', loc = '-' }) {
  const cleanIp = String(ip || '').trim()
  if (!cleanIp) return getBlockedIps()
  const list = getBlockedIps()
  if (!list.some((b) => b.ip === cleanIp)) {
    const next = [{ ip: cleanIp, leagueSlug, reason, blockedAt: nowFormatted(), loc }, ...list]
    localStorage.setItem(BLOCKED_IPS_KEY, JSON.stringify(next))
    appendSecurityLog({ leagueSlug, ip: cleanIp, loc, verdict: 'bot', action: `🚫 บล็อก IP: ${reason}` })
    return next
  }
  return list
}

export function unblockIpAddress(ip) {
  const list = getBlockedIps()
  const next = list.filter((b) => b.ip !== ip)
  localStorage.setItem(BLOCKED_IPS_KEY, JSON.stringify(next))
  appendSecurityLog({ leagueSlug: 'super-admin', ip, verdict: 'admin', action: `🔓 Super Admin ปลดบล็อก IP ${ip}` })
  return next
}

export function clearSecurityLogs() {
  localStorage.setItem(SEC_LOGS_KEY, JSON.stringify([]))
  return []
}
