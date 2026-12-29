import { useMemo, useRef, useState } from 'react'
import { Button, Badge, Modal } from 'react-bootstrap'
import { FileText, Copy, Lock, Share2, Calendar, Download, Image as ImageIcon } from 'lucide-react'
import html2canvas from 'html2canvas'
import toast from 'react-hot-toast'
import { useLeague } from '../../core/leagueContext'
import { getPackageLimits } from '../../core/featureFlags'
import { copyTextReliable, copyOrShareElementImage } from '../../utils/sharePosterHelper'
import DatePickerInput from '../../components/DatePickerInput'
import ClubLogo from '../branding/ClubLogo'

export default function DailySummaryPage() {
  const { league, theme, features, isAdmin, seasonPlayers, seasonMatches, selectedSeason } = useLeague()
  const players = seasonPlayers || []
  const matches = seasonMatches || []

  const [viewScope, setViewScope] = useState('daily') // 'daily' | 'all'
  const [selectedDate, setSelectedDate] = useState(() => {
    const latest = matches[matches.length - 1]?.date
    return latest || new Date().toISOString().slice(0, 10)
  })
  const [showShareModal, setShowShareModal] = useState(false)
  const [exporting, setExporting] = useState(false)
  const posterRef = useRef(null)

  const playerMap = useMemo(() => {
    const m = {}
    players.forEach((p) => { m[p.id] = p })
    return m
  }, [players])

  const visibleMatches = useMemo(() => {
    if (viewScope === 'all') {
      return [...matches].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
    }
    return matches.filter((m) => m.date === selectedDate)
  }, [matches, viewScope, selectedDate])

  if (!league) return null
  if (!features.dailySummary) {
    return (
      <div className="slp-card p-4 text-center">
        <Lock size={32} className="slp-muted mb-2" />
        <div className="fw-bold">โมดูลสรุปผลรายวันถูกปิดใช้งาน</div>
      </div>
    )
  }

  const limits = getPackageLimits(league.packageId)
  const posterMatches = viewScope === 'all' ? visibleMatches.slice(0, 30) : visibleMatches

  const buildLineSummaryText = () => {
    const seasonTag = selectedSeason ? ` (${selectedSeason})` : ''
    const headerTitle =
      viewScope === 'all'
        ? `🏆 สรุปผลการแข่งขันทั้งหมด ${league.name}${seasonTag} (${visibleMatches.length} แมตช์)`
        : `🏆 สรุปผลการแข่งขัน ${league.name}${seasonTag}\n📅 ประจำวันที่ ${selectedDate} (${visibleMatches.length} แมตช์)`
    const lines = [
      headerTitle,
      '---------------------------',
      ...visibleMatches.map((m, idx) => {
        const n1 = playerMap[m.player1_id]?.name || 'P1'
        const n2 = playerMap[m.player2_id]?.name || 'P2'
        const datePrefix = viewScope === 'all' ? `[${m.date || '-'}] ` : ''
        const hc = m.handicap ? ` (${m.handicap})` : ''
        return `${idx + 1}. ${datePrefix}${n1} ${m.score1} - ${m.score2} ${n2}${hc}`
      })
    ]
    return lines.join('\n')
  }

  const handleCopyLineText = () => {
    copyTextReliable(buildLineSummaryText(), '📋 คัดลอกข้อความสรุปผลสำหรับส่งเข้ากลุ่ม LINE แล้ว!')
  }

  const handleShareLine = () => {
    const text = buildLineSummaryText()
    window.open(`https://line.me/R/msg/text/?${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
  }

  const getPosterFileName = () => {
    const tag = viewScope === 'all' ? 'all_results' : selectedDate
    return `${league.slug}_summary_${tag}.png`
  }

  const handleCopyOrSharePoster = async () => {
    if (!posterRef.current) return
    setExporting(true)
    try {
      await copyOrShareElementImage(posterRef.current, getPosterFileName(), theme.colors.bg)
    } catch {
      toast.error('คัดลอกรูปไม่ได้ (กรุณากดปุ่มดาวน์โหลด PNG)')
    } finally {
      setExporting(false)
    }
  }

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
      a.download = getPosterFileName()
      a.href = canvas.toDataURL('image/png')
      a.click()
      toast.success(`⬇️ ดาวน์โหลดรูป "${getPosterFileName()}" เรียบร้อย!`)
    } catch {
      toast.error('สร้างรูปไม่สำเร็จ')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="d-flex flex-column gap-3">
      <div className="slp-card p-3">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
              <FileText size={18} className="slp-primary-text" /> สรุปผลการแข่งขัน {selectedSeason ? `(${selectedSeason})` : ''} — {visibleMatches.length} แมตช์
            </h5>
            <div className="small slp-muted">
              {isAdmin
                ? 'เลือกดูผลแข่งรายวันหรือทั้งหมด พร้อมส่งผลได้ทั้งแบบรูปโปสเตอร์และข้อความลง LINE (เฉพาะ Admin)'
                : 'เลือกดูผลการแข่งขันรายวันหรือทั้งหมดของซีซั่นนี้'}
            </div>
          </div>

          <div className="d-flex gap-1">
            <button
              type="button"
              className={`slp-tab-pill py-1 px-3 ${viewScope === 'daily' ? 'active' : ''}`}
              onClick={() => setViewScope('daily')}
            >
              📅 รายวัน
            </button>
            <button
              type="button"
              className={`slp-tab-pill py-1 px-3 ${viewScope === 'all' ? 'active' : ''}`}
              onClick={() => setViewScope('all')}
            >
              📋 ผลทั้งหมด ({matches.length})
            </button>
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          {viewScope === 'daily' ? (
            <div style={{ minWidth: 200, maxWidth: 260, flex: '1 1 200px' }}>
              <DatePickerInput size="sm" value={selectedDate} onChange={setSelectedDate} />
            </div>
          ) : (
            <div className="small slp-muted">แสดงผลการแข่งขันทั้งหมดเรียงจากวันล่าสุด</div>
          )}

          {isAdmin && visibleMatches.length > 0 && (
            <div className="d-flex gap-2 flex-wrap">
              <Button size="sm" className="slp-btn-primary text-nowrap d-inline-flex align-items-center gap-1" onClick={() => setShowShareModal(true)}>
                <ImageIcon size={14} /> แชร์รูป / ข้อความ
              </Button>
              <Button size="sm" className="slp-btn-outline text-nowrap d-inline-flex align-items-center gap-1" onClick={handleCopyLineText}>
                <Copy size={13} /> คัดลอกข้อความ
              </Button>
              <Button size="sm" variant="success" className="text-nowrap fw-bold d-inline-flex align-items-center gap-1" onClick={handleShareLine}>
                <Share2 size={13} /> LINE
              </Button>
            </div>
          )}
        </div>
      </div>

      {visibleMatches.length === 0 ? (
        <div className="slp-card p-4 text-center slp-muted small">
          {viewScope === 'daily' ? `ไม่มีผลการแข่งขันในวันที่ ${selectedDate}` : 'ยังไม่มีผลการแข่งขันในลีคนี้'}
        </div>
      ) : (
        <div className="d-flex flex-column gap-2">
          {visibleMatches.map((m, idx) => {
            const p1 = playerMap[m.player1_id]
            const p2 = playerMap[m.player2_id]
            const s1 = Number(m.score1 || 0)
            const s2 = Number(m.score2 || 0)
            const p1Win = s1 > s2
            const p2Win = s2 > s1
            return (
              <div key={m.id} className="slp-card p-3">
                <div className="d-flex justify-content-between align-items-center mb-2 pb-1 small slp-muted" style={{ borderBottom: '1px solid var(--slp-border)' }}>
                  <span className="d-inline-flex align-items-center gap-1">
                    <Calendar size={12} className="slp-primary-text" /> วันที่แข่ง: <strong style={{ color: 'var(--slp-text)' }}>{m.date || '-'}</strong>
                  </span>
                  <span>แมตช์ #{idx + 1}</span>
                </div>
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                  <div
                    className={`flex-fill text-end ${p1Win ? 'fw-bold' : 'slp-muted'}`}
                    style={p1Win ? { color: '#10b981' } : undefined}
                  >
                    {p1Win && <span className="me-1">🏆</span>}
                    {p1?.name || 'Player 1'}
                  </div>
                  <div className="text-center">
                    <Badge bg="dark" className="px-3 py-2 fs-6" style={{ border: '1px solid var(--slp-border)' }}>
                      <span style={{ color: p1Win ? '#10b981' : 'var(--slp-text-muted)' }}>{s1}</span>
                      <span className="mx-1 slp-muted">-</span>
                      <span style={{ color: p2Win ? '#10b981' : 'var(--slp-text-muted)' }}>{s2}</span>
                    </Badge>
                    {m.handicap && (
                      <div className="mt-1">
                        <Badge bg="warning" text="dark" style={{ fontSize: '0.68rem' }}>🎯 {m.handicap}</Badge>
                      </div>
                    )}
                  </div>
                  <div
                    className={`flex-fill text-start ${p2Win ? 'fw-bold' : 'slp-muted'}`}
                    style={p2Win ? { color: '#10b981' } : undefined}
                  >
                    {p2?.name || 'Player 2'}
                    {p2Win && <span className="ms-1">🏆</span>}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Share Match Results Poster / Text Modal */}
      <Modal show={showShareModal} onHide={() => setShowShareModal(false)} centered scrollable>
        <Modal.Header closeButton style={{ background: 'var(--slp-surface)', color: 'var(--slp-text)', borderColor: 'var(--slp-border)' }}>
          <Modal.Title className="fs-6 fw-bold">📤 ส่งสรุปผลการแข่งขัน (เลือกแบบรูปหรือข้อความ)</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ background: 'var(--slp-bg)', color: 'var(--slp-text)', maxHeight: '72vh', overflowY: 'auto' }}>
          <div
            ref={posterRef}
            className="p-3"
            style={{
              background: theme.colors.bg,
              color: theme.colors.text,
              border: `2px solid ${theme.colors.primary}`,
              borderRadius: 14
            }}
          >
            <div className="d-flex align-items-center justify-content-between gap-2 pb-2 mb-3" style={{ borderBottom: `1px solid ${theme.colors.border}` }}>
              <div className="d-flex align-items-center gap-2">
                <ClubLogo logoUrl={league.branding?.logoUrl} clubName={league.name} variant="poster" />
                <div>
                  <div className="fw-bold" style={{ color: theme.colors.primary, fontSize: '0.98rem' }}>{league.name}</div>
                  <div style={{ fontSize: '0.74rem', color: theme.colors.textMuted }}>
                    {selectedSeason || league.subtitle} • {viewScope === 'all' ? `สรุปผลล่าสุด (${posterMatches.length} แมตช์)` : `ประจำวันที่ ${selectedDate}`}
                  </div>
                </div>
              </div>
              <Badge bg="success">{visibleMatches.length} แมตช์</Badge>
            </div>

            <div className="d-flex flex-column gap-2">
              {posterMatches.map((m, idx) => {
                const p1 = playerMap[m.player1_id]
                const p2 = playerMap[m.player2_id]
                const s1 = Number(m.score1 || 0)
                const s2 = Number(m.score2 || 0)
                const p1Win = s1 > s2
                const p2Win = s2 > s1
                return (
                  <div
                    key={m.id}
                    className="px-2 py-2 rounded"
                    style={{ background: theme.colors.surface, border: `1px solid ${theme.colors.border}` }}
                  >
                    <div className="d-flex justify-content-between align-items-center gap-2" style={{ fontSize: '0.82rem' }}>
                      <div className="flex-fill text-end text-truncate" style={{ fontWeight: p1Win ? 700 : 400, color: p1Win ? '#10b981' : theme.colors.textMuted }}>
                        {p1Win && '🏆 '}{p1?.name || 'P1'}
                      </div>
                      <div
                        className="px-2 py-1 rounded fw-bold text-nowrap"
                        style={{ background: theme.colors.surfaceAlt, fontSize: '0.82rem' }}
                      >
                        <span style={{ color: p1Win ? '#10b981' : theme.colors.textMuted }}>{s1}</span>
                        <span className="mx-1" style={{ color: theme.colors.textMuted }}>-</span>
                        <span style={{ color: p2Win ? '#10b981' : theme.colors.textMuted }}>{s2}</span>
                      </div>
                      <div className="flex-fill text-start text-truncate" style={{ fontWeight: p2Win ? 700 : 400, color: p2Win ? '#10b981' : theme.colors.textMuted }}>
                        {p2?.name || 'P2'}{p2Win && ' 🏆'}
                      </div>
                    </div>
                    {(viewScope === 'all' || m.handicap) && (
                      <div className="text-center mt-1" style={{ fontSize: '0.68rem', color: theme.colors.textMuted }}>
                        #{idx + 1}{viewScope === 'all' ? ` • ${m.date || '-'}` : ''}{m.handicap ? ` • 🎯 ${m.handicap}` : ''}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {viewScope === 'all' && visibleMatches.length > 30 && (
              <div className="text-center mt-2" style={{ fontSize: '0.7rem', color: theme.colors.textMuted }}>
                (แสดง 30 แมตช์ล่าสุดจากทั้งหมด {visibleMatches.length} แมตช์ในรูปโปสเตอร์)
              </div>
            )}

            {limits.posterWatermark && (
              <div className="text-center mt-2 pt-2" style={{ borderTop: `1px solid ${theme.colors.border}`, fontSize: '0.7rem', color: theme.colors.textMuted }}>
                🎱 Powered by Snooker League Pro
              </div>
            )}
          </div>
        </Modal.Body>
        <Modal.Footer style={{ background: 'var(--slp-surface)', borderColor: 'var(--slp-border)' }} className="d-flex flex-wrap gap-1">
          <Button variant="secondary" size="sm" onClick={() => setShowShareModal(false)}>ปิด</Button>
          <Button size="sm" className="slp-btn-outline d-inline-flex align-items-center gap-1" onClick={handleCopyLineText}>
            <FileText size={14} /> คัดลอกข้อความ
          </Button>
          <Button size="sm" variant="success" className="d-inline-flex align-items-center gap-1 fw-bold" onClick={handleShareLine}>
            <Share2 size={14} /> ส่งข้อความไป LINE
          </Button>
          <Button size="sm" className="slp-btn-outline d-inline-flex align-items-center gap-1" disabled={exporting} onClick={handleCopyOrSharePoster}>
            <Copy size={14} /> คัดลอก / แชร์รูป
          </Button>
          <Button size="sm" className="slp-btn-primary d-inline-flex align-items-center gap-1" disabled={exporting} onClick={handleDownloadPoster}>
            <Download size={14} /> {exporting ? '...' : 'PNG'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}
