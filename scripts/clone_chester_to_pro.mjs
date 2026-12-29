/**
 * READ-ONLY Chester League -> Snooker League Pro (New Supabase) Clone Script
 * ---------------------------------------------------------------------------
 * SAFETY GUARANTEE:
 * - Reads ONLY from E:\snooker-league-chester\.env (strictly SELECT queries).
 * - NEVER modifies, updates, or deletes anything in Chester League DB!
 * - Writes cloned data into the NEW Snooker League Pro Supabase (E:\snooker-league-pro\.env)
 *   under isolated league slug "/chester".
 *
 * Usage:
 *   Preview only (no writes): node scripts/clone_chester_to_pro.mjs --dry-run
 *   Clone to new Supabase:    node scripts/clone_chester_to_pro.mjs
 */

import fs from 'fs'
import path from 'path'
import { createClient } from '@supabase/supabase-js'

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {}
  const env = {}
  const lines = fs.readFileSync(filePath, 'utf-8').split(/\r?\n/)
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx === -1) continue
    const key = trimmed.slice(0, eqIdx).trim()
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '')
    env[key] = val
  }
  return env
}

const isDryRun = process.argv.includes('--dry-run')
const CHESTER_ENV_PATH = 'E:\\snooker-league-chester\\.env'
const PRO_ENV_PATH = path.resolve(process.cwd(), '.env')

const chesterEnv = loadEnvFile(CHESTER_ENV_PATH)
const proEnv = loadEnvFile(PRO_ENV_PATH)

if (!chesterEnv.VITE_SUPABASE_URL || !chesterEnv.VITE_SUPABASE_ANON_KEY) {
  console.error('❌ ไม่พบ VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY ใน', CHESTER_ENV_PATH)
  process.exit(1)
}

if (!isDryRun) {
  if (!proEnv.VITE_SUPABASE_URL || !proEnv.VITE_SUPABASE_ANON_KEY) {
    console.error('❌ กรุณาใส่ VITE_SUPABASE_URL และ VITE_SUPABASE_ANON_KEY ของ Supabase ใหม่ใน E:\\snooker-league-pro\\.env ก่อนครับ')
    process.exit(1)
  }
  if (proEnv.VITE_SUPABASE_URL === chesterEnv.VITE_SUPABASE_URL) {
    console.error('🛑 หยุดทำงานทันที! URL ของ Snooker League Pro ตรงกับ Chester League เดิม — กรุณาใช้ Supabase Project ใหม่แยกต่างหากครับ!')
    process.exit(1)
  }
}

const chesterDb = createClient(chesterEnv.VITE_SUPABASE_URL, chesterEnv.VITE_SUPABASE_ANON_KEY)

async function main() {
  console.log('🔍 กำลังอ่านข้อมูล Chester League (โหมด Read-Only 100%)...')

  // 1. Read players (exclude SYS system row)
  const { data: rawPlayers, error: pErr } = await chesterDb
    .from('players')
    .select('id, name, short_code, group_name, handicap, coins_balance, is_active')
    .order('name', { ascending: true })

  if (pErr) throw new Error('อ่านตาราง players ไม่สำเร็จ: ' + pErr.message)

  // 2. Read Season 4 matches
  const { data: rawMatches, error: mErr } = await chesterDb
    .from('matches')
    .select('id, match_date, player1_id, player2_id, player1_frames, player2_frames, highest_break_player_id, highest_break_score, season')
    .eq('season', 'Season 4')
    .order('match_date', { ascending: true })

  if (mErr) throw new Error('อ่านตาราง matches ไม่สำเร็จ: ' + mErr.message)

  // Compute each player's High Break from Season 4 matches
  const hbMap = {}
  ;(rawMatches || []).forEach((m) => {
    const pid = m.highest_break_player_id
    const score = Number(m.highest_break_score || 0)
    if (pid && score > (hbMap[pid] || 0)) hbMap[pid] = score
  })

  const cleanPlayers = (rawPlayers || [])
    .filter((p) => p.short_code !== 'SYS' && p.is_active !== false)
    .map((p) => ({
      id: p.id,
      name: p.name,
      short_code: p.short_code || p.name.slice(0, 3).toUpperCase(),
      group_name: p.group_name || 'A',
      handicap: p.handicap !== null && p.handicap !== undefined && String(p.handicap).trim() !== '' ? String(p.handicap).trim() : '0',
      coins: Number(p.coins_balance || 0),
      highBreak: hbMap[p.id] || 0,
      title: ''
    }))

  const cleanMatches = (rawMatches || []).map((m) => ({
    id: m.id,
    date: (m.match_date || '').slice(0, 10),
    player1_id: m.player1_id,
    player2_id: m.player2_id,
    score1: Number(m.player1_frames || 0),
    score2: Number(m.player2_frames || 0),
    season: m.season || 'Season 4'
  }))

  // 3. Read today's appointments
  const today = new Date().toISOString().slice(0, 10)
  const { data: rawAppts } = await chesterDb
    .from('player_availability')
    .select('id, play_date, arrival_time, player_id')
    .gte('play_date', today)

  const playerMap = {}
  cleanPlayers.forEach((p) => { playerMap[p.id] = p })

  const cleanAppointments = (rawAppts || [])
    .filter((a) => playerMap[a.player_id])
    .map((a) => ({
      id: a.id,
      date: a.play_date,
      playerId: a.player_id,
      playerName: playerMap[a.player_id].name,
      group: playerMap[a.player_id].group_name,
      arrivalTime: String(a.arrival_time || '19:00').slice(0, 5),
      maxMatches: 2,
      floorStatus: 'waiting',
      tableNo: ''
    }))

  console.log(`✅ อ่านข้อมูล Chester สำเร็จ:`)
  console.log(`   - นักกีฬา: ${cleanPlayers.length} คน`)
  console.log(`   - ผลการแข่งขัน (Season 4): ${cleanMatches.length} แมตช์`)
  console.log(`   - นัดหมายเข้าโต๊ะ: ${cleanAppointments.length} รายการ`)

  if (isDryRun) {
    console.log('\n🧪 จบโหมด --dry-run (ยังไม่ได้เขียนลงฐานข้อมูลใหม่)')
    return
  }

  const proDb = createClient(proEnv.VITE_SUPABASE_URL, proEnv.VITE_SUPABASE_ANON_KEY)
  const leagueId = 'league_chester_s4'

  const leagueConfig = {
    id: leagueId,
    slug: 'chester',
    name: 'Snooker Chester League',
    subtitle: 'Season 4 • Parallel Cloud Test',
    package_id: 'advance',
    feature_overrides: {},
    expires_at: '2027-12-31',
    admin_email: 'admin@chester.club',
    admin_pass: '1234',
    subscription_price: 2490,
    branding: {
      logoUrl: '',
      themePreset: 'midnight_neon',
      layoutStyle: 'classic',
      useCustomColors: false,
      customColors: {
        bg: '#0b1120',
        surface: '#152036',
        primary: '#38bdf8',
        accent: '#f59e0b'
      }
    },
    updated_at: new Date().toISOString()
  }

  const { error: upLeagueErr } = await proDb.from('leagues').upsert(leagueConfig)
  if (upLeagueErr) throw new Error('สร้างลีค /chester บน Supabase ใหม่ไม่สำเร็จ: ' + upLeagueErr.message)

  const { error: upBucketErr } = await proDb.from('league_buckets').upsert({
    league_id: leagueId,
    players: cleanPlayers,
    matches: cleanMatches,
    special_matches: [],
    coin_logs: [],
    appointments: cleanAppointments,
    albums: [],
    registrations: [],
    finance: { entryFee: 1000, depositFee: 500, prizes: [], transactions: [] },
    seasons: [{ id: 'chester_s4', name: 'Season 4', status: 'active', startDate: '2026-12-01', minMatchPct: 90, maxFrames: 3, withdrawn: [] }],
    fixture_handicaps: {},
    knockout_draw: null,
    live_match: { tableNo: 'Table 1', p1Name: cleanPlayers[0]?.name || 'P1', p2Name: cleanPlayers[1]?.name || 'P2', p1Frames: 0, p2Frames: 0, p1Break: 0, p2Break: 0, bestOf: 5 },
    line_bot: { enabled: false, botName: 'น้องหงษ์ (รอเชื่อมต่อ)', channelConfigured: false, webhookUrl: '/api/webhook?league=chester' },
    updated_at: new Date().toISOString()
  })
  if (upBucketErr) throw new Error('อัปโหลดข้อมูลเข้า league_buckets ไม่สำเร็จ: ' + upBucketErr.message)

  console.log('\n🎉 คัดลอกข้อมูล Chester Season 4 ขึ้น Supabase ใหม่ (/chester) สำเร็จ 100%!')
  console.log('👉 เปิดทดสอบได้ที่: /chester (Admin: admin@chester.club / รหัส 1234)')
}

main().catch((err) => {
  console.error('❌ Error:', err.message)
  process.exit(1)
})
