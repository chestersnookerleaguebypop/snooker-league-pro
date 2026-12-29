import { Row, Col, Button, Badge } from 'react-bootstrap'
import { Radio, Lock, Plus, Minus, RotateCcw } from 'lucide-react'
import { useLeague } from '../../core/leagueContext'
import ClubLogo from '../branding/ClubLogo'

export default function LiveScorePage() {
  const { league, leagueData, features, isAdmin, expiry, updateLeagueData } = useLeague()

  if (!league) return null
  if (!features.liveScore) {
    return (
      <div className="slp-card p-4 text-center">
        <Lock size={32} className="slp-muted mb-2" />
        <h5 className="fw-bold mb-1">หน้าจอถ่ายทอดสด (Live TV) เฉพาะแพ็กเกจ Pro ขึ้นไป</h5>
        <div className="small slp-muted">สามารถลองสลับเป็น Pro หรือ Advance ในแถบ Demo สด เพื่อดูหน้าจอทีวีได้เลย</div>
      </div>
    )
  }

  const live = leagueData?.liveMatch || {
    tableNo: 'Table 1',
    p1Name: 'Player 1',
    p2Name: 'Player 2',
    p1Frames: 0,
    p2Frames: 0,
    p1Break: 0,
    p2Break: 0,
    bestOf: 5
  }

  const locked = expiry.isExpired
  const adjust = (field, delta) => {
    if (!isAdmin || locked) return
    updateLeagueData((prev) => ({
      ...prev,
      liveMatch: {
        ...live,
        [field]: Math.max(0, Number(live[field] || 0) + delta)
      }
    }))
  }

  const resetLive = () => {
    if (!isAdmin || locked) return
    updateLeagueData((prev) => ({
      ...prev,
      liveMatch: { ...live, p1Frames: 0, p2Frames: 0, p1Break: 0, p2Break: 0 }
    }))
  }

  return (
    <div className="slp-card p-3 p-md-5 text-center" style={{ border: '2px solid var(--slp-primary)' }}>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div className="d-flex align-items-center gap-2">
          <ClubLogo logoUrl={league.branding?.logoUrl} clubName={league.name} variant="navbar" />
          <div className="text-start">
            <div className="fw-bold">{league.name}</div>
            <div className="small slp-muted">{live.tableNo} • Best of {live.bestOf}</div>
          </div>
        </div>
        <Badge bg="danger" className="px-3 py-2 d-inline-flex align-items-center gap-1">
          <Radio size={14} /> LIVE SCOREBOARD
        </Badge>
      </div>

      <Row className="g-3 align-items-center">
        <Col xs={5}>
          <div className="slp-card-alt p-3 p-md-4">
            <div className="fw-bold fs-5 text-truncate mb-2">{live.p1Name}</div>
            <div className="fw-bold slp-primary-text" style={{ fontSize: '3.2rem', lineHeight: 1 }}>
              {live.p1Frames}
            </div>
            <div className="small slp-muted mt-2">Break: <strong className="slp-accent-text">{live.p1Break}</strong></div>
            {isAdmin && !locked && (
              <div className="d-flex justify-content-center gap-2 mt-3">
                <Button size="sm" className="slp-btn-outline" onClick={() => adjust('p1Frames', -1)}><Minus size={14} /></Button>
                <Button size="sm" className="slp-btn-primary" onClick={() => adjust('p1Frames', 1)}><Plus size={14} /></Button>
              </div>
            )}
          </div>
        </Col>
        <Col xs={2}>
          <div className="fw-bold fs-4 slp-accent-text">VS</div>
          <div className="small slp-muted">({live.bestOf})</div>
        </Col>
        <Col xs={5}>
          <div className="slp-card-alt p-3 p-md-4">
            <div className="fw-bold fs-5 text-truncate mb-2">{live.p2Name}</div>
            <div className="fw-bold slp-primary-text" style={{ fontSize: '3.2rem', lineHeight: 1 }}>
              {live.p2Frames}
            </div>
            <div className="small slp-muted mt-2">Break: <strong className="slp-accent-text">{live.p2Break}</strong></div>
            {isAdmin && !locked && (
              <div className="d-flex justify-content-center gap-2 mt-3">
                <Button size="sm" className="slp-btn-outline" onClick={() => adjust('p2Frames', -1)}><Minus size={14} /></Button>
                <Button size="sm" className="slp-btn-primary" onClick={() => adjust('p2Frames', 1)}><Plus size={14} /></Button>
              </div>
            )}
          </div>
        </Col>
      </Row>

      {isAdmin && !locked && (
        <div className="mt-4">
          <Button size="sm" variant="outline-secondary" className="d-inline-flex align-items-center gap-1" onClick={resetLive}>
            <RotateCcw size={13} /> รีเซ็ตสกอร์บอร์ดสด
          </Button>
        </div>
      )}
    </div>
  )
}
