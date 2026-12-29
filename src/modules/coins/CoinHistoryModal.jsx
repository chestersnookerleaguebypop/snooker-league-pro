import { useEffect, useState } from 'react'
import { Modal, Button, Form, Badge } from 'react-bootstrap'
import { Coins, History } from 'lucide-react'
import { useLeague } from '../../core/leagueContext'

export default function CoinHistoryModal({ show, onHide, initialPlayerId = 'ALL' }) {
  const { leagueData } = useLeague()
  const [playerFilter, setPlayerFilter] = useState(initialPlayerId || 'ALL')

  useEffect(() => {
    if (show) {
      setPlayerFilter(initialPlayerId || 'ALL')
    }
  }, [show, initialPlayerId])

  const players = leagueData?.players || []
  const logs = leagueData?.coinLogs || []

  const filtered = playerFilter === 'ALL'
    ? logs
    : logs.filter((l) => l.playerId === playerFilter)

  return (
    <Modal show={show} onHide={onHide} centered size="lg">
      <Modal.Header
        closeButton
        style={{ background: 'var(--slp-surface)', color: 'var(--slp-text)', borderColor: 'var(--slp-border)' }}
      >
        <Modal.Title className="fs-6 fw-bold d-flex align-items-center gap-2">
          <History size={18} className="slp-accent-text" /> ประวัติเข้า-ออกของ Coin (Coin Ledger)
        </Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ background: 'var(--slp-bg)', color: 'var(--slp-text)', maxHeight: '72vh', overflowY: 'auto' }}>
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div className="small slp-muted">
            แสดงประวัติการลงเชียร์ การแก้ไข และรับรางวัลคอยน์ ({filtered.length} รายการ)
          </div>
          <div style={{ minWidth: 200 }}>
            <Form.Select
              size="sm"
              className="slp-select"
              value={playerFilter}
              onChange={(e) => setPlayerFilter(e.target.value)}
            >
              <option value="ALL">นักกีฬาทุกคน</option>
              {players.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (คงเหลือ {p.coins || 0})
                </option>
              ))}
            </Form.Select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="slp-card p-4 text-center slp-muted small">
            ยังไม่มีประวัติการเคลื่อนไหวของคอยน์สำหรับรายการที่เลือก
          </div>
        ) : (
          <div className="d-flex flex-column gap-2">
            {filtered.map((item) => {
              const isPlus = Number(item.delta) >= 0
              return (
                <div
                  key={item.id}
                  className="slp-card-alt px-3 py-2 d-flex justify-content-between align-items-center flex-wrap gap-2 small"
                >
                  <div>
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      <strong>{item.playerName}</strong>
                      <Badge bg="dark">{item.matchTitle || 'ระบบคอยน์'}</Badge>
                      <span className="slp-muted" style={{ fontSize: '0.74rem' }}>{item.time}</span>
                    </div>
                    <div className="slp-muted mt-1">{item.reason}</div>
                  </div>
                  <div className="text-end flex-shrink-0">
                    <div className={`fw-bold fs-6 ${isPlus ? 'text-success' : 'text-danger'}`}>
                      {isPlus ? '+' : ''}{Number(item.delta).toLocaleString()} 🪙
                    </div>
                    <div style={{ fontSize: '0.72rem' }} className="slp-muted d-inline-flex align-items-center gap-1">
                      <Coins size={11} /> คงเหลือ {Number(item.balanceAfter ?? 0).toLocaleString()}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Modal.Body>
      <Modal.Footer style={{ background: 'var(--slp-surface)', borderColor: 'var(--slp-border)' }}>
        <Button size="sm" variant="secondary" onClick={onHide}>ปิด</Button>
      </Modal.Footer>
    </Modal>
  )
}
