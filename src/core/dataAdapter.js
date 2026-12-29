import { INITIAL_LEAGUES, INITIAL_LEAGUE_DATA, SAMPLE_10_AVATARS } from '../data/demoSeeds'
import { supabase, isCloudMode } from './supabaseClient'

export { isCloudMode }

const REGISTRY_KEY = 'slp_v1_leagues_registry'
const DATA_PREFIX = 'slp_v1_league_data_'
const SCHEMA_VERSION_KEY = 'slp_v1_schema_ver'
const CURRENT_SCHEMA_VER = '1.4.4'

function safeParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function emptyBucket(slug) {
  return {
    players: [],
    matches: [],
    specialMatches: [],
    coinLogs: [],
    appointments: [],
    albums: [],
    registrations: [],
    finance: {
      entryFee: 500,
      depositFee: 300,
      prizes: [],
      transactions: []
    },
    seasons: [
      {
        id: `sea_${Date.now().toString(36)}`,
        name: 'Season 1',
        status: 'active',
        startDate: new Date().toISOString().slice(0, 10),
        closeDate: '',
        minMatchPct: 90,
        withdrawn: []
      }
    ],
    liveMatch: {
      tableNo: 'Table 1',
      p1Name: 'Player 1',
      p2Name: 'Player 2',
      p1Frames: 0,
      p2Frames: 0,
      p1Break: 0,
      p2Break: 0,
      bestOf: 5
    },
    lineBot: {
      enabled: false,
      botName: '',
      channelConfigured: false,
      webhookUrl: `/api/webhook?league=${slug}`
    }
  }
}

/**
 * Ensures initial isolated demo leagues exist in localStorage.
 * Each league's operational data is stored under its own isolated key:
 *   slp_v1_league_data_<leagueId>
 * Zero overlap or shared rows between leagues.
 */
export function ensureInitialized() {
  const existing = safeParse(localStorage.getItem(REGISTRY_KEY), null)
  const savedVer = localStorage.getItem(SCHEMA_VERSION_KEY)

  if (!existing || !Array.isArray(existing) || existing.length === 0) {
    localStorage.setItem(REGISTRY_KEY, JSON.stringify(INITIAL_LEAGUES))
    Object.entries(INITIAL_LEAGUE_DATA).forEach(([leagueId, payload]) => {
      localStorage.setItem(`${DATA_PREFIX}${leagueId}`, JSON.stringify(payload))
    })
    localStorage.setItem(SCHEMA_VERSION_KEY, CURRENT_SCHEMA_VER)
    return
  }

  // Non-destructive upgrade for demo buckets (adds missing fields & new demo leagues without wiping user edits)
  if (savedVer !== CURRENT_SCHEMA_VER) {
    // Ensure any newly added seed league (like demo-32) is present in registry
    let registryChanged = false
    INITIAL_LEAGUES.forEach((seedLeague) => {
      if (!existing.some((l) => l.id === seedLeague.id)) {
        existing.push(seedLeague)
        if (INITIAL_LEAGUE_DATA[seedLeague.id]) {
          localStorage.setItem(`${DATA_PREFIX}${seedLeague.id}`, JSON.stringify(INITIAL_LEAGUE_DATA[seedLeague.id]))
        }
        registryChanged = true
      }
    })
    if (registryChanged) {
      localStorage.setItem(REGISTRY_KEY, JSON.stringify(existing))
    }

    existing.forEach((l) => {
      const current = safeParse(localStorage.getItem(`${DATA_PREFIX}${l.id}`), {})
      const seed = INITIAL_LEAGUE_DATA[l.id] || emptyBucket(l.slug)
      const upgraded = {
        ...seed,
        ...current,
        appointments: current.appointments || seed.appointments || [],
        coinLogs: current.coinLogs || seed.coinLogs || [],
        albums: current.albums || seed.albums || [],
        registrations: current.registrations || seed.registrations || [],
        finance: current.finance || seed.finance || { entryFee: 500, depositFee: 300, prizes: [], transactions: [] },
        seasons: current.seasons || seed.seasons || [],
        liveMatch: current.liveMatch || seed.liveMatch
      }
      // Upgrade legacy specialMatches without bets array
      if (Array.isArray(upgraded.specialMatches)) {
        upgraded.specialMatches = upgraded.specialMatches.map((sm) => ({
          ...sm,
          bets: Array.isArray(sm.bets) ? sm.bets : (seed.specialMatches?.[0]?.bets || [])
        }))
      }
      // Backfill 10 sample avatars on demo-32 players if not yet set
      if (l.id === 'league_bkk32_04' && Array.isArray(upgraded.players)) {
        upgraded.players = upgraded.players.map((p, idx) =>
          idx < 10 && !p.avatarUrl ? { ...p, avatarUrl: SAMPLE_10_AVATARS[idx] } : p
        )
      }
      localStorage.setItem(`${DATA_PREFIX}${l.id}`, JSON.stringify(upgraded))
    })
    localStorage.setItem(SCHEMA_VERSION_KEY, CURRENT_SCHEMA_VER)
  }
}

export function resetAllDemoData() {
  const existing = safeParse(localStorage.getItem(REGISTRY_KEY), [])
  existing.forEach((l) => {
    localStorage.removeItem(`${DATA_PREFIX}${l.id}`)
  })
  localStorage.removeItem(REGISTRY_KEY)
  localStorage.removeItem(SCHEMA_VERSION_KEY)
  ensureInitialized()
}

export function listLeagues() {
  ensureInitialized()
  return safeParse(localStorage.getItem(REGISTRY_KEY), [])
}

export function getLeagueBySlug(slug) {
  const all = listLeagues()
  return all.find((l) => l.slug === slug) || null
}

export function saveLeagueConfig(updatedLeague) {
  const all = listLeagues()
  const idx = all.findIndex((l) => l.id === updatedLeague.id)
  if (idx >= 0) {
    all[idx] = updatedLeague
  } else {
    all.push(updatedLeague)
  }
  localStorage.setItem(REGISTRY_KEY, JSON.stringify(all))
  if (isCloudMode() && supabase) {
    syncLeagueConfigToCloud(updatedLeague).catch((err) => console.error('Cloud league save error:', err))
  }
  return updatedLeague
}

export function createNewLeague({ name, slug, subtitle, packageId = 'standard', expiresAt }) {
  const cleanSlug = String(slug || '')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

  const all = listLeagues()
  if (!cleanSlug) throw new Error('กรุณาระบุ URL Slug')
  if (all.some((l) => l.slug === cleanSlug)) throw new Error('URL Slug นี้ถูกใช้งานแล้ว')

  const id = `league_${cleanSlug}_${Date.now().toString(36)}`
  const newLeague = {
    id,
    slug: cleanSlug,
    name: name.trim(),
    subtitle: subtitle?.trim() || 'Season 1',
    packageId,
    featureOverrides: {},
    expiresAt: expiresAt || '',
    adminEmail: `admin@${cleanSlug}.club`,
    adminPass: '1234',
    branding: {
      logoUrl: '',
      themePreset: 'classic_snooker',
      layoutStyle: 'classic',
      useCustomColors: false,
      customColors: {
        bg: '#061a12',
        surface: '#0c291d',
        primary: '#10b981',
        accent: '#facc15'
      }
    },
    createdAt: new Date().toISOString().slice(0, 10)
  }

  all.push(newLeague)
  localStorage.setItem(REGISTRY_KEY, JSON.stringify(all))

  // Create strictly isolated empty data bucket for this league
  const initialBucket = emptyBucket(cleanSlug)
  localStorage.setItem(`${DATA_PREFIX}${id}`, JSON.stringify(initialBucket))

  // Immediately persist both league config and empty bucket to Supabase Cloud (prevents 409 FK conflict!)
  if (isCloudMode() && supabase) {
    syncLeagueConfigToCloud(newLeague)
      .then(() => syncLeagueDataToCloud(id, initialBucket))
      .catch((err) => console.error('Cloud create league sync error:', err))
  }

  return newLeague
}

export function getLeagueData(leagueId) {
  ensureInitialized()
  return safeParse(localStorage.getItem(`${DATA_PREFIX}${leagueId}`), emptyBucket('league'))
}

export function saveLeagueData(leagueId, data) {
  localStorage.setItem(`${DATA_PREFIX}${leagueId}`, JSON.stringify(data))
  if (isCloudMode() && supabase) {
    syncLeagueDataToCloud(leagueId, data).catch((err) => console.error('Cloud bucket save error:', err))
  }
  return data
}

export function deleteLeagueById(leagueId) {
  const all = listLeagues().filter((l) => l.id !== leagueId)
  localStorage.setItem(REGISTRY_KEY, JSON.stringify(all))
  localStorage.removeItem(`${DATA_PREFIX}${leagueId}`)
  if (isCloudMode() && supabase) {
    supabase.from('leagues').delete().eq('id', leagueId).then(({ error }) => {
      if (error) console.error('Cloud delete league error:', error)
    })
  }
  return all
}

// ============================================================================
// Phase 4 — Supabase Cloud Multi-Tenant Sync Helpers
// ============================================================================

function mapCloudRowToLeague(row) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    subtitle: row.subtitle || '',
    packageId: row.package_id || 'standard',
    featureOverrides: row.feature_overrides || {},
    expiresAt: row.expires_at || '',
    adminEmail: row.admin_email || '',
    adminPass: row.admin_pass || '1234',
    subscriptionPrice: row.subscription_price ?? 590,
    branding: row.branding || {},
    createdAt: row.created_at ? String(row.created_at).slice(0, 10) : ''
  }
}

function mapCloudRowToBucket(row, slug) {
  const base = emptyBucket(slug)
  if (!row) return base
  return {
    ...base,
    players: row.players || [],
    matches: row.matches || [],
    specialMatches: row.special_matches || [],
    coinLogs: row.coin_logs || [],
    appointments: row.appointments || [],
    albums: row.albums || [],
    registrations: row.registrations || [],
    finance: row.finance || base.finance,
    seasons: row.seasons || base.seasons,
    fixtureHandicaps: row.fixture_handicaps || {},
    knockoutDraw: row.knockout_draw || null,
    liveMatch: row.live_match || base.liveMatch,
    lineBot: row.line_bot || base.lineBot
  }
}

export async function syncLeagueConfigToCloud(league) {
  if (!isCloudMode() || !supabase) return
  const { error } = await supabase.from('leagues').upsert(
    {
      id: league.id,
      slug: league.slug,
      name: league.name,
      subtitle: league.subtitle || '',
      package_id: league.packageId || 'standard',
      feature_overrides: league.featureOverrides || {},
      expires_at: league.expiresAt || '',
      admin_email: league.adminEmail || '',
      admin_pass: league.adminPass || '1234',
      subscription_price: league.subscriptionPrice ?? 590,
      branding: league.branding || {},
      updated_at: new Date().toISOString()
    },
    { onConflict: 'id' }
  )
  if (error) throw error
}

export async function syncLeagueDataToCloud(leagueId, data) {
  if (!isCloudMode() || !supabase) return
  const payload = {
    league_id: leagueId,
    players: data.players || [],
    matches: data.matches || [],
    special_matches: data.specialMatches || [],
    coin_logs: data.coinLogs || [],
    appointments: data.appointments || [],
    albums: data.albums || [],
    registrations: data.registrations || [],
    finance: data.finance || { entryFee: 500, depositFee: 300, prizes: [], transactions: [] },
    seasons: data.seasons || [],
    fixture_handicaps: data.fixtureHandicaps || {},
    knockout_draw: data.knockoutDraw || null,
    live_match: data.liveMatch || {},
    line_bot: data.lineBot || {},
    updated_at: new Date().toISOString()
  }
  const { error } = await supabase.from('league_buckets').upsert(payload, { onConflict: 'league_id' })
  if (error) {
    // Auto-heal FK conflict (409 / 23503) if parent league row wasn't created in Cloud yet
    if (error.code === '23503' || String(error.message || '').toLowerCase().includes('foreign key')) {
      const localLeague = listLeagues().find((l) => l.id === leagueId)
      if (localLeague) {
        await syncLeagueConfigToCloud(localLeague)
        const { error: retryErr } = await supabase.from('league_buckets').upsert(payload, { onConflict: 'league_id' })
        if (!retryErr) return
        throw retryErr
      }
    }
    throw error
  }
}

export async function fetchCloudLeagueBundle(slug) {
  if (!isCloudMode() || !supabase) return null
  const { data: leagueRow, error } = await supabase
    .from('leagues')
    .select('*')
    .eq('slug', slug)
    .maybeSingle()
  if (error || !leagueRow) return null

  const league = mapCloudRowToLeague(leagueRow)
  const { data: bucketRow } = await supabase
    .from('league_buckets')
    .select('*')
    .eq('league_id', league.id)
    .maybeSingle()
  const leagueData = mapCloudRowToBucket(bucketRow, league.slug)

  // Update local cache
  const all = listLeagues()
  const idx = all.findIndex((l) => l.id === league.id)
  if (idx >= 0) all[idx] = league
  else all.push(league)
  localStorage.setItem(REGISTRY_KEY, JSON.stringify(all))
  localStorage.setItem(`${DATA_PREFIX}${league.id}`, JSON.stringify(leagueData))

  return { league, leagueData }
}

export async function fetchCloudLeaguesList() {
  if (!isCloudMode() || !supabase) return listLeagues()
  const { data, error } = await supabase
    .from('leagues')
    .select('*')
    .order('created_at', { ascending: true })
  if (error || !data) return listLeagues()
  const mapped = data.map(mapCloudRowToLeague)
  localStorage.setItem(REGISTRY_KEY, JSON.stringify(mapped))
  return mapped
}


