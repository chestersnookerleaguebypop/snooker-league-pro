/**
 * Real-Time Handicap Analyzer Engine (Inspired by Chester League Rule 17)
 * -----------------------------------------------------------------------
 * Supports configurable threshold % (default 80%) and step sizes (default ±2 / ±4).
 * Always calculates BOTH:
 *  - Live Real-Time Projection (even mid-season before reaching 80%)
 *  - Official Adjustment (applied only when completionPct >= minPct)
 */

export const DEFAULT_HANDICAP_CONFIG = {
  minPct: 80,
  step1: 2,
  step2: 4,
  t1: 1.5,
  t2: 1.99,
  t3: 3.0,
  t4: 3.5
}

export const HANDICAP_STEP_PRESETS = [
  { id: '2_4', label: 'แบบ Chester (±2 / ±4 แต้ม)', step1: 2, step2: 4 },
  { id: '1_2', label: 'ขั้นละ 1 (±1 / ±2 แต้ม)', step1: 1, step2: 2 },
  { id: '3_6', label: 'ขั้นละ 3 (±3 / ±6 แต้ม)', step1: 3, step2: 6 },
  { id: '7_14', label: 'โต๊ะใหญ่ (±7 / ±14 แต้ม)', step1: 7, step2: 14 }
]

export function parseHandicapNum(val) {
  if (val === null || val === undefined) return 0
  const cleaned = String(val).replace(/[^0-9.-]/g, '')
  const n = Number(cleaned)
  return Number.isFinite(n) ? n : 0
}

export function formatHandicapStr(num) {
  const n = Math.round(Number(num) || 0)
  return String(n)
}

export function evaluatePlayerHandicap(standingRow, rawConfig = {}) {
  const cfg = { ...DEFAULT_HANDICAP_CONFIG, ...(rawConfig || {}) }
  const played = Number(standingRow?.played || 0)
  const avg = played > 0 ? Number(standingRow?.points || 0) / played : 0
  const completionPct = Number(standingRow?.completionPct || 0)
  const oldHc = parseHandicapNum(standingRow?.handicap)
  const meetsThreshold = played > 0 && completionPct >= Number(cfg.minPct || 80)

  let projectedAdj = 0
  let projectedLabel = 'คงเดิม (0)'
  let tone = 'secondary' // 'success' | 'danger' | 'secondary'

  if (played === 0) {
    projectedAdj = 0
    projectedLabel = 'ยังไม่เริ่มแข่ง'
    tone = 'secondary'
  } else if (avg < cfg.t1) {
    projectedAdj = cfg.step2
    projectedLabel = `เพิ่ม 2 ขั้น (+${cfg.step2})`
    tone = 'success'
  } else if (avg <= cfg.t2) {
    projectedAdj = cfg.step1
    projectedLabel = `เพิ่ม 1 ขั้น (+${cfg.step1})`
    tone = 'success'
  } else if (avg <= cfg.t3) {
    projectedAdj = 0
    projectedLabel = 'คงเดิม (0)'
    tone = 'secondary'
  } else if (avg <= cfg.t4) {
    projectedAdj = -cfg.step1
    projectedLabel = `ลด 1 ขั้น (-${cfg.step1})`
    tone = 'danger'
  } else {
    projectedAdj = -cfg.step2
    projectedLabel = `ลด 2 ขั้น (-${cfg.step2})`
    tone = 'danger'
  }

  const officialAdj = meetsThreshold ? projectedAdj : 0
  const projectedNewHc = oldHc + projectedAdj
  const officialNewHc = oldHc + officialAdj

  return {
    ...standingRow,
    played,
    avg: Number(avg.toFixed(2)),
    completionPct,
    minPct: Number(cfg.minPct || 80),
    meetsThreshold,
    oldHc,
    projectedAdj,
    projectedLabel,
    projectedNewHc,
    officialAdj,
    officialNewHc,
    officialLabel: meetsThreshold ? projectedLabel : `ยังไม่ถึง ${cfg.minPct}% (ไม่ปรับ)`,
    tone
  }
}

export function evaluateLeagueHandicaps(standings = [], rawConfig = {}) {
  return (standings || []).map((row) => evaluatePlayerHandicap(row, rawConfig))
}
