import { useMemo, useState } from 'react'
import { Button, Badge } from 'react-bootstrap'
import { FileText, Copy, Lock, Share2, Calendar } from 'lucide-react'
import toast from 'react-hot-toast'
import { useLeague } from '../../core/leagueContext'
import DatePickerInput from '../../components/DatePickerInput'

export default function DailySummaryPage() {
  const { league, features, seasonPlayers, seasonMatches, selectedSeason } = useLeague()
  const players = seasonPlayers || []
  const matches = seasonMatches || []

  const [viewScope, setViewScope] = useState('daily') // 'daily' | 'all'
  const [selectedDate, setSelectedDate] = useState(() => {
    const latest = matches[matches.length - 1]?.date
    return latest || new Date().toISOString().slice(0, 10)
  })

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

  const buildLineSummaryText = () => {
    const headerTitle =
      viewScope === 'all'
        ? `🏆 สรุปผลการแข่งขันทั้งหมด ${league.name} (${visibleMatches.length} แมตช์)`
        : `🏆 สรุปผลการแข่งขัน ${league.name}\n📅 ประจำวันที่ ${selectedDate} (${visibleMatches.length} แมตช์)`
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

  const handleCopyLineText = async () => {
    const text = buildLineSummaryText()
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text)
      } else {
        const ta = document.createElement('textarea')
        ta.value = text
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
      }
      toast.success('📋 คัดลอกสรุปผลสำหรับส่งเข้ากลุ่ม LINE แล้ว!')
    } catch {
      toast.error('ไม่สามารถคัดลอกได้')
    }
  }

  const handleShareLine = () => {
    const text = buildLineSummaryText()
    window.open(`https://line.me/R/msg/text/?${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="d-flex flex-column gap-3">
      <div className="slp-card p-3">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
              <FileText size={18} className="slp-primary-text" /> สรุปผลการแข่งขัน {selectedSeason ? `(${selectedSeason})` : ''} — {visibleMatches.length} แมตช์
            </h5>
            <div className="small slp-muted">เลือกดูผลแข่งรายวันหรือทั้งหมด พร้อมคัดลอก/แชร์ส่งเข้ากลุ่ม LINE ได้ทันที</div>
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

          {visibleMatches.length > 0 && (
            <div className="d-flex gap-2 flex-wrap">
              <Button size="sm" className="slp-btn-outline text-nowrap d-inline-flex align-items-center gap-1" onClick={handleCopyLineText}>
                <Copy size={13} /> คัดลอกลงกลุ่ม LINE
              </Button>
              <Button size="sm" variant="success" className="text-nowrap fw-bold d-inline-flex align-items-center gap-1" onClick={handleShareLine}>
                <Share2 size={13} /> แชร์ไป LINE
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
    </div>
  )
}
