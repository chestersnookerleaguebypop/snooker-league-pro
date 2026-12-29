import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import {
  getLeagueBySlug,
  getLeagueData,
  saveLeagueConfig,
  saveLeagueData,
  isCloudMode,
  fetchCloudLeagueBundle
} from './dataAdapter'
import { applyThemeToDocument, resolveTheme } from './themeEngine'
import { resolveEffectiveFeatures } from './featureFlags'
import { getExpiryStatus } from './expiryGuard'

const LeagueContext = createContext(null)

const ADMIN_SESSION_PREFIX = 'slp_v1_admin_session_'

function pickDefaultSeasonName(seasons = []) {
  if (!Array.isArray(seasons) || seasons.length === 0) return ''
  const active = seasons.find((s) => s.status === 'active')
  return active ? active.name : seasons[0].name
}

export function LeagueProvider({ slug, children }) {
  const [league, setLeague] = useState(() => getLeagueBySlug(slug))
  const [leagueData, setLeagueData] = useState(() =>
    league ? getLeagueData(league.id) : null
  )
  const [selectedSeason, setSelectedSeason] = useState(() =>
    pickDefaultSeasonName(league ? getLeagueData(league.id)?.seasons : [])
  )
  const [isAdmin, setIsAdmin] = useState(() => {
    if (!league) return false
    return sessionStorage.getItem(`${ADMIN_SESSION_PREFIX}${league.id}`) === '1'
  })

  // Reload strictly isolated data whenever slug changes (and hydrate from Supabase Cloud when enabled)
  useEffect(() => {
    let active = true
    const found = getLeagueBySlug(slug)
    setLeague(found)
    if (found) {
      const localData = getLeagueData(found.id)
      setLeagueData(localData)
      setSelectedSeason(pickDefaultSeasonName(localData?.seasons))
      setIsAdmin(sessionStorage.getItem(`${ADMIN_SESSION_PREFIX}${found.id}`) === '1')
    } else {
      setLeagueData(null)
      setSelectedSeason('')
      setIsAdmin(false)
    }

    if (isCloudMode()) {
      fetchCloudLeagueBundle(slug)
        .then((bundle) => {
          if (!active || !bundle) return
          setLeague(bundle.league)
          setLeagueData(bundle.leagueData)
          setSelectedSeason(pickDefaultSeasonName(bundle.leagueData?.seasons))
          setIsAdmin(sessionStorage.getItem(`${ADMIN_SESSION_PREFIX}${bundle.league.id}`) === '1')
        })
        .catch((err) => console.error('Cloud hydrate error:', err))
    }

    return () => {
      active = false
    }
  }, [slug])

  // Apply White-Label theme & layout CSS variables in real-time
  const theme = useMemo(() => {
    if (!league) return resolveTheme({})
    return applyThemeToDocument(league.branding)
  }, [league])

  const features = useMemo(() => {
    if (!league) return resolveEffectiveFeatures('standard')
    return resolveEffectiveFeatures(league.packageId, league.featureOverrides)
  }, [league])

  const expiry = useMemo(() => {
    if (!league) return getExpiryStatus(null)
    return getExpiryStatus(league.expiresAt)
  }, [league])

  // Multi-Season derived views (strictly isolates players, matches, registrations, albums per season!)
  const seasons = useMemo(() => leagueData?.seasons || [], [leagueData])

  const activeSeasonObj = useMemo(() => {
    if (seasons.length === 0) return null
    return seasons.find((s) => s.name === selectedSeason) || seasons.find((s) => s.status === 'active') || seasons[0]
  }, [seasons, selectedSeason])

  const effectiveSeasonName = activeSeasonObj?.name || selectedSeason || ''

  const seasonPlayers = useMemo(() => {
    const allPlayers = leagueData?.players || []
    if (!activeSeasonObj || !Array.isArray(activeSeasonObj.roster)) {
      return allPlayers
    }
    const masterMap = {}
    allPlayers.forEach((p) => { masterMap[p.id] = p })
    return activeSeasonObj.roster
      .map((entry) => {
        const master = masterMap[entry.playerId]
        if (!master) return null
        return {
          ...master,
          group_name: entry.group_name ?? master.group_name,
          handicap: entry.handicap !== undefined && entry.handicap !== '' ? entry.handicap : master.handicap
        }
      })
      .filter(Boolean)
  }, [leagueData, activeSeasonObj])

  const seasonMatches = useMemo(() => {
    const allMatches = leagueData?.matches || []
    if (!effectiveSeasonName || seasons.length <= 1) return allMatches
    return allMatches.filter((m) => !m.season || m.season === effectiveSeasonName)
  }, [leagueData, effectiveSeasonName, seasons.length])

  const seasonRegistrations = useMemo(() => {
    const allRegs = leagueData?.registrations || []
    if (!effectiveSeasonName || seasons.length <= 1) return allRegs
    return allRegs.filter((r) => !r.season || r.season === effectiveSeasonName)
  }, [leagueData, effectiveSeasonName, seasons.length])

  const seasonAlbums = useMemo(() => {
    const allAlbums = leagueData?.albums || []
    if (!effectiveSeasonName || seasons.length <= 1) return allAlbums
    return allAlbums.filter((a) => !a.season || a.season === effectiveSeasonName)
  }, [leagueData, effectiveSeasonName, seasons.length])

  const updateLeague = useCallback((updater) => {
    setLeague((prev) => {
      if (!prev) return prev
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }
      saveLeagueConfig(next)
      return next
    })
  }, [])

  const updateLeagueData = useCallback(
    (updater) => {
      if (!league) return
      setLeagueData((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }
        saveLeagueData(league.id, next)
        return next
      })
    },
    [league]
  )

  const loginAdmin = useCallback(
    (email, password) => {
      if (!league) return { ok: false, message: 'ไม่พบลีคนี้' }
      if (
        email.trim().toLowerCase() === (league.adminEmail || '').toLowerCase() &&
        password === (league.adminPass || '1234')
      ) {
        sessionStorage.setItem(`${ADMIN_SESSION_PREFIX}${league.id}`, '1')
        setIsAdmin(true)
        return { ok: true }
      }
      return { ok: false, message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' }
    },
    [league]
  )

  const logoutAdmin = useCallback(() => {
    if (league) {
      sessionStorage.removeItem(`${ADMIN_SESSION_PREFIX}${league.id}`)
    }
    setIsAdmin(false)
  }, [league])

  const value = {
    league,
    leagueData,
    theme,
    features,
    expiry,
    isAdmin,
    seasons,
    selectedSeason: effectiveSeasonName,
    setSelectedSeason,
    activeSeasonObj,
    seasonPlayers,
    seasonMatches,
    seasonRegistrations,
    seasonAlbums,
    updateLeague,
    updateLeagueData,
    loginAdmin,
    logoutAdmin
  }

  return <LeagueContext.Provider value={value}>{children}</LeagueContext.Provider>
}

export function useLeague() {
  return useContext(LeagueContext)
}
