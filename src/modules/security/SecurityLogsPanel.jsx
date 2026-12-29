import { useState } from 'react'
import { Row, Col, Form, Button, Badge } from 'react-bootstrap'
import { Ban, Unlock, Trash2, Bot, ShieldAlert } from 'lucide-react'
import toast from 'react-hot-toast'
import {
  getSecurityLogs,
  getBlockedIps,
  blockIpAddress,
  unblockIpAddress,
  clearSecurityLogs
} from '../../core/securityLogger'

export default function SecurityLogsPanel({ leagues = [] }) {
  const [logs, setLogs] = useState(() => getSecurityLogs())
  const [blockedIps, setBlockedIps] = useState(() => getBlockedIps())
  const [leagueFilter, setLeagueFilter] = useState('ALL')
  const [verdictFilter, setVerdictFilter] = useState('all')
  const [manualIp, setManualIp] = useState('')
  const [manualReason, setManualReason] = useState('')

  const refresh = () => {
    setLogs(getSecurityLogs())
    setBlockedIps(getBlockedIps())
  }

  const handleManualBlock = (e) => {
    e.preventDefault()
    if (!manualIp.trim()) return
    blockIpAddress({
      ip: manualIp.trim(),
      leagueSlug: leagueFilter === 'ALL' ? 'all' : leagueFilter,
      reason: manualReason.trim() || 'Super Admin บล็อกด้วยตนเอง'
    })
    setManualIp('')
    setManualReason('')
    toast.success(`🚫 บล็อก IP ${manualIp.trim()} เรียบร้อย`)
    refresh()
  }

  const handleUnblock = (ip) => {
    unblockIpAddress(ip)
    toast.success(`🔓 ปลดบล็อก IP ${ip} เรียบร้อย`)
    refresh()
  }

  const handleSimulateBot = () => {
    const fakeIp = `45.134.${Math.floor(10 + Math.random() * 200)}.${Math.floor(10 + Math.random() * 200)}`
    const targetSlug = leagues[0]?.slug || 'demo-pro'
    blockIpAddress({
      ip: fakeIp,
      leagueSlug: targetSlug,
      reason: 'Auto-Block: ตรวจพบบอทเข้าชมเกิน 2 ครั้ง (3 ครั้ง) + ส่ง Email แจ้งเตือนแล้ว',
      loc: 'Amsterdam, NL'
    })
    toast.success(`🤖 จำลองบอทสำเร็จ! Auto-Block IP ${fakeIp} อัตโนมัติ`)
    refresh()
  }

  const handleClear = () => {
    if (!window.confirm('ล้างประวัติ Security Logs ทั้งหมดใช่หรือไม่?')) return
    clearSecurityLogs()
    refresh()
    toast.success('ล้างประวัติ Logs แล้ว')
  }

  const blockedSet = new Set(blockedIps.map((b) => b.ip))

  const filteredLogs = logs.filter((l) => {
    if (leagueFilter !== 'ALL' && l.leagueSlug !== leagueFilter) return false
    if (verdictFilter !== 'all' && l.verdict !== verdictFilter) return false
    return true
  })

  return (
    <div className="d-flex flex-column gap-3">
      {/* Blocked IPs Card */}
      <div className="slp-card p-3 p-md-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
              <ShieldAlert size={18} className="text-danger" /> รายการ IP ที่ถูกบล็อก ({blockedIps.length})
            </h5>
            <div className="small text-secondary">
              ระบบ Auto-Block บล็อกบอทอัตโนมัติเมื่อเข้าเกิน 2 ครั้ง พร้อมแจ้งเตือนทาง Email (ไม่กินเครดิต LINE)
            </div>
          </div>
          <Button size="sm" variant="outline-warning" className="d-inline-flex align-items-center gap-1" onClick={handleSimulateBot}>
            <Bot size={14} /> จำลองบอท Auto-Block
          </Button>
        </div>

        <Form onSubmit={handleManualBlock} className="mb-3">
          <Row className="g-2 align-items-end">
            <Col xs={12} sm={4}>
              <Form.Control
                size="sm"
                className="slp-input"
                placeholder="ระบุ IP ที่ต้องการบล็อก เช่น 203.150.x.x"
                value={manualIp}
                onChange={(e) => setManualIp(e.target.value)}
                required
              />
            </Col>
            <Col xs={8} sm={5}>
              <Form.Control
                size="sm"
                className="slp-input"
                placeholder="เหตุผล (เช่น สแปม / บอท)"
                value={manualReason}
                onChange={(e) => setManualReason(e.target.value)}
              />
            </Col>
            <Col xs={4} sm={3}>
              <Button type="submit" size="sm" variant="danger" className="w-100 d-inline-flex align-items-center justify-content-center gap-1">
                <Ban size={13} /> บล็อก IP
              </Button>
            </Col>
          </Row>
        </Form>

        {blockedIps.length === 0 ? (
          <div className="small text-secondary text-center py-2">ไม่มี IP ที่ถูกบล็อกในขณะนี้</div>
        ) : (
          <div className="d-flex flex-column gap-2">
            {blockedIps.map((b) => (
              <div key={b.ip} className="slp-card-alt px-3 py-2 d-flex justify-content-between align-items-center flex-wrap gap-2 small">
                <div>
                  <span className="font-monospace text-danger fw-bold">{b.ip}</span>{' '}
                  <Badge bg="dark">/{b.leagueSlug}</Badge>{' '}
                  <span className="text-secondary">{b.blockedAt}</span>
                  <div className="text-secondary">{b.reason}</div>
                </div>
                <Button size="sm" variant="outline-success" className="d-inline-flex align-items-center gap-1" onClick={() => handleUnblock(b.ip)}>
                  <Unlock size={13} /> ปลดบล็อก
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Audit & Visitor Logs */}
      <div className="slp-card p-3 p-md-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <h5 className="fw-bold mb-0">🕵️ ประวัติการเข้าใช้งาน &amp; Admin Audit Logs ({filteredLogs.length})</h5>
          <div className="d-flex flex-wrap gap-2">
            <Form.Select size="sm" className="slp-select" style={{ width: 160 }} value={leagueFilter} onChange={(e) => setLeagueFilter(e.target.value)}>
              <option value="ALL">ทุกลีคทั้งหมด</option>
              {leagues.map((l) => (
                <option key={l.id} value={l.slug}>/{l.slug}</option>
              ))}
            </Form.Select>
            <Form.Select size="sm" className="slp-select" style={{ width: 130 }} value={verdictFilter} onChange={(e) => setVerdictFilter(e.target.value)}>
              <option value="all">ทุกประเภท</option>
              <option value="thai">🇹🇭 คนไทย</option>
              <option value="admin">🛡️ Admin</option>
              <option value="bot">🤖 บอท</option>
            </Form.Select>
            <Button size="sm" variant="outline-danger" onClick={handleClear} title="ล้างประวัติ Logs">
              <Trash2 size={14} />
            </Button>
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="small text-secondary text-center py-3">ไม่พบรายการ Logs ในเงื่อนไขที่เลือก</div>
        ) : (
          <div className="d-flex flex-column gap-2">
            {filteredLogs.map((log) => {
              const isBlocked = blockedSet.has(log.ip)
              return (
                <div key={log.id} className="slp-card-alt px-3 py-2 d-flex justify-content-between align-items-center flex-wrap gap-2 small">
                  <div>
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      <span className="font-monospace text-warning fw-bold">{log.ip}</span>
                      <Badge bg="dark">/{log.leagueSlug}</Badge>
                      <Badge bg={log.verdict === 'bot' ? 'danger' : log.verdict === 'admin' ? 'warning' : 'success'} text={log.verdict === 'admin' ? 'dark' : 'light'}>
                        {log.verdict === 'bot' ? '🤖 บอท' : log.verdict === 'admin' ? '🛡️ Admin' : '🇹🇭 คนไทย'}
                      </Badge>
                      {isBlocked && <Badge bg="danger">🚫 ถูกบล็อก</Badge>}
                    </div>
                    <div className="text-secondary mt-1">
                      {log.time} • {log.loc} • {log.action}
                    </div>
                  </div>
                  {!isBlocked && log.ip !== 'Local Device' && (
                    <Button
                      size="sm"
                      variant="outline-danger"
                      className="py-0 px-2"
                      onClick={() => {
                        blockIpAddress({ ip: log.ip, leagueSlug: log.leagueSlug, loc: log.loc })
                        toast.success(`บล็อก IP ${log.ip} แล้ว`)
                        refresh()
                      }}
                    >
                      <Ban size={12} /> บล็อก
                    </Button>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
