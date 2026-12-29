import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Badge, Modal, Row, Col, Form } from 'react-bootstrap'
import { Trophy, Share2, Coins, Sparkles, Download, UserPlus, Search, Copy, FileText } from 'lucide-react'
import html2canvas from 'html2canvas'
import toast from 'react-hot-toast'
import { useLeague } from '../../core/leagueContext'
import { useLang } from '../../core/i18n'
import { computeStandings } from '../../core/rule15'
import { copyTextReliable, copyOrShareElementImage } from '../../utils/sharePosterHelper'
import ClubLogo from '../branding/ClubLogo'
import PlayerAvatar from '../players/PlayerAvatar'

function getRankStyle(rank) {
  if (rank === 1) return { background: '#facc15', color: '#09090b', label: '🥇 1' }
  if (rank === 2) return { background: '#e2e8f0', color: '#0f172a', label: '🥈 2' }
  if (rank === 3) return { background: '#f97316', color: '#ffffff', label: '🥉 3' }
  if (rank === 4) return { background: '#38bdf8', color: '#09090b', label: '4' }
  if (rank === 5) return { background: '#10b981', color: '#09090b', label: '5' }
  return { background: 'var(--slp-surface-alt)', color: 'var(--slp-text)', label: String(rank) }
}

export default function LeaderboardPage() {
  const { league, leagueData, theme, features, isAdmin, seasonPlayers, seasonMatches, selectedSeason, activeSeasonObj } = useLeague()
  const { t } = useLang()
  const [groupFilter, setGroupFilter] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [showPoster, setShowPoster] = useState(false)
  const [posterScope, setPosterScope] = useState('top10') // 'top10' | 'all' | 'coins'
  const [posterShowCoins, setPosterShowCoins] = useState(true)
  const [exporting, setExporting] = useState(false)
  const posterRef = useRef(null)

  const players = seasonPlayers || []
  const matches = seasonMatches || []
  const openSpecialMatch = (leagueData?.specialMatches || []).find((m) => m.status === 'open') || null
  const openSpecialPool = openSpecialMatch
    ? (openSpecialMatch.bets || []).reduce((acc, b) => acc + Number(b.amount || 0), 0)
    : 0

  const groups = useMemo(() => {
    const set = new Set(players.map((p) => p.group_name).filter(Boolean))
    return ['ALL', ...Array.from(set).sort()]
  }, [players])

  const standings = useMemo(() => {
    const list = computeStandings(players, matches, groupFilter, {
      scoringMode: activeSeasonObj?.scoringMode || 'win3',
      maxFrames: activeSeasonObj?.maxFrames || 3
    })
    const q = searchQuery.trim().toLowerCase()
    if (!q) return list
    return list.filter(
      (p) =>
        (p.name || '').toLowerCase().includes(q) ||
        (p.short_code || '').toLowerCase().includes(q)
    )
  }, [players, matches, groupFilter, searchQuery, activeSeasonObj?.scoringMode, activeSeasonObj?.maxFrames])

  if (!league) return null

  const handleDownloadPoster = async () => {
    if (!posterRef.current) return
    setExporting(true)
    try {
      const canvas = await html2canvas(posterRef.current, {
        scale: 2,
        backgroundColor: theme.colors.bg,
        useCORS: true
      })
      const a = document.createElement('a')
      const suffix = posterScope === 'all' ? 'all' : posterScope === 'coins' ? 'coins' : 'top10'
      a.download = `${league.slug}-leaderboard-${suffix}.png`
      a.href = canvas.toDataURL('image/png')
      a.click()
      toast.success('บันทึกรูปโปสเตอร์ติดโลโก้ร้านเรียบร้อย!')
    } catch {
      toast.error('ไม่สามารถสร้างรูปได้')
    } finally {
      setExporting(false)
    }
  }

  const handleCopyPosterText = () => {
    const titleStr =
      posterScope === 'coins'
        ? `🪙 อันดับคอยน์ ${league.name}`
        : posterScope === 'all'
        ? `🏆 ตารางคะแนนทั้งหมด ${league.name}`
        : `🏆 Top 10 ตารางคะแนน ${league.name}`
    const lines = [
      `${titleStr}${groupFilter !== 'ALL' ? ` (สาย ${groupFilter})` : ''}`,
      '---------------------------',
      ...posterRows.map((p, idx) => {
        if (posterScope === 'coins') {
          return `#${idx + 1} ${p.name} — 🪙 ${p.coins || 0} Coins`
        }
        const coinTxt = features.coins && posterShowCoins ? ` | 🪙 ${p.coins || 0}` : ''
        return `#${p.rank} ${p.name} (${p.won}W-${p.lost}L) — ${p.points} แต้ม${coinTxt}`
      })
    ]
    copyTextReliable(lines.join('\n'), '📝 คัดลอกข้อความตารางคะแนนเรียบร้อย! วางใน LINE ได้เลย')
  }

  const handleCopyPosterImage = async () => {
    if (!posterRef.current) return
    setExporting(true)
    try {
      const suffix = posterScope === 'all' ? 'all' : posterScope === 'coins' ? 'coins' : 'top10'
      await copyOrShareElementImage(posterRef.current, `${league.slug}-leaderboard-${suffix}.png`, theme.colors.bg)
    } catch {
      toast.error('ไม่สามารถคัดลอกรูปได้ (แนะนำใช้ปุ่มดาวน์โหลด PNG)')
    } finally {
      setExporting(false)
    }
  }

  const posterRows = useMemo(() => {
    if (posterScope === 'coins') {
      return [...standings].sort((a, b) => (b.coins || 0) - (a.coins || 0))
    }
    if (posterScope === 'all') return standings
    return standings.slice(0, 10)
  }, [standings, posterScope])

  const useTwoCols = posterRows.length > 12

  return (
    <div className="d-flex flex-column gap-3">
      {/* Compact Header with Small Logo (as requested: never too big on score page) */}
      <div className="slp-card p-3">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div className="d-flex align-items-center gap-2">
            <ClubLogo logoUrl={league.branding?.logoUrl} clubName={league.name} variant="leaderboard" />
            <div>
              <div className="fw-bold d-flex align-items-center gap-2" style={{ fontSize: '1.02rem', lineHeight: 1.2 }}>
                <span>{league.name}</span>
              </div>
              <div className="slp-muted" style={{ fontSize: '0.78rem' }}>
                {selectedSeason ? `${selectedSeason} • ` : ''}{league.subtitle || 'Official League Standings'}
              </div>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            {standings.length > 0 && (
              <Button size="sm" className="slp-btn-primary d-inline-flex align-items-center gap-1" onClick={() => setShowPoster(true)}>
                <Share2 size={14} /> <span className="d-none d-sm-inline">{t('shareTop10')}</span>
                <span className="d-sm-none">แชร์รูป</span>
              </Button>
            )}
          </div>
        </div>

        {/* Group Filter Pills + Player Search Box (great for 32-64 players!) */}
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-3">
          {groups.length > 1 && (
            <div className="slp-scroll-tabs">
              {groups.map((g) => (
                <button
                  key={g}
                  type="button"
                  className={`slp-tab-pill ${groupFilter === g ? 'active' : ''}`}
                  onClick={() => setGroupFilter(g)}
                >
                  {g === 'ALL' ? t('allGroups') : `${t('group')} ${g}`}
                </button>
              ))}
            </div>
          )}
          {players.length > 0 && (
            <div className="position-relative" style={{ minWidth: 190, flex: '1 1 190px', maxWidth: 280 }}>
              <Search size={14} className="slp-muted position-absolute" style={{ left: 10, top: '50%', transform: 'translateY(-50%)' }} />
              <Form.Control
                size="sm"
                className="slp-input ps-4"
                placeholder="ค้นหาชื่อนักกีฬา..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          )}
        </div>
      </div>

      {/* Special Match / Coin Highlight Banner (auto-hidden when Coins is OFF or all special matches are settled!) */}
      {features.coins && openSpecialMatch && (
        <div
          className="slp-card p-3 d-flex justify-content-between align-items-center flex-wrap gap-2"
          style={{ borderColor: 'var(--slp-accent)' }}
        >
          <div className="d-flex align-items-center gap-2">
            <Coins size={20} className="slp-accent-text" />
            <div>
              <div className="fw-bold small">
                🎯 {openSpecialMatch.title}
              </div>
              <div className="slp-muted" style={{ fontSize: '0.78rem' }}>
                {openSpecialMatch.player1} vs {openSpecialMatch.player2} • กองกลาง{' '}
                <strong className="slp-accent-text">{openSpecialPool.toLocaleString()} Coins</strong>
              </div>
            </div>
          </div>
          <Link to={`/${league.slug}/special`} className="btn btn-sm slp-btn-outline">
            เชียร์คอยน์ →
          </Link>
        </div>
      )}

      {/* AI Win Prediction Teaser (only when Advance / aiPredict is ON) */}
      {features.aiPredict && standings.length >= 2 && (
        <div className="slp-card-alt px-3 py-2 d-flex align-items-center justify-content-between flex-wrap gap-2">
          <div className="small d-flex align-items-center gap-2">
            <Sparkles size={16} className="slp-primary-text" />
            <span>
              <strong>AI Match Insights:</strong> {standings[0].name} โอกาสครองแชมป์{' '}
              <span className="slp-primary-text fw-bold">64%</span> vs {standings[1].name}{' '}
              <span className="slp-accent-text fw-bold">36%</span>
            </span>
          </div>
          <Badge bg="warning" text="dark">AI Advance</Badge>
        </div>
      )}

      {/* Empty State (for Blank Club Demo) */}
      {standings.length === 0 ? (
        <div className="slp-card p-4 p-md-5 text-center">
          <Trophy size={40} className="slp-muted mb-2" />
          <h5 className="fw-bold mb-1">{t('noDataYet')}</h5>
          <p className="small slp-muted mb-3">{t('emptyLeagueHint')}</p>
          <Link
            to={isAdmin ? `/${league.slug}/admin` : `/${league.slug}/login`}
            className="btn slp-btn-primary d-inline-flex align-items-center gap-2"
          >
            <UserPlus size={16} /> {isAdmin ? 'เข้าหน้า Admin เพิ่มนักกีฬา & โลโก้' : 'เข้าสู่ระบบ Admin เพื่อเริ่มต้นตั้งค่า'}
          </Link>
        </div>
      ) : theme.layout === 'broadcast' ? (
        /* LAYOUT 2: PRO BROADCAST (TV Scoreboard Style) */
        <div className="d-flex flex-column gap-2">
          {standings.map((p) => {
            const rs = getRankStyle(p.rank)
            return (
            <div
              key={p.id}
              className="slp-card p-2 p-sm-3 d-flex align-items-center justify-content-between gap-2"
              style={p.rank <= 5 ? { borderLeft: `4px solid ${rs.background}` } : undefined}
            >
              <div className="d-flex align-items-center gap-2 gap-sm-3" style={{ minWidth: 0 }}>
                <div
                  className="fw-bold d-flex align-items-center justify-content-center"
                  style={{
                    minWidth: 38,
                    height: 34,
                    padding: '0 6px',
                    borderRadius: 8,
                    background: rs.background,
                    color: rs.color,
                    fontSize: '0.84rem',
                    flexShrink: 0
                  }}
                >
                  {rs.label}
                </div>
                <div style={{ minWidth: 0 }}>
                  <Link
                    to={`/${league.slug}/stats?player=${p.id}`}
                    className="fw-bold text-truncate d-inline-flex align-items-center gap-2 flex-wrap"
                    style={{ color: 'var(--slp-text)' }}
                  >
                    {features.playerAvatar && <PlayerAvatar avatarUrl={p.avatarUrl} name={p.name} size={28} showPhoto={true} />}
                    <span className="text-truncate">{p.name}</span>
                    <Badge bg="secondary" style={{ fontSize: '0.68rem' }}>
                      {p.group_name}
                    </Badge>
                    <Badge bg="warning" text="dark" style={{ fontSize: '0.68rem' }}>
                      🎯 {p.handicap || '0'}
                    </Badge>
                  </Link>
                  <div className="slp-muted" style={{ fontSize: '0.74rem' }}>
                    แข่ง {p.played} • เหลือ {p.remainingMatches} ({p.completionPct}%) • ชนะ {p.won} • เฟรม {p.framesWon}-{p.framesLost}
                    {p.title ? ` • ${p.title}` : ''}
                  </div>
                </div>
              </div>

              <div className="d-flex align-items-center gap-2 gap-sm-3 text-end flex-shrink-0">
                {features.coins && (
                  <div>
                    <div className="slp-accent-text fw-bold small">🪙 {p.coins}</div>
                    <div className="slp-muted" style={{ fontSize: '0.65rem' }}>COINS</div>
                  </div>
                )}
                <div
                  className="px-2 px-sm-3 py-1 text-center"
                  style={{
                    background: 'var(--slp-surface-alt)',
                    borderRadius: 6,
                    minWidth: 52
                  }}
                >
                  <div className="fw-bold slp-primary-text" style={{ fontSize: '1.05rem', lineHeight: 1.1 }}>
                    {p.points}
                  </div>
                  <div className="slp-muted" style={{ fontSize: '0.62rem' }}>PTS</div>
                </div>
              </div>
            </div>
          )})}
        </div>
      ) : theme.layout === 'minimal' ? (
        /* LAYOUT 3: MINIMAL CLEAN (Card Grid) */
        <Row className="g-2 g-md-3">
          {standings.map((p) => {
            const rs = getRankStyle(p.rank)
            return (
            <Col key={p.id} xs={12} md={6}>
              <div
                className="slp-card p-3 h-100 d-flex justify-content-between align-items-center gap-2"
                style={p.rank <= 5 ? { borderLeft: `4px solid ${rs.background}` } : undefined}
              >
                <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
                  <div
                    className="fw-bold d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{
                      minWidth: 36,
                      height: 32,
                      padding: '0 6px',
                      borderRadius: 8,
                      background: rs.background,
                      color: rs.color,
                      fontSize: '0.82rem'
                    }}
                  >
                    {rs.label}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <Link
                      to={`/${league.slug}/stats?player=${p.id}`}
                      className="fw-bold text-truncate d-inline-flex align-items-center gap-1 flex-wrap"
                      style={{ color: 'var(--slp-text)' }}
                    >
                      <span>{p.name}</span>
                      <Badge bg="warning" text="dark" style={{ fontSize: '0.68rem' }}>🎯 {p.handicap || '0'}</Badge>
                    </Link>
                    <div className="small slp-muted">
                      สาย {p.group_name} • แข่ง {p.played} • เหลือ {p.remainingMatches} ({p.completionPct}%) • ชนะ {p.won}
                    </div>
                  </div>
                </div>
                <div className="text-end flex-shrink-0">
                  <div className="fw-bold" style={{ fontSize: '1.1rem' }}>
                    {p.points} <span className="small slp-muted">แต้ม</span>
                  </div>
                  {features.coins && (
                    <div className="small slp-accent-text fw-semibold">🪙 {p.coins}</div>
                  )}
                </div>
              </div>
            </Col>
          )})}
        </Row>
      ) : (
        /* LAYOUT 1: CLASSIC LEAGUE (Responsive Table) */
        <div className="slp-card p-2 p-sm-3">
          <div className="table-responsive">
            <table className="slp-table">
              <thead>
                <tr>
                  <th style={{ width: 52 }}>#</th>
                  <th>{t('player')}</th>
                  <th className="text-center">🎯 ต่อ</th>
                  <th className="text-center">{t('played')}</th>
                  <th className="text-center">เหลือ</th>
                  <th className="text-center">% แข่ง</th>
                  <th className="text-center">{t('won')}</th>
                  <th className="text-center d-none d-sm-table-cell">{t('frames')}</th>
                  <th className="text-center">{t('points')}</th>
                  {features.coins && <th className="text-end">{t('coins')}</th>}
                </tr>
              </thead>
              <tbody>
                {standings.map((p) => {
                  const rs = getRankStyle(p.rank)
                  return (
                  <tr
                    key={p.id}
                    style={p.rank <= 5 ? { background: `${rs.background}12` } : undefined}
                  >
                    <td>
                      <span
                        className="fw-bold d-inline-flex align-items-center justify-content-center"
                        style={{
                          minWidth: 32,
                          height: 26,
                          padding: '0 6px',
                          borderRadius: 7,
                          background: rs.background,
                          color: rs.color,
                          fontSize: '0.78rem'
                        }}
                      >
                        {rs.label}
                      </span>
                    </td>
                    <td>
                      <Link
                        to={`/${league.slug}/stats?player=${p.id}`}
                        className="fw-bold d-inline-flex align-items-center gap-2"
                        style={{ color: 'var(--slp-text)' }}
                      >
                        {features.playerAvatar && <PlayerAvatar avatarUrl={p.avatarUrl} name={p.name} size={26} showPhoto={true} />}
                        <span>{p.name}</span>
                        <span className="slp-muted fw-normal" style={{ fontSize: '0.75rem' }}>
                          ({p.group_name})
                        </span>
                      </Link>
                      {p.title && (
                        <div className="slp-muted" style={{ fontSize: '0.72rem' }}>
                          {p.title}
                        </div>
                      )}
                    </td>
                    <td className="text-center">
                      <Badge bg="warning" text="dark" style={{ fontSize: '0.72rem' }}>{p.handicap || '0'}</Badge>
                    </td>
                    <td className="text-center">{p.played}</td>
                    <td className="text-center">
                      <span className={p.remainingMatches === 0 ? 'text-success fw-bold' : 'slp-muted'}>
                        {p.remainingMatches}
                      </span>
                    </td>
                    <td className="text-center">
                      <Badge
                        bg={p.completionPct >= 90 ? 'success' : p.completionPct >= 60 ? 'info' : 'secondary'}
                        text={p.completionPct >= 60 && p.completionPct < 90 ? 'dark' : 'light'}
                        style={{ fontSize: '0.72rem' }}
                      >
                        {p.completionPct}%
                      </Badge>
                    </td>
                    <td className="text-center">{p.won}</td>
                    <td className="text-center d-none d-sm-table-cell">
                      {p.framesWon}-{p.framesLost}
                    </td>
                    <td className="text-center fw-bold slp-primary-text">{p.points}</td>
                    {features.coins && (
                      <td className="text-end fw-bold slp-accent-text">🪙 {p.coins}</td>
                    )}
                  </tr>
                )})}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Share Poster Modal (Top 10 / All Players / Coin Ranking + Club Logo!) */}
      <Modal show={showPoster} onHide={() => setShowPoster(false)} centered size={useTwoCols ? 'lg' : undefined}>
        <Modal.Header closeButton style={{ background: 'var(--slp-surface)', color: 'var(--slp-text)', borderColor: 'var(--slp-border)' }}>
          <Modal.Title className="fs-6 fw-bold">📸 โปสเตอร์แชร์คะแนน (ติดโลโก้ร้านอัตโนมัติ)</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ background: 'var(--slp-bg)', color: 'var(--slp-text)', maxHeight: '75vh', overflowY: 'auto' }}>
          {/* Poster Options */}
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
            <div className="d-flex gap-1 flex-wrap">
              <button
                type="button"
                className={`slp-tab-pill py-1 px-2 ${posterScope === 'top10' ? 'active' : ''}`}
                style={{ fontSize: '0.78rem' }}
                onClick={() => setPosterScope('top10')}
              >
                🏆 Top 10
              </button>
              <button
                type="button"
                className={`slp-tab-pill py-1 px-2 ${posterScope === 'all' ? 'active' : ''}`}
                style={{ fontSize: '0.78rem' }}
                onClick={() => setPosterScope('all')}
              >
                📋 ทั้งหมด ({standings.length} คน)
              </button>
              {features.coins && (
                <button
                  type="button"
                  className={`slp-tab-pill py-1 px-2 ${posterScope === 'coins' ? 'active' : ''}`}
                  style={{ fontSize: '0.78rem' }}
                  onClick={() => setPosterScope('coins')}
                >
                  🪙 อันดับคอยน์ ({standings.length} คน)
                </button>
              )}
            </div>

            {features.coins && posterScope !== 'coins' && (
              <Form.Check
                type="switch"
                id="poster-coin-switch"
                label={<span className="small">แสดงคอยน์ 🪙</span>}
                checked={posterShowCoins}
                onChange={(e) => setPosterShowCoins(e.target.checked)}
              />
            )}
          </div>

          <div
            ref={posterRef}
            className="p-3"
            style={{
              background: theme.colors.bg,
              color: theme.colors.text,
              border: `2px solid ${theme.colors.primary}`,
              borderRadius: '14px'
            }}
          >
            <div className="d-flex align-items-center justify-content-between gap-2 pb-3 mb-3" style={{ borderBottom: `1px solid ${theme.colors.border}` }}>
              <div className="d-flex align-items-center gap-3">
                <ClubLogo logoUrl={league.branding?.logoUrl} clubName={league.name} variant="poster" />
                <div>
                  <div className="fw-bold fs-5" style={{ color: theme.colors.primary }}>
                    {league.name}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: theme.colors.textMuted }}>
                    {league.subtitle} •{' '}
                    {posterScope === 'coins'
                      ? `Coin Ranking (${posterRows.length} คน)`
                      : posterScope === 'all'
                      ? `All Standings (${posterRows.length} คน)`
                      : 'Top 10 Standings'}
                    {groupFilter !== 'ALL' ? ` • สาย ${groupFilter}` : ''}
                  </div>
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: useTwoCols ? 'repeat(2, minmax(0, 1fr))' : '1fr',
                gap: '6px'
              }}
            >
              {posterRows.map((p, idx) => (
                <div
                  key={p.id}
                  className="d-flex justify-content-between align-items-center py-1 px-2 gap-1"
                  style={{
                    background: theme.colors.surface,
                    borderRadius: '8px',
                    fontSize: useTwoCols ? '0.76rem' : '0.86rem'
                  }}
                >
                  <div className="text-truncate">
                    <strong style={{ color: theme.colors.primary }}>#{posterScope === 'coins' ? idx + 1 : p.rank}</strong>{' '}
                    {p.name}
                    <span style={{ fontSize: '0.7rem', color: theme.colors.textMuted, marginLeft: 5 }}>
                      ({p.won}W-{p.lost}L)
                    </span>
                  </div>
                  <div className="d-flex gap-2 flex-shrink-0">
                    {posterScope === 'coins' ? (
                      <strong style={{ color: theme.colors.accent }}>🪙 {p.coins || 0}</strong>
                    ) : (
                      <>
                        {features.coins && posterShowCoins && (
                          <span style={{ color: theme.colors.accent }}>🪙 {p.coins || 0}</span>
                        )}
                        <strong>{p.points} pts</strong>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {features.posterWatermark && (
              <div
                className="text-center mt-3 pt-2"
                style={{
                  borderTop: `1px dashed ${theme.colors.border}`,
                  fontSize: '0.72rem',
                  color: theme.colors.accent,
                  fontWeight: 700,
                  letterSpacing: '0.03em'
                }}
              >
                🎱 Powered by Snooker League Pro • สร้างตารางลีคฟรีได้ที่ Snooker League Pro
              </div>
            )}
          </div>
        </Modal.Body>
        <Modal.Footer style={{ background: 'var(--slp-surface)', borderColor: 'var(--slp-border)' }} className="d-flex flex-wrap gap-1">
          <Button variant="secondary" size="sm" onClick={() => setShowPoster(false)}>ปิด</Button>
          <Button className="slp-btn-outline d-inline-flex align-items-center gap-1" size="sm" onClick={handleCopyPosterText}>
            <FileText size={14} /> คัดลอกข้อความ
          </Button>
          <Button className="slp-btn-outline d-inline-flex align-items-center gap-1" size="sm" onClick={handleCopyPosterImage} disabled={exporting}>
            <Copy size={14} /> คัดลอกรูป
          </Button>
          <Button className="slp-btn-primary d-inline-flex align-items-center gap-1" size="sm" onClick={handleDownloadPoster} disabled={exporting}>
            <Download size={14} /> {exporting ? 'กำลังสร้างรูป...' : 'ดาวน์โหลด PNG'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}
