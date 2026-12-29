import { useState } from 'react'
import { Row, Col, Form, Button, Badge, Alert, Modal } from 'react-bootstrap'
import { CheckCircle2, Trash2, UserPlus, Lock, Upload, Receipt, Eye, RefreshCw, Undo2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { useLeague } from '../../core/leagueContext'

export default function RegistrationAdminTab() {
  const { league, leagueData, features, expiry, selectedSeason, activeSeasonObj, seasonRegistrations, updateLeagueData } = useLeague()
  const financeCfg = leagueData?.finance || { entryFee: 500, depositFee: 300 }
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [group, setGroup] = useState('รอจับสาย')
  const [entryFee, setEntryFee] = useState(String(financeCfg.entryFee ?? 500))
  const [deposit, setDeposit] = useState(String(financeCfg.depositFee ?? 300))
  const [depositCarriedOver, setDepositCarriedOver] = useState(false)
  const [slipUrl, setSlipUrl] = useState('')
  const [previewSlip, setPreviewSlip] = useState(null) // { name, slipUrl }

  if (!league) return null
  if (!features.registration) {
    return (
      <div className="slp-card p-3 p-md-4">
        <h5 className="fw-bold mb-2">📝 ระบบรับสมัครออนไลน์ &amp; เงินประกัน</h5>
        <Alert variant="secondary" className="mb-0 small d-flex align-items-center gap-2">
          <Lock size={16} /> พร้อมใช้งานในแพ็กเกจ <strong>Pro</strong> และ <strong>Advance</strong>
        </Alert>
      </div>
    )
  }

  const registrations = seasonRegistrations || []
  const locked = expiry.isExpired
  const totalDeposit = registrations
    .filter((r) => r.status === 'approved' && !r.depositRefunded)
    .reduce((acc, r) => acc + Number(r.deposit || 0), 0)
  const carriedDeposit = registrations
    .filter((r) => r.status === 'approved' && !r.depositRefunded && r.depositCarriedOver)
    .reduce((acc, r) => acc + Number(r.deposit || 0), 0)

  const readImageFile = (file, onDone) => {
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      return toast.error('รูปสลิปต้องขนาดไม่เกิน 2 MB')
    }
    const reader = new FileReader()
    reader.onload = () => onDone(reader.result)
    reader.readAsDataURL(file)
  }

  const handleNewSlipFile = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    readImageFile(file, (dataUrl) => {
      setSlipUrl(dataUrl)
      toast.success('แนบรูปสลิปพร้อมบันทึกแล้ว!')
    })
  }

  const handleUpdateExistingSlip = (regId, regName, e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (locked) return toast.error('ซอฟต์แวร์หมดอายุ กรุณาต่ออายุก่อนแก้ไข')
    readImageFile(file, (dataUrl) => {
      updateLeagueData((prev) => ({
        ...prev,
        registrations: (prev.registrations || []).map((r) =>
          r.id === regId ? { ...r, slipUrl: dataUrl } : r
        )
      }))
      toast.success(`อัปเดตรูปสลิปของ "${regName}" เรียบร้อย!`)
    })
  }

  const handleAdd = (e) => {
    e.preventDefault()
    if (locked) return toast.error('ซอฟต์แวร์หมดอายุ กรุณาต่ออายุก่อนแก้ไข')
    if (!name.trim()) return
    const feeNum = Number(entryFee || 0)
    const depNum = Number(deposit || 0)
    const item = {
      id: `reg_${Date.now().toString(36)}`,
      season: selectedSeason || activeSeasonObj?.name || 'Season 1',
      name: name.trim(),
      phone: phone.trim() || '-',
      group,
      entryFee: feeNum,
      deposit: depNum,
      depositCarriedOver,
      depositRefunded: false,
      amountDue: depositCarriedOver ? feeNum : feeNum + depNum,
      slipUrl: slipUrl || '',
      status: 'pending',
      date: new Date().toISOString().slice(0, 10)
    }
    updateLeagueData((prev) => ({
      ...prev,
      registrations: [item, ...(prev.registrations || [])]
    }))
    setName('')
    setPhone('')
    setDepositCarriedOver(false)
    setSlipUrl('')
    toast.success(
      depositCarriedOver
        ? `เพิ่มใบสมัคร "${item.name}" (🔄 ยกยอดเงินประกัน • ชำระเฉพาะค่าสมัคร ฿${feeNum.toLocaleString()}) เรียบร้อย!`
        : 'เพิ่มใบสมัครใหม่เรียบร้อย!'
    )
  }

  const handleApprove = (reg) => {
    if (locked) return
    updateLeagueData((prev) => {
      const existingPlayer = (prev.players || []).find(
        (p) => p.name.trim().toLowerCase() === reg.name.trim().toLowerCase()
      )
      const newPlayerId = existingPlayer ? existingPlayer.id : `p_${Date.now().toString(36)}`
      const nextPlayers = existingPlayer
        ? prev.players
        : [
            ...(prev.players || []),
            {
              id: newPlayerId,
              name: reg.name,
              short_code: reg.name.slice(0, 3).toUpperCase(),
              group_name: reg.group || 'รอจับสาย',
              handicap: '0',
              coins: features.coins ? 100 : 0,
              highBreak: 0,
              title: ''
            }
          ]
      const targetSeasonName = reg.season || selectedSeason || activeSeasonObj?.name
      const nextSeasons = (prev.seasons || []).map((s) => {
        if (s.name !== targetSeasonName || !Array.isArray(s.roster)) return s
        if (s.roster.some((entry) => entry.playerId === newPlayerId)) return s
        return {
          ...s,
          roster: [...s.roster, { playerId: newPlayerId, group_name: reg.group || 'รอจับสาย', handicap: existingPlayer?.handicap || '0' }]
        }
      })
      const feeAmt = Number(reg.entryFee ?? prev.finance?.entryFee ?? 0)
      const nextFinance = prev.finance || { entryFee: 500, depositFee: 300, prizes: [], transactions: [] }
      const nextTransactions =
        feeAmt > 0
          ? [
              {
                id: `tx_reg_${Date.now().toString(36)}`,
                date: new Date().toISOString().slice(0, 10),
                type: 'income',
                category: 'ค่าสมัคร',
                title: `ค่าสมัคร${reg.depositCarriedOver ? ' (ยกยอดประกัน)' : ''}: ${reg.name} (${reg.group === 'รอจับสาย' ? 'รอจับสาย' : `สาย ${reg.group}`})`,
                amount: feeAmt
              },
              ...(nextFinance.transactions || [])
            ]
          : nextFinance.transactions || []

      return {
        ...prev,
        players: nextPlayers,
        seasons: nextSeasons,
        finance: { ...nextFinance, transactions: nextTransactions },
        registrations: (prev.registrations || []).map((r) =>
          r.id === reg.id ? { ...r, status: 'approved' } : r
        )
      }
    })
    toast.success(`อนุมัติ "${reg.name}" และเพิ่มเข้าตารางนักกีฬาอัตโนมัติแล้ว!`)
  }

  const handleToggleRefundDeposit = (reg) => {
    if (locked) return
    const nextRefunded = !reg.depositRefunded
    updateLeagueData((prev) => ({
      ...prev,
      registrations: (prev.registrations || []).map((r) =>
        r.id === reg.id ? { ...r, depositRefunded: nextRefunded } : r
      )
    }))
    toast.success(nextRefunded ? `บันทึกคืนเงินประกันให้ "${reg.name}" แล้ว` : `ยกเลิกสถานะคืนเงินประกันของ "${reg.name}"`)
  }

  const handleDelete = (id) => {
    if (locked) return
    updateLeagueData((prev) => ({
      ...prev,
      registrations: (prev.registrations || []).filter((r) => r.id !== id)
    }))
    toast.success('ลบรายการสมัครแล้ว')
  }

  return (
    <div className="slp-card p-3 p-md-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h5 className="fw-bold mb-0">
            📝 รับสมัคร &amp; แนบสลิปเงินประกัน ({registrations.length} รายการ){selectedSeason ? ` • ${selectedSeason}` : ''}
          </h5>
          <div className="small slp-muted">
            ยอดเงินประกันคงถืออยู่: <strong className="slp-accent-text">฿{totalDeposit.toLocaleString()}</strong>
            {carriedDeposit > 0 && <span className="ms-2 text-info">(🔄 ยกยอดมา ฿{carriedDeposit.toLocaleString()})</span>}
          </div>
        </div>
      </div>

      <Form onSubmit={handleAdd} className="mb-4">
        <Row className="g-2 align-items-end">
          <Col xs={12} sm={3}>
            <Form.Label className="small fw-semibold">ชื่อผู้สมัคร</Form.Label>
            <Form.Control className="slp-input" placeholder="เช่น พีท บางแค" value={name} onChange={(e) => setName(e.target.value)} disabled={locked} required />
          </Col>
          <Col xs={6} sm={2}>
            <Form.Label className="small fw-semibold">เบอร์โทร</Form.Label>
            <Form.Control className="slp-input" placeholder="08x-xxx-xxxx" value={phone} onChange={(e) => setPhone(e.target.value)} disabled={locked} />
          </Col>
          <Col xs={6} sm={2}>
            <Form.Label className="small fw-semibold">สาย</Form.Label>
            <Form.Select className="slp-select" value={group} onChange={(e) => setGroup(e.target.value)} disabled={locked}>
              <option value="รอจับสาย">รอจับสาย</option>
              <option value="A">สาย A</option>
              <option value="B">สาย B</option>
              <option value="C">สาย C</option>
              <option value="D">สาย D</option>
            </Form.Select>
          </Col>
          <Col xs={6} sm={2}>
            <Form.Label className="small fw-semibold">ค่าสมัคร (฿)</Form.Label>
            <Form.Control type="number" className="slp-input" value={entryFee} onChange={(e) => setEntryFee(e.target.value)} disabled={locked} />
          </Col>
          <Col xs={6} sm={3}>
            <Form.Label className="small fw-semibold">เงินประกัน (฿)</Form.Label>
            <Form.Control type="number" className="slp-input" value={deposit} onChange={(e) => setDeposit(e.target.value)} disabled={locked} />
          </Col>
          <Col xs={12}>
            <div className="slp-card-alt px-3 py-2 d-flex justify-content-between align-items-center flex-wrap gap-2">
              <Form.Check
                type="checkbox"
                id="reg-carry-deposit"
                checked={depositCarriedOver}
                disabled={locked}
                onChange={(e) => setDepositCarriedOver(e.target.checked)}
                label={
                  <span className="small fw-semibold">
                    🔄 ยกยอดเงินประกันจากซีซั่นก่อน <span className="slp-muted fw-normal">(นักกีฬาเก่าเล่นต่อ — จ่ายเฉพาะค่าสมัคร ไม่ต้องโอนเงินประกันซ้ำ)</span>
                  </span>
                }
              />
              <Badge bg={depositCarriedOver ? 'info' : 'secondary'} text={depositCarriedOver ? 'dark' : 'light'}>
                ยอดโอนจริง: ฿{(depositCarriedOver ? Number(entryFee || 0) : Number(entryFee || 0) + Number(deposit || 0)).toLocaleString()}
                {depositCarriedOver ? ' (เฉพาะค่าสมัคร)' : ' (ค่าสมัคร + ประกัน)'}
              </Badge>
            </div>
          </Col>
          <Col xs={12} sm={6}>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <label
                className={`btn btn-sm slp-btn-outline mb-0 d-inline-flex align-items-center gap-1 ${locked ? 'disabled' : ''}`}
                style={{ cursor: locked ? 'not-allowed' : 'pointer' }}
              >
                <Upload size={14} /> {slipUrl ? 'เปลี่ยนรูปสลิป' : '📎 แนบรูปสลิปโอนเงิน'}
                <input type="file" accept="image/*" hidden disabled={locked} onChange={handleNewSlipFile} />
              </label>
              {slipUrl && (
                <div className="d-flex align-items-center gap-2">
                  <img
                    src={slipUrl}
                    alt="slip preview"
                    style={{ width: 34, height: 34, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--slp-primary)', cursor: 'pointer' }}
                    onClick={() => setPreviewSlip({ name: name || 'สลิปใหม่', slipUrl })}
                  />
                  <Badge bg="success">แนบสลิปแล้ว</Badge>
                </div>
              )}
            </div>
          </Col>
          <Col xs={12} sm={6} className="text-sm-end">
            <Button type="submit" className="slp-btn-primary w-100 w-sm-auto px-4 d-inline-flex align-items-center justify-content-center gap-1" disabled={locked}>
              <UserPlus size={14} /> เพิ่มใบสมัคร
            </Button>
          </Col>
        </Row>
      </Form>

      <div className="d-flex flex-column gap-2">
        {registrations.length === 0 ? (
          <div className="small slp-muted text-center py-3">ยังไม่มีรายการรับสมัคร</div>
        ) : (
          registrations.map((r) => (
            <div key={r.id} className="slp-card-alt p-2 p-sm-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div className="d-flex align-items-center gap-2">
                {r.slipUrl && (
                  <img
                    src={r.slipUrl}
                    alt={`สลิป ${r.name}`}
                    onClick={() => setPreviewSlip({ name: r.name, slipUrl: r.slipUrl })}
                    style={{
                      width: 44,
                      height: 44,
                      objectFit: 'cover',
                      borderRadius: 8,
                      border: '1.5px solid var(--slp-primary)',
                      cursor: 'pointer',
                      flexShrink: 0
                    }}
                    title="คลิกดูรูปสลิปขนาดใหญ่"
                  />
                )}
                <div>
                  <div className="d-flex align-items-center gap-1 flex-wrap">
                    <strong>{r.name}</strong>
                    <Badge bg="secondary">{r.group === 'รอจับสาย' ? 'รอจับสาย' : `สาย ${r.group}`}</Badge>
                    <Badge bg={r.status === 'approved' ? 'success' : 'warning'} text={r.status === 'approved' ? 'light' : 'dark'}>
                      {r.status === 'approved' ? 'อนุมัติแล้ว' : 'รอตรวจสลิป'}
                    </Badge>
                    {r.depositCarriedOver && (
                      <Badge bg="info" text="dark" className="d-inline-flex align-items-center gap-1">
                        <RefreshCw size={10} /> ยกยอดเงินประกัน
                      </Badge>
                    )}
                    {r.depositRefunded && (
                      <Badge bg="secondary">💸 คืนเงินประกันแล้ว</Badge>
                    )}
                  </div>
                  <div className="small slp-muted mt-1">
                    โทร {r.phone} • ค่าสมัคร ฿{Number(r.entryFee ?? financeCfg.entryFee ?? 0).toLocaleString()} • เงินประกัน ฿{Number(r.deposit || 0).toLocaleString()}
                    {r.depositCarriedOver && (
                      <span className="text-info fw-semibold ms-1">
                        (ยอดโอนจริง: ฿{Number(r.entryFee ?? financeCfg.entryFee ?? 0).toLocaleString()} เฉพาะค่าสมัคร)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="d-flex gap-1 flex-wrap align-items-center">
                {r.slipUrl && (
                  <Button
                    size="sm"
                    variant="outline-info"
                    className="d-inline-flex align-items-center gap-1"
                    onClick={() => setPreviewSlip({ name: r.name, slipUrl: r.slipUrl })}
                  >
                    <Eye size={13} /> ดูสลิป
                  </Button>
                )}
                <label
                  className={`btn btn-sm slp-btn-outline mb-0 d-inline-flex align-items-center gap-1 ${locked ? 'disabled' : ''}`}
                  style={{ cursor: locked ? 'not-allowed' : 'pointer' }}
                  title="อัปโหลดหรือเปลี่ยนรูปสลิปโอนเงิน"
                >
                  <Receipt size={13} /> {r.slipUrl ? 'เปลี่ยนสลิป' : 'แนบสลิป'}
                  <input type="file" accept="image/*" hidden disabled={locked} onChange={(e) => handleUpdateExistingSlip(r.id, r.name, e)} />
                </label>
                {r.status !== 'approved' && (
                  <Button size="sm" variant="success" disabled={locked} onClick={() => handleApprove(r)}>
                    <CheckCircle2 size={14} className="me-1" /> อนุมัติเข้าลีค
                  </Button>
                )}
                {r.status === 'approved' && Number(r.deposit || 0) > 0 && (
                  <Button
                    size="sm"
                    variant={r.depositRefunded ? 'outline-secondary' : 'outline-warning'}
                    disabled={locked}
                    className="d-inline-flex align-items-center gap-1"
                    onClick={() => handleToggleRefundDeposit(r)}
                    title="บันทึกการคืนเงินประกันให้นักกีฬาที่ไม่ได้เล่นต่อ"
                  >
                    <Undo2 size={13} /> {r.depositRefunded ? 'ยกเลิกคืนประกัน' : 'คืนเงินประกัน'}
                  </Button>
                )}
                <Button size="sm" variant="outline-danger" disabled={locked} onClick={() => handleDelete(r.id)}>
                  <Trash2 size={14} />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Slip Image Lightbox Modal */}
      <Modal show={Boolean(previewSlip)} onHide={() => setPreviewSlip(null)} centered size="lg">
        <Modal.Header closeButton style={{ background: 'var(--slp-surface)', color: 'var(--slp-text)', borderColor: 'var(--slp-border)' }}>
          <Modal.Title className="fs-6 fw-bold">🧾 สลิปโอนเงิน: {previewSlip?.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-2 text-center" style={{ background: '#000' }}>
          {previewSlip && (
            <img src={previewSlip.slipUrl} alt={previewSlip.name} style={{ maxWidth: '100%', maxHeight: '75vh', borderRadius: 8 }} />
          )}
        </Modal.Body>
      </Modal>
    </div>
  )
}
