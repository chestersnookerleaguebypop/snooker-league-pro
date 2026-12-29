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

export function LeagueProvider({ slug, children }) {
  const [league, setLeague] = useState(() => getLeagueBySlug(slug))
  const [leagueData, setLeagueData] = useState(() =>
    league ? getLeagueData(league.id) : null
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
      setLeagueData(getLeagueData(found.id))
      setIsAdmin(sessionStorage.getItem(`${ADMIN_SESSION_PREFIX}${found.id}`) === '1')
    } else {
      setLeagueData(null)
      setIsAdmin(false)
    }

    if (isCloudMode()) {
      fetchCloudLeagueBundle(slug)
        .then((bundle) => {
          if (!active || !bundle) return
          setLeague(bundle.league)
          setLeagueData(bundle.leagueData)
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
