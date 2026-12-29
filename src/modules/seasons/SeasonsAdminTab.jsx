import { useState } from 'react'
import { Row, Col, Form, Button, Badge } from 'react-bootstrap'
import { Calendar, PlusCircle, SlidersHorizontal } from 'lucide-react'
import toast from 'react-hot-toast'
import { useLeague } from '../../core/leagueContext'

const FRAME_OPTIONS = [2, 3, 4, 5, 6, 7, 9, 10]

export default function SeasonsAdminTab() {
  const { league, leagueData, expiry, updateLeagueData } = useLeague()
  const [seasonName, setSeasonName] = useState('')
  const [minPct, setMinPct] = useState('90')
  const [newMaxFrames, setNewMaxFrames] = useState('3')

  if (!league) return null
  const seasons = leagueData?.seasons || []
  const locked = expiry.isExpired

  const handleAddSeason = (e) => {
    e.preventDefault()
    if (locked) return toast.error('ซอฟต์แวร์หมดอายุ กรุณาต่ออายุก่อนแก้ไข')
    if (!seasonName.trim()) return
    const next = {
      id: `sea_${Date.now().toString(36)}`,
      name: seasonName.trim(),
      status: 'active',
      startDate: new Date().toISOString().slice(0, 10),
      closeDate: '',
      minMatchPct: Number(minPct || 90),
      maxFrames: Number(newMaxFrames || 3),
      withdrawn: []
    }
    updateLeagueData((prev) => ({
      ...prev,
      seasons: [next, ...(prev.seasons || [])]
    }))
    setSeasonName('')
    toast.success(`สร้างซีซั่น "${next.name}" (สูงสุด ${next.maxFrames} เฟรม) เรียบร้อย!`)
  }

  const toggleStatus = (id) => {
    if (locked) return
    updateLeagueData((prev) => ({
      ...prev,
      seasons: (prev.seasons || []).map((s) =>
        s.id === id ? { ...s, status: s.status === 'active' ? 'closed' : 'active' } : s
      )
    }))
    toast.success('อัปเดตสถานะซีซั่นเรียบร้อย')
  }

  const handleMaxFramesChange = (id, nextFrames) => {
    if (locked) return
    const val = Number(nextFrames || 3)
    updateLeagueData((prev) => ({
      ...prev,
      seasons: (prev.seasons || []).map((s) =>
        s.id === id ? { ...s, maxFrames: val } : s
      )
    }))
    toast.success(`ตั้งค่าเฟรมสูงสุดเป็น 0–${val} เฟรมแล้ว (อัปเดต Dropdown หน้าบันทึกผลทันที)`)
  }

  return (
    <div className="slp-card p-3 p-md-4">
      <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
        <Calendar size={18} className="slp-primary-text" /> จัดการซีซั่น &amp; กติกา (จำนวนเฟรม / เกณฑ์ 90%)
      </h5>

      <Form onSubmit={handleAddSeason} className="mb-4">
        <Row className="g-2 align-items-end">
          <Col xs={12} sm={4}>
            <Form.Label className="small fw-semibold">ชื่อซีซั่นใหม่</Form.Label>
            <Form.Control
              className="slp-input"
              placeholder="เช่น Season 2"
              value={seasonName}
              onChange={(e) => setSeasonName(e.target.value)}
              disabled={locked}
              required
            />
          </Col>
          <Col xs={6} sm={3}>
            <Form.Label className="small fw-semibold">เฟรมสูงสุดต่อแมตช์</Form.Label>
            <Form.Select
              className="slp-select"
              value={newMaxFrames}
              onChange={(e) => setNewMaxFrames(e.target.value)}
              disabled={locked}
            >
              {FRAME_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  0–{n} เฟรม (ชนะ {n} เฟรม)
                </option>
              ))}
            </Form.Select>
          </Col>
          <Col xs={6} sm={2}>
            <Form.Label className="small fw-semibold">เกณฑ์ขั้นต่ำ (%)</Form.Label>
            <Form.Control
              type="number"
              min="50"
              max="100"
              className="slp-input"
              value={minPct}
              onChange={(e) => setMinPct(e.target.value)}
              disabled={locked}
            />
          </Col>
          <Col xs={12} sm={3}>
            <Button type="submit" className="slp-btn-primary w-100 d-inline-flex align-items-center justify-content-center gap-1" disabled={locked}>
              <PlusCircle size={14} /> สร้างซีซั่น
            </Button>
          </Col>
        </Row>
      </Form>

      <div className="d-flex flex-column gap-2">
        {seasons.map((s) => {
          const curFrames = Number(s.maxFrames || 3)
          return (
            <div key={s.id} className="slp-card-alt p-3 d-flex justify-content-between align-items-center flex-wrap gap-3">
              <div>
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <strong>{s.name}</strong>
                  <Badge bg={s.status === 'active' ? 'success' : 'secondary'}>
                    {s.status === 'active' ? 'กำลังแข่งขัน' : 'ปิดซีซั่นแล้ว'}
                  </Badge>
                </div>
                <div className="small slp-muted mt-1">
                  เริ่ม {s.startDate || '-'} • เกณฑ์ขั้นต่ำ {s.minMatchPct || 90}% • ตัวเลือกเฟรมหน้าบันทึกผล: <strong className="slp-primary-text">0–{curFrames} เฟรม</strong>
                </div>
              </div>

              <div className="d-flex align-items-center gap-2 flex-wrap">
                <div className="d-flex align-items-center gap-1">
                  <SlidersHorizontal size={14} className="slp-muted" />
                  <Form.Select
                    size="sm"
                    className="slp-select"
                    style={{ width: 145 }}
                    value={curFrames}
                    disabled={locked}
                    onChange={(e) => handleMaxFramesChange(s.id, e.target.value)}
                  >
                    {FRAME_OPTIONS.map((n) => (
                      <option key={n} value={n}>สูงสุด {n} เฟรม (0–{n})</option>
                    ))}
                  </Form.Select>
                </div>
                <Button size="sm" className="slp-btn-outline" disabled={locked} onClick={() => toggleStatus(s.id)}>
                  {s.status === 'active' ? 'ปิดซีซั่น' : 'เปิดอีกครั้ง'}
                </Button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
