import { BrowserRouter, Routes, Route, Navigate, useParams, Link } from 'react-router-dom'
import { Container } from 'react-bootstrap'
import { Toaster } from 'react-hot-toast'
import { LanguageProvider } from './core/i18n'
import { LeagueProvider, useLeague } from './core/leagueContext'
import LeagueNavbar from './components/LeagueNavbar'
import LeaderboardPage from './modules/leaderboard/LeaderboardPage'
import LeagueLoginPage from './modules/auth/LeagueLoginPage'
import LeagueAdminHub from './modules/auth/LeagueAdminHub'
import SuperAdminPage from './modules/superAdmin/SuperAdminPage'
import DemoToolbar from './modules/demoToolbar/DemoToolbar'
import ShowcaseHub from './modules/demoToolbar/ShowcaseHub'
import SpecialMatchesPage from './modules/coins/SpecialMatchesPage'
import PlayerStatsPage from './modules/players/PlayerStatsPage'
import HallOfFamePage from './modules/players/HallOfFamePage'
import SchedulePage from './modules/schedule/SchedulePage'
import DailySummaryPage from './modules/dailySummary/DailySummaryPage'
import AppointmentsPage from './modules/appointments/AppointmentsPage'
import MatchAlbumsPage from './modules/matches/MatchAlbumsPage'
import LiveScorePage from './modules/liveScore/LiveScorePage'
import LiveDrawPage from './modules/liveDraw/LiveDrawPage'

const APP_MODE = import.meta.env.VITE_APP_MODE || 'multi'
const DEFAULT_SLUG = import.meta.env.VITE_DEFAULT_LEAGUE_SLUG || 'demo-pro'

function LeagueShell() {
  const { league } = useLeague()

  if (!league) {
    return (
      <div className="slp-shell d-flex align-items-center justify-content-center p-4">
        <div className="slp-card p-4 text-center" style={{ maxWidth: 420 }}>
          <h4 className="fw-bold mb-2">ไม่พบลีคที่ต้องการ</h4>
          <p className="small slp-muted mb-3">กรุณาตรวจสอบลิงก์ของโต๊ะสนุกเกอร์อีกครั้ง</p>
          <Link to="/" className="btn slp-btn-primary">กลับหน้าหลัก</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="slp-shell">
      <LeagueNavbar />
      <Container style={{ maxWidth: 1080 }} className="py-3 py-md-4">
        <Routes>
          <Route index element={<LeaderboardPage />} />
          <Route path="players" element={<Navigate to={`/${league.slug}/stats`} replace />} />
          <Route path="login" element={<LeagueLoginPage />} />
          <Route path="admin" element={<LeagueAdminHub />} />
          <Route path="schedule" element={<SchedulePage />} />
          <Route path="daily" element={<DailySummaryPage />} />
          <Route path="appointments" element={<AppointmentsPage />} />
          <Route path="albums" element={<MatchAlbumsPage />} />
          <Route path="special" element={<SpecialMatchesPage />} />
          <Route path="stats" element={<PlayerStatsPage />} />
          <Route path="hof" element={<HallOfFamePage />} />
          <Route path="draw" element={<LiveDrawPage />} />
          <Route path="live" element={<LiveScorePage />} />
          <Route path="*" element={<Navigate to={`/${league.slug}`} replace />} />
        </Routes>
      </Container>
      <DemoToolbar />
    </div>
  )
}

function TenantRouteWrapper() {
  const { slug } = useParams()
  return (
    <LeagueProvider slug={slug}>
      <LeagueShell />
    </LeagueProvider>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Toaster position="top-center" toastOptions={{ duration: 3200 }} />
        <Routes>
          <Route
            path="/"
            element={
              APP_MODE === 'single' ? (
                <Navigate to={`/${DEFAULT_SLUG}`} replace />
              ) : (
                <ShowcaseHub />
              )
            }
          />
          {APP_MODE !== 'single' && <Route path="/super-admin" element={<SuperAdminPage />} />}
          <Route path="/:slug/*" element={<TenantRouteWrapper />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  )
}
