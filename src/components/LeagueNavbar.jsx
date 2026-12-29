import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Container, Badge, Form } from 'react-bootstrap'
import {
  Trophy, Calendar, FileText, Clock, Images, Coins, Award, Radio,
  Settings, Lock, Dices, Users, ChevronDown, ChevronUp
} from 'lucide-react'
import { useLeague } from '../core/leagueContext'
import { useLang } from '../core/i18n'
import { APP_VERSION } from '../core/version'
import ClubLogo from '../modules/branding/ClubLogo'

export default function LeagueNavbar() {
  const { league, features, isAdmin, seasons, selectedSeason, setSelectedSeason } = useLeague()
  const { lang, setLang, t } = useLang()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Auto-close mobile menu when route changes
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location.pathname])

  if (!league) return null
  const base = `/${league.slug}`

  const navItems = [
    { path: base, label: t('leaderboard'), icon: <Trophy size={15} />, show: true, exact: true },
    { path: `${base}/schedule`, label: t('schedule'), icon: <Calendar size={15} />, show: features.schedule },
    { path: `${base}/daily`, label: t('daily'), icon: <FileText size={15} />, show: features.dailySummary },
    { path: `${base}/appointments`, label: t('appointments'), icon: <Clock size={15} />, show: features.appointments },
    { path: `${base}/albums`, label: t('albums'), icon: <Images size={15} />, show: features.albums },
    { path: `${base}/special`, label: t('special'), icon: <Coins size={15} />, show: features.coins },
    { path: `${base}/stats`, label: t('stats'), icon: <Users size={15} />, show: true },
    { path: `${base}/hof`, label: t('hof'), icon: <Award size={15} />, show: true },
    { path: `${base}/draw`, label: 'จับฉลากสด', icon: <Dices size={15} />, show: isAdmin && features.liveDraw },
    { path: `${base}/live`, label: t('live'), icon: <Radio size={15} />, show: features.liveScore }
  ].filter((item) => item.show)

  const isItemActive = (item) =>
    item.exact
      ? location.pathname === item.path || location.pathname === `${item.path}/`
      : location.pathname.startsWith(item.path)

  const currentItem = navItems.find(isItemActive) || navItems[0]

  return (
    <header className="slp-navbar">
      <Container style={{ maxWidth: 1080 }} className="py-2">
        {/* Top Row: Club Logo + Name + Controls */}
        <div className="d-flex justify-content-between align-items-center gap-2">
          <Link to={base} className="d-flex align-items-center gap-2 text-decoration-none" style={{ minWidth: 0 }}>
            <ClubLogo logoUrl={features.customBranding ? league.branding?.logoUrl : ''} clubName={league.name} variant="navbar" />
            <div style={{ minWidth: 0 }}>
              <div className="fw-bold text-truncate d-flex align-items-center gap-1" style={{ fontSize: '0.98rem', lineHeight: 1.15 }}>
                <span className="text-truncate">{league.name}</span>
                <Badge bg="secondary" style={{ fontSize: '0.62rem' }}>v{APP_VERSION}</Badge>
              </div>
              <div className="slp-muted text-truncate" style={{ fontSize: '0.72rem' }}>
                {selectedSeason || league.subtitle}
              </div>
            </div>
          </Link>

          <div className="d-flex align-items-center gap-2 flex-shrink-0">
            {seasons.length > 1 && (
              <Form.Select
                size="sm"
                className="slp-select py-1"
                style={{ width: 'auto', maxWidth: 135, fontSize: '0.74rem', height: 30 }}
                value={selectedSeason}
                onChange={(e) => setSelectedSeason(e.target.value)}
                title="เลือกซีซั่นที่ต้องการดู"
              >
                {seasons.map((s) => (
                  <option key={s.id || s.name} value={s.name}>
                    {s.status === 'active' ? `🏆 ${s.name}` : `📁 ${s.name}`}
                  </option>
                ))}
              </Form.Select>
            )}
            {features.bilingual && (
              <button
                type="button"
                className="btn btn-sm slp-btn-outline py-1 px-2"
                style={{ fontSize: '0.74rem' }}
                onClick={() => setLang(lang === 'th' ? 'en' : 'th')}
              >
                {lang === 'th' ? 'EN' : 'TH'}
              </button>
            )}
            <Link
              to={isAdmin ? `${base}/admin` : `${base}/login`}
              className="btn btn-sm slp-btn-primary py-1 px-2 px-sm-3 d-inline-flex align-items-center gap-1"
              style={{ fontSize: '0.78rem' }}
            >
              {isAdmin ? <Settings size={14} /> : <Lock size={13} />}
              <span>{isAdmin ? t('admin') : 'Admin'}</span>
            </Link>
          </div>
        </div>

        {/* MOBILE NAVIGATION (<768px): Single Current-Page Dropdown Button -> Full 2-Col Grid */}
        <div className="d-md-none mt-2 pt-1">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="w-100 d-flex justify-content-between align-items-center px-3 py-2"
            style={{
              background: 'var(--slp-surface-alt)',
              color: 'var(--slp-text)',
              border: mobileMenuOpen ? '1.5px solid var(--slp-primary)' : '1px solid var(--slp-border)',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.9rem'
            }}
          >
            <span className="d-inline-flex align-items-center gap-2">
              <span className="slp-primary-text d-inline-flex">{currentItem?.icon}</span>
              <span>{currentItem?.label}</span>
            </span>
            <span className="d-inline-flex align-items-center gap-2">
              <span className="small slp-muted fw-normal" style={{ fontSize: '0.74rem' }}>
                เมนูทั้งหมด ({navItems.length})
              </span>
              {mobileMenuOpen ? <ChevronUp size={18} className="slp-primary-text" /> : <ChevronDown size={18} className="slp-muted" />}
            </span>
          </button>

          {mobileMenuOpen && (
            <div
              className="mt-2 p-2"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: '8px',
                background: 'var(--slp-bg)',
                border: '1px solid var(--slp-border)',
                borderRadius: '12px'
              }}
            >
              {navItems.map((item) => {
                const active = isItemActive(item)
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className="d-flex align-items-center gap-2 px-2 py-2 text-decoration-none"
                    style={{
                      borderRadius: '10px',
                      fontSize: '0.84rem',
                      fontWeight: active ? 700 : 600,
                      background: active ? 'var(--slp-primary)' : 'var(--slp-surface)',
                      color: active ? '#09090b' : 'var(--slp-text)',
                      border: active ? '1px solid var(--slp-primary)' : '1px solid var(--slp-border)'
                    }}
                  >
                    <span className="d-inline-flex flex-shrink-0">{item.icon}</span>
                    <span className="text-truncate">{item.label}</span>
                  </Link>
                )
              })}
            </div>
          )}
        </div>

        {/* DESKTOP NAVIGATION (>=768px): Clean Wrapped/Horizontal Pills */}
        <nav className="d-none d-md-flex flex-wrap gap-2 mt-2 pt-1">
          {navItems.map((item) => {
            const active = isItemActive(item)
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`slp-tab-pill ${active ? 'active' : ''}`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </Container>
    </header>
  )
}
