import { Modal, Button, Badge } from 'react-bootstrap'
import { BookOpen } from 'lucide-react'
import { DEFAULT_HANDICAP_CONFIG } from './handicapEngine'

export default function HandicapRulesModal({ show, onHide, config }) {
  const cfg = { ...DEFAULT_HANDICAP_CONFIG, ...(config || {}) }
  const s1 = cfg.step1 ?? 2
  const s2 = cfg.step2 ?? 4
  const minPct = cfg.minPct ?? 80

  const rows = [
    {
      range: `น้อยกว่า ${cfg.t1.toFixed(2)}`,
      adj: `+${s2} แต้ม (เพิ่ม 2 ขั้น)`,
      color: '#10b981',
      desc: 'ผลงานต่ำกว่าเกณฑ์ → ได้รับแต้มต่อเพิ่มขึ้น'
    },
    {
      range: `${cfg.t1.toFixed(2)} – ${cfg.t2.toFixed(2)}`,
      adj: `+${s1} แต้ม (เพิ่ม 1 ขั้น)`,
      color: '#10b981',
      desc: 'ผลงานค่อนข้างต่ำ → ได้รับแต้มต่อเพิ่ม 1 ขั้น'
    },
    {
      range: `2.00 – ${cfg.t3.toFixed(2)}`,
      adj: '0 (คงเดิม)',
      color: 'var(--slp-text-muted)',
      desc: 'ฟอร์มสมดุลตามระดับแต้มต่อ → ไม่มีการปรับ'
    },
    {
      range: `3.01 – ${cfg.t4.toFixed(2)}`,
      adj: `-${s1} แต้ม (ลด 1 ขั้น)`,
      color: '#ef4444',
      desc: 'ฟอร์มดีต่อเนื่อง → ลดแต้มต่อลง 1 ขั้น'
    },
    {
      range: `มากกว่า ${cfg.t4.toFixed(2)}`,
      adj: `-${s2} แต้ม (ลด 2 ขั้น)`,
      color: '#ef4444',
      desc: 'ฟอร์มร้อนแรงมาก → ลดแต้มต่อลง 2 ขั้น'
    }
  ]

  return (
    <Modal show={show} onHide={onHide} centered scrollable>
      <Modal.Header closeButton style={{ background: 'var(--slp-surface)', color: 'var(--slp-text)', borderColor: 'var(--slp-border)' }}>
        <Modal.Title className="fs-6 fw-bold d-flex align-items-center gap-2">
          <BookOpen size={17} className="slp-primary-text" /> กติกาและเกณฑ์การปรับแต้มต่อ
        </Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ background: 'var(--slp-bg)', color: 'var(--slp-text)', maxHeight: '72vh', overflowY: 'auto' }} className="d-flex flex-column gap-3">
        <div className="slp-card-alt p-3 small">
          <div className="fw-bold mb-1 text-info">1. วิธีคำนวณคะแนนเฉลี่ยต่อแมตช์</div>
          <div className="slp-muted">
            <code>คะแนนเฉลี่ย = คะแนนรวมทั้งหมด ÷ จำนวนแมตช์ที่แข่ง</code>
          </div>
          <div className="fw-bold mt-2 mb-1 text-info">2. เงื่อนไขการปรับแต้มต่อจริง</div>
          <div className="slp-muted">
            ต้องแข่งขันครบอย่างน้อย <Badge bg="success">{minPct}%</Badge> ของจำนวนคู่แข่งทั้งหมดในซีซั่น จึงจะนำผลไปปรับแต้มต่อจริงในซีซั่นถัดไป
            <br />
            *(ระหว่างที่ยังแข่งไม่ครบ {minPct}% ระบบจะแสดงเป็น <strong>"คาดการณ์สด Real-Time"</strong> เพื่อให้ดูแนวโน้มล่วงหน้าได้ตลอดเวลา)*
          </div>
        </div>

        <div className="table-responsive">
          <table className="slp-table" style={{ fontSize: '0.82rem' }}>
            <thead>
              <tr>
                <th>คะแนนเฉลี่ย / แมตช์</th>
                <th className="text-center">การปรับแต้มต่อ</th>
                <th>คำอธิบาย</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.range}>
                  <td className="fw-bold text-nowrap">{r.range}</td>
                  <td className="text-center fw-bold text-nowrap" style={{ color: r.color }}>
                    {r.adj}
                  </td>
                  <td className="slp-muted">{r.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="slp-card-alt p-2 px-3 small slp-muted">
          <strong>ตัวอย่าง:</strong> แต้มต่อเดิม <code>+4</code> หากจบซีซั่นด้วยคะแนนเฉลี่ย <code>3.25</code> (และแข่งครบ {minPct}%) → ลด 1 ขั้น (<code>-{s1}</code>) → แต้มต่อซีซั่นใหม่จะเป็น <strong>{4 - s1}</strong>
        </div>
      </Modal.Body>
      <Modal.Footer style={{ background: 'var(--slp-surface)', borderColor: 'var(--slp-border)' }}>
        <Button size="sm" className="slp-btn-primary px-4" onClick={onHide}>เข้าใจแล้ว</Button>
      </Modal.Footer>
    </Modal>
  )
}
