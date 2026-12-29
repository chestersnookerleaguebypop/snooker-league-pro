import { useMemo, useRef, useState } from 'react'
import { Badge, Button, Modal, Form } from 'react-bootstrap'
import { Calendar, CheckCircle2, Clock, Lock, Edit3, Share2, Download, Search } from 'lucide-react'
import html2canvas from 'html2canvas'
import toast from 'react-hot-toast'
import { useLeague } from '../../core/leagueContext'
import ClubLogo from '../branding/ClubLogo'

const HANDICAP_PRESETS = ['', 'ต่อ 7 แต้ม', 'ต่อ 14 แต้ม', 'ต่อ 21 แต้ม', 'ต่อ 1 เฟรม']

export default function SchedulePage() {
  const { league, leagueData, theme, features, isAdmin, expiry, updateLeagueData, seasonPlayers, seasonMatches } = useLeague()
  const [groupFilter, setGroupFilter] = useState('ALL')
  const [playerFilter, setPlayerFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('remaining') // 'remaining' | 'played' | 'all'
  const [searchQuery, setSearchQuery] = useState('')
  const [editFixture, setEditFixture] = useState(null)
  const [handicapText, setHandicapText] = useState('')
  const [showPoster, setShowPoster] = useState(false)
  const [posterTitle, setPosterTitle] = useState('โปรแกรมการแข่งขันคืนนี้ (Matchday)')
  const [exportingPoster, setExportingPoster] = useState(false)
  const posterRef = useRef(null)

  const players = seasonPlayers || []
  const matches = seasonMatches || []
  const fixtureHandicaps = leagueData?.fixtureHandicaps || {}

  const groups = useMemo(() => {
    const s = new Set(players.map((p) => p.group_name).filter(Boolean))
    return ['ALL', ...Array.from(s).sort()]
  }, [players])

  const allGroupFixtures = useMemo(() => {
    const list = []
    const byGroup = {}
    players.forEach((p) => {
      const g = p.group_name || 'A'
      if (g === 'รอจับสาย') return
      if (!byGroup[g]) byGroup[g] = []
      byGroup[g].push(p)
    })

    Object.entries(byGroup).forEach(([g, grpPlayers]) => {
      if (groupFilter !== 'ALL' && groupFilter !== g) return
      for (let i = 0; i < grpPlayers.length; i++) {
        for (let j = i + 1; j < grpPlayers.length; j++) {
          const p1 = grpPlayers[i]
          const p2 = grpPlayers[j]
          const playedMatch = matches.find(
            (m) =>
              (m.player1_id === p1.id && m.player2_id === p2.id) ||
              (m.player1_id === p2.id && m.player2_id === p1.id)
          )
          const id = `${p1.id}_${p2.id}`
          list.push({
            id,
            group: g,
            p1,
            p2,
            playedMatch,
            handicap: playedMatch?.handicap || fixtureHandicaps[id] || ''
          })
        }
      }
    })
    return list
  }, [players, matches, fixtureHandicaps, groupFilter])

  const playerSummary = useMemo(() => {
    if (playerFilter === 'ALL') return null
    const mine = allGroupFixtures.filter((f) => f.p1.id === playerFilter || f.p2.id === playerFilter)
    const played = mine.filter((f) => Boolean(f.playedMatch)).length
    const remaining = mine.length - played
    const playerObj = players.find((p) => p.id === playerFilter)
    return { name: playerObj?.name || '', total: mine.length, played, remaining }
  }, [allGroupFixtures, playerFilter, players])

  const fixtures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return allGroupFixtures.filter((f) => {
      if (playerFilter !== 'ALL' && f.p1.id !== playerFilter && f.p2.id !== playerFilter) return false
      if (statusFilter === 'remaining' && f.playedMatch) return false
      if (statusFilter === 'played' && !f.playedMatch) return false
      if (!q) return true
      return (
        (f.p1.name || '').toLowerCase().includes(q) ||
        (f.p2.name || '').toLowerCase().includes(q) ||
        (f.handicap || '').toLowerCase().includes(q)
      )
    })
  }, [allGroupFixtures, playerFilter, statusFilter, searchQuery])

  if (!league) return null
  if (!features.schedule) {
    return (
      <div className="slp-card p-4 text-center">
        <Lock size={32} className="slp-muted mb-2" />
        <div className="fw-bold">โมดูลตารางแข่งขันถูกปิดใช้งาน</div>
      </div>
    )
  }

  const locked = expiry.isExpired

  const handleSaveHandicap = (e) => {
    e.preventDefault()
    if (!editFixture || locked) return
    const val = handicapText.trim()
    updateLeagueData((prev) => ({
      ...prev,
      fixtureHandicaps: {
        ...(prev.fixtureHandicaps || {}),
        [editFixture.id]: val
      }
    }))
    toast.success(val ? `บันทึกแต้มต่อ "${val}" เรียบร้อย` : 'ล้างแต้มต่อคู่นี้แล้ว (เสมอ)')
    setEditFixture(null)
  }

  const handleDownloadMatchdayPoster = async () => {
    if (!posterRef.current) return
    setExportingPoster(true)
    try {
      const canvas = await html2canvas(posterRef.current, {
        scale: 2,
        backgroundColor: theme.colors.bg,
        useCORS: true
      })
      const a = document.createElement('a')
      a.download = `${league.slug}-matchday-poster.png`
      a.href = canvas.toDataURL('image/png')
      a.click()
      toast.success('ดาวน์โหลดโปสเตอร์โปรแกรมแข่งเรียบร้อย! พร้อมโพสต์ลง LINE/Facebook')
    } catch {
      toast.error('ไม่สามารถสร้างรูปได้')
    } finally {
      setExportingPoster(false)
    }
  }

  return (
    <div className="d-flex flex-column gap-3">
      <div className="slp-card p-3">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
          <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
            <Calendar size={18} className="slp-primary-text" /> ตารางจับคู่แข่งขัน &amp; แต้มต่อ (Schedule &amp; Handicap)
          </h5>
          {fixtures.length > 0 && (
            <Button
              size="sm"
              className="slp-btn-primary d-inline-flex align-items-center gap-1"
              onClick={() => setShowPoster(true)}
            >
              <Share2 size={14} /> โปสเตอร์โปรแกรมแข่ง
            </Button>
          )}
        </div>
        <div className="slp-scroll-tabs mb-2">
          {groups.map((g) => (
            <button
              key={g}
              type="button"
              className={`slp-tab-pill ${groupFilter === g ? 'active' : ''}`}
              onClick={() => setGroupFilter(g)}
            >
              {g === 'ALL' ? 'ทุกสาย' : `สาย ${g}`}
            </button>
          ))}
        </div>
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div className="slp-scroll-tabs">
            {[
              { id: 'remaining', label: '⏳ คู่ที่ยังไม่แข่ง' },
              { id: 'played', label: '✅ แข่งแล้ว' },
              { id: 'all', label: 'ทั้งหมด' }
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                className={`slp-tab-pill ${statusFilter === st.id ? 'active' : ''}`}
                onClick={() => setStatusFilter(st.id)}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div className="d-flex flex-wrap gap-2 flex-fill justify-content-md-end">
            <Form.Select
              size="sm"
              className="slp-select"
              style={{ minWidth: 165, maxWidth: 220 }}
              value={playerFilter}
              onChange={(e) => setPlayerFilter(e.target.value)}
            >
              <option value="ALL">👤 เลือกดูรายคน (ทุกคน)</option>
              {players
                .filter((p) => groupFilter === 'ALL' || p.group_name === groupFilter)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (สาย {p.group_name})
                  </option>
                ))}
            </Form.Select>

            <div className="position-relative" style={{ minWidth: 165, flex: '1 1 165px', maxWidth: 230 }}>
              <Search size={14} className="slp-muted position-absolute" style={{ left: 10, top: '50%', transform: 'translateY(-50%)' }} />
              <Form.Control
                size="sm"
                className="slp-input ps-4"
                placeholder="พิมพ์ค้นหาชื่อ..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Live Remaining Match Summary when filtering a specific player */}
        {playerSummary && (
          <div className="slp-card-alt px-3 py-2 mt-2 d-flex justify-content-between align-items-center flex-wrap gap-2 small">
            <div>
              👤 <strong>{playerSummary.name}</strong>: แข่งไปแล้ว <strong className="text-success">{playerSummary.played}</strong> นัด • เหลือยังไม่แข่ง{' '}
              <strong className="slp-accent-text">{playerSummary.remaining}</strong> นัด (จากทั้งหมด {playerSummary.total} นัด)
            </div>
            <button
              type="button"
              className="btn btn-link btn-sm p-0 text-decoration-none slp-primary-text"
              onClick={() => setPlayerFilter('ALL')}
            >
              ดูทุกคน
            </button>
          </div>
        )}
      </div>

      {fixtures.length === 0 ? (
        <div className="slp-card p-4 text-center slp-muted small">ไม่มีรายการคู่แข่งขันในเงื่อนไขที่เลือก</div>
      ) : (
        <div className="d-flex flex-column gap-2">
          {fixtures.map((f) => {
            const m = f.playedMatch
            const s1 = m ? (m.player1_id === f.p1.id ? m.score1 : m.score2) : null
            const s2 = m ? (m.player1_id === f.p1.id ? m.score2 : m.score1) : null
            return (
              <div key={f.id} className="slp-card p-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2 flex-wrap" style={{ minWidth: 0 }}>
                  <Badge bg="secondary">สาย {f.group}</Badge>
                  <div className="fw-bold">
                    {f.p1.name} <span className="slp-muted fw-normal">vs</span> {f.p2.name}
                  </div>
                  {f.handicap && (
                    <Badge bg="warning" text="dark">🎯 {f.handicap}</Badge>
                  )}
                </div>

                <div className="d-flex align-items-center gap-2">
                  {isAdmin && !m && !locked && (
                    <Button
                      size="sm"
                      variant="outline-warning"
                      className="py-0 px-2 small d-inline-flex align-items-center gap-1"
                      onClick={() => {
                        setEditFixture(f)
                        setHandicapText(f.handicap || '')
                      }}
                    >
                      <Edit3 size={12} /> แต้มต่อ
                    </Button>
                  )}
                  {m ? (
                    <Badge bg="success" className="d-inline-flex align-items-center gap-1 px-2 py-1">
                      <CheckCircle2 size={12} /> {s1} - {s2}
                    </Badge>
                  ) : (
                    <Badge bg="dark" className="d-inline-flex align-items-center gap-1 px-2 py-1">
                      <Clock size={12} /> รอแข่ง
                    </Badge>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Admin Modal: Set Handicap on Upcoming Fixture */}
      <Modal show={Boolean(editFixture)} onHide={() => setEditFixture(null)} centered>
        <Modal.Header closeButton style={{ background: 'var(--slp-surface)', color: 'var(--slp-text)', borderColor: 'var(--slp-border)' }}>
          <Modal.Title className="fs-6 fw-bold">
            🎯 กำหนดแต้มต่อ: {editFixture?.p1?.name} vs {editFixture?.p2?.name}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSaveHandicap}>
          <Modal.Body style={{ background: 'var(--slp-bg)', color: 'var(--slp-text)' }} className="d-flex flex-column gap-2">
            <Form.Control
              className="slp-input"
              placeholder={`เช่น ${editFixture?.p1?.name} ต่อ 14 แต้ม`}
              value={handicapText}
              onChange={(e) => setHandicapText(e.target.value)}
            />
            <div className="d-flex flex-wrap gap-1 mt-1">
              {HANDICAP_PRESETS.map((preset) => (
                <button
                  key={preset || 'even'}
                  type="button"
                  className={`slp-tab-pill py-0 px-2 ${handicapText === preset ? 'active' : ''}`}
                  style={{ fontSize: '0.74rem' }}
                  onClick={() => setHandicapText(preset)}
                >
                  {preset || 'เสมอ (ไม่ต่อ)'}
                </button>
              ))}
            </div>
          </Modal.Body>
          <Modal.Footer style={{ background: 'var(--slp-surface)', borderColor: 'var(--slp-border)' }}>
            <Button variant="secondary" size="sm" onClick={() => setEditFixture(null)}>ยกเลิก</Button>
            <Button type="submit" size="sm" className="slp-btn-primary">บันทึกแต้มต่อ</Button>
          </Modal.Footer>
        </Form>
      </Modal>
      {/* Matchday Poster PNG Modal */}
      <Modal show={showPoster} onHide={() => setShowPoster(false)} centered>
        <Modal.Header closeButton style={{ background: 'var(--slp-surface)', color: 'var(--slp-text)', borderColor: 'var(--slp-border)' }}>
          <Modal.Title className="fs-6 fw-bold">📸 โปสเตอร์โปรแกรมแข่งคืนนี้ (Matchday Poster)</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ background: 'var(--slp-bg)', color: 'var(--slp-text)' }}>
          <Form.Control
            size="sm"
            className="slp-input mb-3"
            value={posterTitle}
            onChange={(e) => setPosterTitle(e.target.value)}
            placeholder="หัวข้อโปสเตอร์ เช่น โปรแกรมแข่งคืนนี้ 19:00 น."
          />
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
            <div className="d-flex align-items-center gap-3 pb-3 mb-3" style={{ borderBottom: `1px solid ${theme.colors.border}` }}>
              <ClubLogo logoUrl={league.branding?.logoUrl} clubName={league.name} variant="poster" />
              <div>
                <div className="fw-bold fs-5" style={{ color: theme.colors.primary }}>{league.name}</div>
                <div style={{ fontSize: '0.82rem', color: theme.colors.accent, fontWeight: 700 }}>{posterTitle}</div>
                <div style={{ fontSize: '0.72rem', color: theme.colors.textMuted }}>
                  📅 {new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
              </div>
            </div>
            {fixtures.slice(0, 8).map((f, idx) => (
              <div
                key={f.id}
                className="d-flex justify-content-between align-items-center py-2 px-2 mb-1 gap-2"
                style={{ background: theme.colors.surface, borderRadius: '8px', fontSize: '0.84rem' }}
              >
                <div className="fw-bold text-truncate">
                  <span style={{ color: theme.colors.primary }}>#{idx + 1}</span> {f.p1.name} <span style={{ opacity: 0.6 }}>vs</span> {f.p2.name}
                </div>
                {f.handicap ? (
                  <span className="badge bg-warning text-dark flex-shrink-0">🎯 {f.handicap}</span>
                ) : (
                  <span className="badge bg-secondary flex-shrink-0">สาย {f.group}</span>
                )}
              </div>
            ))}
            {features.posterWatermark && (
              <div
                className="text-center mt-3 pt-2"
                style={{
                  borderTop: `1px dashed ${theme.colors.border}`,
                  fontSize: '0.72rem',
                  color: theme.colors.accent,
                  fontWeight: 700
                }}
              >
                🎱 Powered by Snooker League Pro • สร้างตารางลีคฟรีได้ที่ Snooker League Pro
              </div>
            )}
          </div>
        </Modal.Body>
        <Modal.Footer style={{ background: 'var(--slp-surface)', borderColor: 'var(--slp-border)' }}>
          <Button variant="secondary" size="sm" onClick={() => setShowPoster(false)}>ปิด</Button>
          <Button size="sm" className="slp-btn-primary d-inline-flex align-items-center gap-1" disabled={exportingPoster} onClick={handleDownloadMatchdayPoster}>
            <Download size={14} /> {exportingPoster ? 'กำลังสร้างรูป...' : 'ดาวน์โหลด PNG'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}
