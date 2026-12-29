import { useRef, useState } from 'react'
import { Row, Col, Form, Button, Badge, Modal } from 'react-bootstrap'
import { Clock, Trash2, Lock, PlusCircle, CheckCircle2, PlayCircle, Copy, Share2, FileText, Download, Image as ImageIcon } from 'lucide-react'
import html2canvas from 'html2canvas'
import toast from 'react-hot-toast'
import { useLeague } from '../../core/leagueContext'
import { getPackageLimits } from '../../core/featureFlags'
import { copyTextReliable, copyOrShareElementImage } from '../../utils/sharePosterHelper'
import DatePickerInput from '../../components/DatePickerInput'
import ClubLogo from '../branding/ClubLogo'

const STATUS_META = {
  waiting: { bg: 'secondary', text: 'light', label: '⏳ รอเดินทาง' },
  arrived: { bg: 'success', text: 'light', label: '✅ มาถึงร้านแล้ว' },
  playing: { bg: 'warning', text: 'dark', label: '🎱 กำลังแข่ง' },
  done: { bg: 'dark', text: 'light', label: '🏁 แข่งเสร็จแล้ว' }
}

const TABLES = ['โต๊ะ 1', 'โต๊ะ 2', 'โต๊ะ 3', 'โต๊ะ 4', 'โต๊ะ 5', 'โต๊ะ 6', 'โต๊ะ 7', 'โต๊ะ 8', 'VIP 1', 'VIP 2']

export default function AppointmentsPage() {
  const { league, leagueData, theme, features, isAdmin, expiry, seasonPlayers, selectedSeason, updateLeagueData } = useLeague()
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [playerId, setPlayerId] = useState('')
  const [arrivalTime, setArrivalTime] = useState('19:00')
  const [maxMatches, setMaxMatches] = useState('2')
  const [showShareModal, setShowShareModal] = useState(false)
  const [exporting, setExporting] = useState(false)
  const posterRef = useRef(null)

  if (!league) return null
  if (!features.appointments) {
    return (
      <div className="slp-card p-4 text-center">
        <Lock size={32} className="slp-muted mb-2" />
        <div className="fw-bold">โมดูลนัดหมายเข้าโต๊ะถูกปิดใช้งาน</div>
      </div>
    )
  }

  const players = seasonPlayers || leagueData?.players || []
  const appointments = (leagueData?.appointments || []).filter((a) => a.date === date)
  const locked = expiry.isExpired
  const limits = getPackageLimits(league.packageId)

  const handleBook = (e) => {
    e.preventDefault()
    const p = players.find((x) => x.id === playerId)
    if (!p) return toast.error('กรุณาเลือกชื่อนักกีฬา')
    const entry = {
      id: `ap_${Date.now().toString(36)}`,
      date,
      playerId: p.id,
      playerName: p.name,
      group: p.group_name,
      arrivalTime,
      maxMatches: Number(maxMatches || 2),
      floorStatus: 'waiting',
      tableNo: ''
    }
    updateLeagueData((prev) => ({
      ...prev,
      appointments: [...(prev.appointments || []), entry]
    }))
    setPlayerId('')
    toast.success(`ลงชื่อนัดเข้าโต๊ะเวลา ${arrivalTime} น. เรียบร้อย!`)
  }

  const handleUpdateFloorStatus = (id, floorStatus, tableNo = '') => {
    if (!isAdmin || locked) return
    updateLeagueData((prev) => ({
      ...prev,
      appointments: (prev.appointments || []).map((a) =>
        a.id === id ? { ...a, floorStatus, tableNo } : a
      )
    }))
    const lbl = floorStatus === 'playing' && tableNo ? `กำลังแข่งที่ ${tableNo}` : STATUS_META[floorStatus]?.label
    toast.success(`อัปเดตสถานะคิว: ${lbl}`)
  }

  const handleRemove = (id) => {
    updateLeagueData((prev) => ({
      ...prev,
      appointments: (prev.appointments || []).filter((a) => a.id !== id)
    }))
    toast.success('ยกเลิกคิวนัดหมายแล้ว')
  }

  const buildLineQueueText = () => {
    const lines = [
      `🗓️ รายชื่อนัดเข้าโต๊ะ ${league.name}${selectedSeason ? ` (${selectedSeason})` : ''}`,
      `📅 วันที่ ${date} (ทั้งหมด ${appointments.length} คน)`,
      '---------------------------',
      ...appointments.map((a, idx) => {
        const stKey = a.floorStatus || 'waiting'
        const statusTxt =
          stKey === 'playing' && a.tableNo
            ? ` [🎱 กำลังแข่ง ${a.tableNo}]`
            : stKey === 'arrived'
            ? ' [✅ มาถึงแล้ว]'
            : stKey === 'done'
            ? ' [🏁 เสร็จแล้ว]'
            : ''
        const capTxt = a.maxMatches >= 99 ? 'รับไม่จำกัด' : `รับ ${a.maxMatches} แมตช์`
        return `${idx + 1}. ${a.playerName} (สาย ${a.group}) ⏰ ${a.arrivalTime} น. • ${capTxt}${statusTxt}`
      })
    ]
    return lines.join('\n')
  }

  const handleCopyLine = () => {
    copyTextReliable(buildLineQueueText(), '📋 คัดลอกโพยนัดเข้าโต๊ะแล้ว! นำไปวางในกลุ่ม LINE ได้เลย')
  }

  const handleShareLine = () => {
    const text = buildLineQueueText()
    const url = `https://line.me/R/msg/text/?${encodeURIComponent(text)}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const handleCopyOrSharePoster = async () => {
    if (!posterRef.current) return
    setExporting(true)
    try {
      await copyOrShareElementImage(posterRef.current, `${league.slug}_appointments_${date}.png`, theme.colors.bg)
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
      const fileName = `${league.slug}_appointments_${date}.png`
      const a = document.createElement('a')
      a.download = fileName
      a.href = canvas.toDataURL('image/png')
      a.click()
      toast.success(`⬇️ ดาวน์โหลดรูป "${fileName}" เรียบร้อย!`)
    } catch {
      toast.error('สร้างรูปไม่สำเร็จ')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="d-flex flex-column gap-3">
      <div className="slp-card p-3 p-md-4">
        <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
          <Clock size={18} className="slp-primary-text" /> ลงชื่อนัดหมายเข้าโต๊ะ &amp; คิวหน้างาน (Appointments)
        </h5>
        <Form onSubmit={handleBook}>
          <Row className="g-2 align-items-end">
            <Col xs={12} sm={6} md={3}>
              <Form.Label className="small fw-semibold">📅 วันที่</Form.Label>
              <DatePickerInput value={date} onChange={setDate} />
            </Col>
            <Col xs={6} md={3}>
              <Form.Label className="small fw-semibold">นักกีฬา</Form.Label>
              <Form.Select className="slp-select" value={playerId} onChange={(e) => setPlayerId(e.target.value)} required>
                <option value="">-- เลือกชื่อ --</option>
                {players.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} (สาย {p.group_name})</option>
                ))}
              </Form.Select>
            </Col>
            <Col xs={6} md={2}>
              <Form.Label className="small fw-semibold">เวลาเข้าโต๊ะ</Form.Label>
              <Form.Control type="time" className="slp-input" value={arrivalTime} onChange={(e) => setArrivalTime(e.target.value)} />
            </Col>
            <Col xs={6} md={2}>
              <Form.Label className="small fw-semibold">รับกี่แมตช์</Form.Label>
              <Form.Select className="slp-select" value={maxMatches} onChange={(e) => setMaxMatches(e.target.value)}>
                <option value="1">1 แมตช์</option>
                <option value="2">2 แมตช์</option>
                <option value="3">3 แมตช์</option>
                <option value="99">ไม่จำกัด</option>
              </Form.Select>
            </Col>
            <Col xs={12} md={2}>
              <Button type="submit" className="slp-btn-primary w-100 d-inline-flex align-items-center justify-content-center gap-1">
                <PlusCircle size={14} /> ลงคิว
              </Button>
            </Col>
          </Row>
        </Form>
      </div>

      <div className="slp-card p-3">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <div className="fw-bold small">รายชื่อนัดเข้าโต๊ะวันที่ {date} ({appointments.length} คน)</div>
            {isAdmin && <div className="small slp-primary-text">⚙️ โหมด Admin: กดเปลี่ยนสถานะมาถึงร้าน / ระบุโต๊ะที่กำลังแข่งได้ทันที</div>}
          </div>
          {appointments.length > 0 && (
            <div className="d-flex gap-2 flex-wrap">
              <Button size="sm" variant="success" className="d-inline-flex align-items-center gap-1 fw-bold" onClick={() => setShowShareModal(true)}>
                <ImageIcon size={14} /> แชร์ไป LINE (รูป / ข้อความ)
              </Button>
            </div>
          )}
        </div>
        {appointments.length === 0 ? (
          <div className="small slp-muted text-center py-3">ยังไม่มีผู้ลงชื่อนัดหมายในวันนี้</div>
        ) : (
          <Row className="g-2 g-md-3">
            {appointments.map((a, idx) => {
              const stKey = a.floorStatus || 'waiting'
              const meta = STATUS_META[stKey] || STATUS_META.waiting
              return (
                <Col key={a.id} xs={12} md={6}>
                  <div className="slp-card-alt p-3 h-100 d-flex flex-column justify-content-between gap-2">
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <div>
                        <div className="fw-bold d-flex align-items-center gap-1 flex-wrap">
                          <Badge bg="info" text="dark">#{idx + 1}</Badge>
                          <span>{a.playerName}</span>
                          <Badge bg={meta.bg} text={meta.text}>
                            {stKey === 'playing' && a.tableNo ? `🎱 กำลังแข่ง (${a.tableNo})` : meta.label}
                          </Badge>
                        </div>
                        <div className="small slp-muted mt-1">
                          สาย {a.group} • เวลา <strong className="slp-accent-text">{a.arrivalTime} น.</strong> •{' '}
                          {a.maxMatches >= 99 ? 'รับไม่จำกัด' : `รับ ${a.maxMatches} แมตช์`}
                        </div>
                      </div>
                      <button type="button" className="btn btn-sm btn-outline-danger py-1 px-2" onClick={() => handleRemove(a.id)}>
                        <Trash2 size={13} />
                      </button>
                    </div>

                    {/* Admin Live Floor Queue Controls */}
                    {isAdmin && !locked && (
                      <div className="d-flex align-items-center gap-1 flex-wrap pt-2" style={{ borderTop: '1px solid var(--slp-border)' }}>
                        <Button
                          size="sm"
                          variant={stKey === 'arrived' ? 'success' : 'outline-success'}
                          className="py-0 px-2"
                          style={{ fontSize: '0.73rem' }}
                          onClick={() => handleUpdateFloorStatus(a.id, 'arrived', '')}
                        >
                          <CheckCircle2 size={12} className="me-1" /> มาถึงแล้ว
                        </Button>
                        <Form.Select
                          size="sm"
                          className="slp-select py-0"
                          style={{ width: 122, fontSize: '0.73rem', height: 26 }}
                          value={stKey === 'playing' ? a.tableNo : ''}
                          onChange={(e) => {
                            if (e.target.value) handleUpdateFloorStatus(a.id, 'playing', e.target.value)
                          }}
                        >
                          <option value="">🎱 กำลังแข่ง...</option>
                          {TABLES.map((tb) => (
                            <option key={tb} value={tb}>แข่ง {tb}</option>
                          ))}
                        </Form.Select>
                        <Button
                          size="sm"
                          variant={stKey === 'done' ? 'secondary' : 'outline-secondary'}
                          className="py-0 px-2"
                          style={{ fontSize: '0.73rem' }}
                          onClick={() => handleUpdateFloorStatus(a.id, 'done', '')}
                        >
                          <PlayCircle size={12} className="me-1" /> เสร็จแล้ว
                        </Button>
                      </div>
                    )}
                  </div>
                </Col>
              )
            })}
          </Row>
        )}
      </div>

      {/* Share Appointments Modal (Choose Image Poster or Text to LINE) */}
      <Modal show={showShareModal} onHide={() => setShowShareModal(false)} centered scrollable>
        <Modal.Header closeButton style={{ background: 'var(--slp-surface)', color: 'var(--slp-text)', borderColor: 'var(--slp-border)' }}>
          <Modal.Title className="fs-6 fw-bold">📤 แชร์รายชื่อนัดเข้าโต๊ะ (เลือกแบบรูปหรือข้อความ)</Modal.Title>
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
                    🗓️ โพยนัดเข้าโต๊ะ วันที่ {date}
                  </div>
                </div>
              </div>
              <Badge bg="info" text="dark">{appointments.length} คน</Badge>
            </div>

            <div className="d-flex flex-column gap-2">
              {appointments.map((a, idx) => {
                const stKey = a.floorStatus || 'waiting'
                const meta = STATUS_META[stKey] || STATUS_META.waiting
                return (
                  <div
                    key={a.id}
                    className="px-3 py-2 rounded d-flex justify-content-between align-items-center gap-2"
                    style={{ background: theme.colors.surface, border: `1px solid ${theme.colors.border}`, fontSize: '0.82rem' }}
                  >
                    <div className="text-truncate">
                      <strong style={{ color: theme.colors.primary }}>#{idx + 1}</strong>{' '}
                      <strong>{a.playerName}</strong>{' '}
                      <span style={{ fontSize: '0.72rem', color: theme.colors.textMuted }}>(สาย {a.group})</span>
                    </div>
                    <div className="text-end text-nowrap d-flex align-items-center gap-2">
                      <span style={{ color: theme.colors.accent, fontWeight: 700 }}>⏰ {a.arrivalTime} น.</span>
                      <span style={{ fontSize: '0.7rem', color: theme.colors.textMuted }}>
                        {a.maxMatches >= 99 ? 'ไม่จำกัด' : `${a.maxMatches} นัด`}
                      </span>
                      {stKey !== 'waiting' && (
                        <Badge bg={meta.bg} text={meta.text} style={{ fontSize: '0.65rem' }}>
                          {stKey === 'playing' && a.tableNo ? a.tableNo : meta.label}
                        </Badge>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {limits.posterWatermark && (
              <div className="text-center mt-2 pt-2" style={{ borderTop: `1px solid ${theme.colors.border}`, fontSize: '0.7rem', color: theme.colors.textMuted }}>
                🎱 Powered by Snooker League Pro
              </div>
            )}
          </div>
        </Modal.Body>
        <Modal.Footer style={{ background: 'var(--slp-surface)', borderColor: 'var(--slp-border)' }} className="d-flex flex-wrap gap-1">
          <Button variant="secondary" size="sm" onClick={() => setShowShareModal(false)}>ปิด</Button>
          <Button size="sm" className="slp-btn-outline d-inline-flex align-items-center gap-1" onClick={handleCopyLine}>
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
