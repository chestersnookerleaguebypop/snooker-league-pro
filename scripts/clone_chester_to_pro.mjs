/**
 * READ-ONLY Chester League -> Snooker League Pro (New Supabase) Multi-Season Clone Script
 * ---------------------------------------------------------------------------------------
 * SAFETY GUARANTEE:
 * - Reads ONLY from E:\snooker-league-chester\.env (strictly SELECT queries).
 * - NEVER modifies, updates, or deletes anything in Chester League DB!
 * - Clones ALL historical seasons (Season 1, 2, 3, 4, ...) with isolated per-season `roster`
 *   so old-season players never pollute the active season!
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

function seasonSortKey(name) {
  const m = String(name || '').match(/(\d+)/)
  return m ? Number(m[1]) : 0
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

async function fetchAllMatches() {
  const all = []
  const pageSize = 1000
  let from = 0
  while (true) {
    const { data, error } = await chesterDb
      .from('matches')
      .select('id, match_date, player1_id, player2_id, player1_frames, player2_frames, player1_points, player2_points, highest_break_player_id, highest_break_score, season')
      .order('match_date', { ascending: true })
      .range(from, from + pageSize - 1)
    if (error) throw new Error('อ่านตาราง matches ไม่สำเร็จ: ' + error.message)
    if (!data || data.length === 0) break
    all.push(...data)
    if (data.length < pageSize) break
    from += pageSize
  }
  return all
}

async function main() {
  console.log('🔍 กำลังอ่านข้อมูล Chester League ทุกซีซั่นย้อนหลัง (โหมด Read-Only 100%)...')

  // 1. Read ALL players (including SYS avatar_url for REG_DATA approved season rosters)
  const { data: rawPlayers, error: pErr } = await chesterDb
    .from('players')
    .select('id, name, short_code, group_name, handicap, coins_balance, is_active, avatar_url')
    .order('name', { ascending: true })

  if (pErr) throw new Error('อ่านตาราง players ไม่สำเร็จ: ' + pErr.message)

  // Parse REG_DATA from SYS/ROME storage row (strictly read-only, mirrors Chester's rule15.js)
  let chesterRegistrations = []
  const sysRow = (rawPlayers || []).find(
    (p) => p.short_code === 'SYS' || (p.avatar_url && String(p.avatar_url).includes('REG_DATA:'))
  )
  if (sysRow?.avatar_url && String(sysRow.avatar_url).includes('REG_DATA:')) {
    try {
      const regPart = String(sysRow.avatar_url).split('REG_DATA:')[1].split(':::')[0]
      const parsed = JSON.parse(regPart)
      if (Array.isArray(parsed)) chesterRegistrations = parsed
    } catch {
      chesterRegistrations = []
    }
  }

  // 2. Read ALL matches across ALL seasons
  const rawMatches = await fetchAllMatches()

  // Compute each player's All-Time High Break across matches
  const hbMap = {}
  rawMatches.forEach((m) => {
    const pid = m.highest_break_player_id
    const score = Number(m.highest_break_score || 0)
    if (pid && score > (hbMap[pid] || 0)) hbMap[pid] = score
  })

  // Master player list (all real players ever registered in Chester)
  const cleanPlayers = (rawPlayers || [])
    .filter((p) => p.short_code !== 'SYS')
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

  const playerMap = {}
  cleanPlayers.forEach((p) => { playerMap[p.id] = p })

  const cleanMatches = rawMatches.map((m) => ({
    id: m.id,
    date: (m.match_date || '').slice(0, 10),
    player1_id: m.player1_id,
    player2_id: m.player2_id,
    score1: Number(m.player1_frames || 0),
    score2: Number(m.player2_frames || 0),
    points1: m.player1_points !== null && m.player1_points !== undefined ? Number(m.player1_points) : undefined,
    points2: m.player2_points !== null && m.player2_points !== undefined ? Number(m.player2_points) : undefined,
    season: (m.season || 'Season 1').trim()
  }))

  // 3. Group matches by season and build exact per-season rosters!
  const seasonGroups = {}
  cleanMatches.forEach((m) => {
    if (!seasonGroups[m.season]) {
      seasonGroups[m.season] = { matches: [], playerIds: new Set(), minDate: m.date, maxDate: m.date }
    }
    const bucket = seasonGroups[m.season]
    bucket.matches.push(m)
    if (playerMap[m.player1_id]) bucket.playerIds.add(m.player1_id)
    if (playerMap[m.player2_id]) bucket.playerIds.add(m.player2_id)
    if (m.date && (!bucket.minDate || m.date < bucket.minDate)) bucket.minDate = m.date
    if (m.date && (!bucket.maxDate || m.date > bucket.maxDate)) bucket.maxDate = m.date
  })

  // Sort seasons newest-first (e.g. Season 4, Season 3, Season 1, ลีคเก่า)
  const sortedSeasonNames = Object.keys(seasonGroups).sort((a, b) => seasonSortKey(b) - seasonSortKey(a))
  const latestSeasonName = sortedSeasonNames[0] || 'Season 4'

  const playerByNameLower = {}
  cleanPlayers.forEach((p) => {
    playerByNameLower[p.name.trim().toLowerCase()] = p
  })

  const cleanSeasons = sortedSeasonNames.map((sName, idx) => {
    const info = seasonGroups[sName]
    const rosterIds = new Set(info.playerIds)

    // For Season 4 (and any season with approved REG_DATA), include approved registrants even with 0 matches played yet
    chesterRegistrations
      .filter((r) => r.season_name === sName && r.is_approved && r.player_name)
      .forEach((r) => {
        const matched = playerByNameLower[String(r.player_name).trim().toLowerCase()]
        if (matched) rosterIds.add(matched.id)
      })

    const roster = [...rosterIds]
      .map((pid) => {
        const p = playerMap[pid]
        return {
          playerId: p.id,
          group_name: p.group_name || 'A',
          handicap: p.handicap || '0'
        }
      })
      .sort((a, b) => (playerMap[a.playerId]?.name || '').localeCompare(playerMap[b.playerId]?.name || '', 'th'))

    return {
      id: `chester_s_${seasonSortKey(sName) || idx + 1}`,
      name: sName,
      status: idx === 0 ? 'active' : 'closed',
      startDate: info.minDate || '2026-01-01',
      closeDate: idx === 0 ? '' : (info.maxDate || ''),
      minMatchPct: 90,
      maxFrames: 3,
      scoringMode: 'chester_5pt',
      coinMode: 'reset',
      startingCoins: 100,
      roster,
      withdrawn: []
    }
  })

  // 4. Read today's appointments
  const today = new Date().toISOString().slice(0, 10)
  const { data: rawAppts } = await chesterDb
    .from('player_availability')
    .select('id, play_date, arrival_time, player_id')
    .gte('play_date', today)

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

  console.log(`\n✅ อ่านข้อมูล Chester ครบทุกซีซั่นสำเร็จ:`)
  console.log(`   - นักกีฬารวมทั้งหมด (Master): ${cleanPlayers.length} คน`)
  console.log(`   - ผลการแข่งขันรวมทั้งหมด: ${cleanMatches.length} แมตช์`)
  console.log(`   - แยกตามซีซั่น (${cleanSeasons.length} ซีซั่น):`)
  cleanSeasons.forEach((s) => {
    const mCount = seasonGroups[s.name]?.matches.length || 0
    console.log(`     • ${s.name} [${s.status === 'active' ? 'กำลังแข่ง' : 'ปิดแล้ว'}]: นักกีฬา ${s.roster.length} คน | ${mCount} แมตช์ (${s.startDate} ~ ${s.closeDate || 'ปัจจุบัน'})`)
  })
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
    subtitle: `${latestSeasonName} • Multi-Season Cloud`,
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

  const latestRosterFirst = cleanSeasons[0]?.roster || []
  const firstP1 = playerMap[latestRosterFirst[0]?.playerId]?.name || cleanPlayers[0]?.name || 'P1'
  const firstP2 = playerMap[latestRosterFirst[1]?.playerId]?.name || cleanPlayers[1]?.name || 'P2'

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
    seasons: cleanSeasons,
    fixture_handicaps: {},
    knockout_draw: null,
    live_match: { tableNo: 'Table 1', p1Name: firstP1, p2Name: firstP2, p1Frames: 0, p2Frames: 0, p1Break: 0, p2Break: 0, bestOf: 5 },
    line_bot: { enabled: false, botName: 'น้องหงษ์ (รอเชื่อมต่อ)', channelConfigured: false, webhookUrl: '/api/webhook?league=chester' },
    updated_at: new Date().toISOString()
  })
  if (upBucketErr) throw new Error('อัปโหลดข้อมูลเข้า league_buckets ไม่สำเร็จ: ' + upBucketErr.message)

  console.log(`\n🎉 คัดลอกข้อมูล Chester ครบทั้ง ${cleanSeasons.length} ซีซั่น (${cleanMatches.length} แมตช์) ขึ้น Supabase ใหม่ (/chester) สำเร็จ 100%!`)
  console.log('👉 เปิดทดสอบได้ที่: /chester (Admin: admin@chester.club / รหัส 1234)')
}

main().catch((err) => {
  console.error('❌ Error:', err.message)
  process.exit(1)
})
