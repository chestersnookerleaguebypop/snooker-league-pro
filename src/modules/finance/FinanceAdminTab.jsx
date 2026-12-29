import { useState } from 'react'
import { Row, Col, Form, Button, Badge } from 'react-bootstrap'
import { Wallet, Trophy, PlusCircle, Trash2, TrendingUp, TrendingDown, CheckCircle2, Clock, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { useLeague } from '../../core/leagueContext'
import DatePickerInput from '../../components/DatePickerInput'

export default function FinanceAdminTab() {
  const { league, leagueData, expiry, seasonRegistrations, selectedSeason, updateLeagueData } = useLeague()
  const finance = leagueData?.finance || { entryFee: 500, depositFee: 300, prizes: [], transactions: [] }
  const locked = expiry.isExpired

  // Fee settings
  const [entryFee, setEntryFee] = useState(String(finance.entryFee ?? 500))
  const [depositFee, setDepositFee] = useState(String(finance.depositFee ?? 300))

  // Add prize form
  const [prizeLabel, setPrizeLabel] = useState('')
  const [prizeAmount, setPrizeAmount] = useState('')

  // Add income/expense transaction form
  const [txDate, setTxDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [txType, setTxType] = useState('income')
  const [txCategory, setTxCategory] = useState('ค่าสมัคร')
  const [txTitle, setTxTitle] = useState('')
  const [txAmount, setTxAmount] = useState('')
  const [txFilter, setTxFilter] = useState('all') // 'all' | 'income' | 'expense'

  if (!league) return null

  const prizes = finance.prizes || []
  const transactions = finance.transactions || []
  const registrations = seasonRegistrations || []

  const approvedRegs = registrations.filter((r) => r.status === 'approved' && !r.depositRefunded)
  const totalDepositHeld = approvedRegs.reduce((acc, r) => acc + Number(r.deposit || 0), 0)
  const carriedDepositHeld = approvedRegs
    .filter((r) => r.depositCarriedOver)
    .reduce((acc, r) => acc + Number(r.deposit || 0), 0)
  const newDepositHeld = totalDepositHeld - carriedDepositHeld
  const refundedCount = registrations.filter((r) => r.depositRefunded).length
  const pendingDeposit = registrations
    .filter((r) => r.status !== 'approved')
    .reduce((acc, r) => acc + Number(r.deposit || 0), 0)

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + Number(t.amount || 0), 0)

  const txExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + Number(t.amount || 0), 0)

  const totalPrizePool = prizes.reduce((acc, p) => acc + Number(p.amount || 0), 0)
  const paidPrizes = prizes.filter((p) => p.paid).reduce((acc, p) => acc + Number(p.amount || 0), 0)

  const totalExpense = txExpense + paidPrizes
  const netBalance = totalIncome - totalExpense
  const projectedAfterAllPrizes = totalIncome - (txExpense + totalPrizePool)

  const updateFinance = (updater) => {
    updateLeagueData((prev) => {
      const cur = prev.finance || { entryFee: 500, depositFee: 300, prizes: [], transactions: [] }
      return { ...prev, finance: updater(cur) }
    })
  }

  const handleSaveFees = (e) => {
    e.preventDefault()
    if (locked) return toast.error('ซอฟต์แวร์หมดอายุ กรุณาต่ออายุก่อนแก้ไข')
    updateFinance((cur) => ({
      ...cur,
      entryFee: Math.max(0, Number(entryFee || 0)),
      depositFee: Math.max(0, Number(depositFee || 0))
    }))
    toast.success(`บันทึกอัตราค่าสมัคร ฿${Number(entryFee || 0).toLocaleString()} / เงินประกัน ฿${Number(depositFee || 0).toLocaleString()} แล้ว`)
  }

  const handleAddPrize = (e) => {
    e.preventDefault()
    if (locked) return toast.error('ซอฟต์แวร์หมดอายุ กรุณาต่ออายุก่อนแก้ไข')
    if (!prizeLabel.trim() || !prizeAmount) return
    const item = {
      id: `pz_${Date.now().toString(36)}`,
      rankLabel: prizeLabel.trim(),
      amount: Math.max(0, Number(prizeAmount)),
      paid: false
    }
    updateFinance((cur) => ({ ...cur, prizes: [...(cur.prizes || []), item] }))
    setPrizeLabel('')
    setPrizeAmount('')
    toast.success(`เพิ่มรายการเงินรางวัล "${item.rankLabel}" เรียบร้อย`)
  }

  const handleTogglePrizePaid = (id) => {
    if (locked) return
    updateFinance((cur) => ({
      ...cur,
      prizes: (cur.prizes || []).map((p) => (p.id === id ? { ...p, paid: !p.paid } : p))
    }))
    toast.success('อัปเดตสถานะการจ่ายเงินรางวัลแล้ว')
  }

  const handleDeletePrize = (id) => {
    if (locked) return
    updateFinance((cur) => ({
      ...cur,
      prizes: (cur.prizes || []).filter((p) => p.id !== id)
    }))
    toast.success('ลบรายการเงินรางวัลแล้ว')
  }

  const handleAddTransaction = (e) => {
    e.preventDefault()
    if (locked) return toast.error('ซอฟต์แวร์หมดอายุ กรุณาต่ออายุก่อนแก้ไข')
    if (!txTitle.trim() || !txAmount) return
    const item = {
      id: `tx_${Date.now().toString(36)}`,
      date: txDate || new Date().toISOString().slice(0, 10),
      type: txType,
      category: txCategory,
      title: txTitle.trim(),
      amount: Math.max(0, Number(txAmount))
    }
    updateFinance((cur) => ({
      ...cur,
      transactions: [item, ...(cur.transactions || [])]
    }))
    setTxTitle('')
    setTxAmount('')
    toast.success(`บันทึก${txType === 'income' ? 'รายรับ' : 'รายจ่าย'} ฿${item.amount.toLocaleString()} เรียบร้อย!`)
  }

  const handleDeleteTx = (id) => {
    if (locked) return
    updateFinance((cur) => ({
      ...cur,
      transactions: (cur.transactions || []).filter((t) => t.id !== id)
    }))
    toast.success('ลบรายการบัญชีแล้ว')
  }

  const visibleTx = txFilter === 'all' ? transactions : transactions.filter((t) => t.type === txFilter)

  return (
    <div className="d-flex flex-column gap-3">
      {/* 1. Financial Summary KPIs (5 cards: Income, Expense, Prize Pool, Deposits Held, Net Balance) */}
      <Row className="g-2 g-md-3">
        <Col xs={6} md={4} lg>
          <div className="slp-card p-3 h-100">
            <div className="small slp-muted d-flex align-items-center gap-1">
              <TrendingUp size={14} className="text-success" /> รายรับรวม
            </div>
            <div className="fw-bold fs-4 text-success mt-1">฿{totalIncome.toLocaleString()}</div>
          </div>
        </Col>
        <Col xs={6} md={4} lg>
          <div className="slp-card p-3 h-100">
            <div className="small slp-muted d-flex align-items-center gap-1">
              <TrendingDown size={14} className="text-danger" /> รายจ่ายจริง
            </div>
            <div className="fw-bold fs-4 text-danger mt-1">฿{totalExpense.toLocaleString()}</div>
          </div>
        </Col>
        <Col xs={6} md={4} lg>
          <div className="slp-card p-3 h-100">
            <div className="small slp-muted d-flex align-items-center gap-1">
              <Trophy size={14} className="slp-accent-text" /> งบเงินรางวัลรวม
            </div>
            <div className="fw-bold fs-4 slp-accent-text mt-1">฿{totalPrizePool.toLocaleString()}</div>
            <div style={{ fontSize: '0.7rem' }} className="slp-muted">จ่ายแล้ว ฿{paidPrizes.toLocaleString()}</div>
          </div>
        </Col>
        <Col xs={6} md={6} lg>
          <div className="slp-card p-3 h-100" style={{ borderColor: 'rgba(56, 189, 248, 0.45)' }}>
            <div className="small slp-muted d-flex align-items-center gap-1">
              <ShieldCheck size={14} className="text-info" /> ยอดเงินประกัน{selectedSeason ? ` (${selectedSeason})` : ''}
            </div>
            <div className="fw-bold fs-4 text-info mt-1">฿{totalDepositHeld.toLocaleString()}</div>
            <div style={{ fontSize: '0.7rem' }} className="slp-muted">
              {carriedDepositHeld > 0
                ? `ใหม่ ฿${newDepositHeld.toLocaleString()} • 🔄 ยกยอด ฿${carriedDepositHeld.toLocaleString()}`
                : `อนุมัติ ${approvedRegs.length} คน`}
              {refundedCount > 0 ? ` • คืนแล้ว ${refundedCount}` : ''}
              {pendingDeposit > 0 ? ` • รอตรวจ ฿${pendingDeposit.toLocaleString()}` : ''}
            </div>
          </div>
        </Col>
        <Col xs={12} md={6} lg>
          <div className="slp-card p-3 h-100">
            <div className="small slp-muted d-flex align-items-center gap-1">
              <Wallet size={14} className="slp-primary-text" /> คงเหลือสุทธิ
            </div>
            <div className={`fw-bold fs-4 mt-1 ${netBalance >= 0 ? 'slp-primary-text' : 'text-danger'}`}>
              ฿{netBalance.toLocaleString()}
            </div>
            <div style={{ fontSize: '0.7rem' }} className="slp-muted">
              หักรางวัลทั้งหมด: ฿{projectedAfterAllPrizes.toLocaleString()}
            </div>
          </div>
        </Col>
      </Row>

      {/* 2. League Entry Fee & Deposit Settings */}
      <div className="slp-card p-3 p-md-4">
        <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
          <Wallet size={18} className="slp-primary-text" /> กำหนดอัตราค่าสมัคร &amp; เงินประกัน (เฉพาะลีค {league.name})
        </h5>
        <div className="small slp-muted mb-3">แต่ละลีคกำหนดค่าสมัครและเงินประกันต่างกันได้อิสระ</div>
        <Form onSubmit={handleSaveFees}>
          <Row className="g-2 align-items-end">
            <Col xs={6} md={4}>
              <Form.Label className="small fw-semibold">ค่าสมัครต่อคน (บาท)</Form.Label>
              <Form.Control
                type="number"
                min="0"
                className="slp-input"
                value={entryFee}
                onChange={(e) => setEntryFee(e.target.value)}
                disabled={locked}
              />
            </Col>
            <Col xs={6} md={4}>
              <Form.Label className="small fw-semibold">เงินประกันต่อคน (บาท)</Form.Label>
              <Form.Control
                type="number"
                min="0"
                className="slp-input"
                value={depositFee}
                onChange={(e) => setDepositFee(e.target.value)}
                disabled={locked}
              />
            </Col>
            <Col xs={12} md={4}>
              <Button type="submit" className="slp-btn-primary w-100" disabled={locked}>
                บันทึกอัตราค่าสมัคร
              </Button>
            </Col>
          </Row>
        </Form>
      </div>

      {/* 3. Prize Pool Configuration */}
      <div className="slp-card p-3 p-md-4">
        <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
          <Trophy size={18} className="slp-accent-text" /> กำหนดเงินรางวัล ({prizes.length} รางวัล • รวม ฿{totalPrizePool.toLocaleString()})
        </h5>
        <Form onSubmit={handleAddPrize} className="mb-3">
          <Row className="g-2 align-items-end">
            <Col xs={12} sm={6}>
              <Form.Label className="small fw-semibold">ชื่อรางวัล</Form.Label>
              <Form.Control
                className="slp-input"
                placeholder="เช่น 🏆 แชมป์อันดับ 1, 🔥 High Break สูงสุด"
                value={prizeLabel}
                onChange={(e) => setPrizeLabel(e.target.value)}
                disabled={locked}
                required
              />
            </Col>
            <Col xs={7} sm={3}>
              <Form.Label className="small fw-semibold">จำนวนเงิน (บาท)</Form.Label>
              <Form.Control
                type="number"
                min="0"
                className="slp-input"
                placeholder="3000"
                value={prizeAmount}
                onChange={(e) => setPrizeAmount(e.target.value)}
                disabled={locked}
                required
              />
            </Col>
            <Col xs={5} sm={3}>
              <Button type="submit" className="slp-btn-primary w-100 d-inline-flex align-items-center justify-content-center gap-1" disabled={locked}>
                <PlusCircle size={14} /> เพิ่มรางวัล
              </Button>
            </Col>
          </Row>
        </Form>

        {prizes.length === 0 ? (
          <div className="small slp-muted text-center py-2">ยังไม่ได้กำหนดรายการเงินรางวัล</div>
        ) : (
          <div className="d-flex flex-column gap-2">
            {prizes.map((p) => (
              <div key={p.id} className="slp-card-alt px-3 py-2 d-flex justify-content-between align-items-center flex-wrap gap-2">
                <div>
                  <strong>{p.rankLabel}</strong>{' '}
                  <Badge bg={p.paid ? 'success' : 'secondary'} className="ms-1">
                    {p.paid ? 'จ่ายรางวัลแล้ว' : 'ยังไม่จ่าย'}
                  </Badge>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <span className="fw-bold slp-accent-text">฿{Number(p.amount || 0).toLocaleString()}</span>
                  <Button
                    size="sm"
                    variant={p.paid ? 'outline-secondary' : 'outline-success'}
                    className="py-0 px-2 d-inline-flex align-items-center gap-1"
                    disabled={locked}
                    onClick={() => handleTogglePrizePaid(p.id)}
                  >
                    {p.paid ? <><Clock size={12} /> ยกเลิกจ่าย</> : <><CheckCircle2 size={12} /> จ่ายแล้ว</>}
                  </Button>
                  <Button size="sm" variant="outline-danger" className="py-0 px-2" disabled={locked} onClick={() => handleDeletePrize(p.id)}>
                    <Trash2 size={13} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Income & Expense Ledger */}
      <div className="slp-card p-3 p-md-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <h5 className="fw-bold mb-0">📒 บันทึกรายรับ - รายจ่าย ({transactions.length} รายการ)</h5>
          <div className="d-flex gap-1">
            {[
              { id: 'all', label: 'ทั้งหมด' },
              { id: 'income', label: 'รายรับ' },
              { id: 'expense', label: 'รายจ่าย' }
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                className={`slp-tab-pill py-1 px-2 ${txFilter === f.id ? 'active' : ''}`}
                style={{ fontSize: '0.76rem' }}
                onClick={() => setTxFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <Form onSubmit={handleAddTransaction} className="mb-3">
          <Row className="g-2 align-items-end">
            <Col xs={12} sm={6} md={3}>
              <Form.Label className="small fw-semibold">📅 วันที่</Form.Label>
              <DatePickerInput value={txDate} onChange={setTxDate} disabled={locked} />
            </Col>
            <Col xs={6} sm={3} md={2}>
              <Form.Label className="small fw-semibold">ประเภท</Form.Label>
              <Form.Select
                className="slp-select"
                value={txType}
                onChange={(e) => {
                  const val = e.target.value
                  setTxType(val)
                  setTxCategory(val === 'income' ? 'ค่าสมัคร' : 'อุปกรณ์/ถ้วยรางวัล')
                }}
                disabled={locked}
              >
                <option value="income">💵 รายรับ (+)</option>
                <option value="expense">💸 รายจ่าย (-)</option>
              </Form.Select>
            </Col>
            <Col xs={6} sm={3} md={2}>
              <Form.Label className="small fw-semibold">หมวดหมู่</Form.Label>
              <Form.Select className="slp-select" value={txCategory} onChange={(e) => setTxCategory(e.target.value)} disabled={locked}>
                {txType === 'income' ? (
                  <>
                    <option value="ค่าสมัคร">ค่าสมัคร</option>
                    <option value="สปอนเซอร์">สปอนเซอร์</option>
                    <option value="เงินประกัน">เงินประกัน</option>
                    <option value="รายรับอื่นๆ">รายรับอื่นๆ</option>
                  </>
                ) : (
                  <>
                    <option value="อุปกรณ์/ถ้วยรางวัล">อุปกรณ์/ถ้วยรางวัล</option>
                    <option value="ค่าเช่าโต๊ะ/สถานที่">ค่าเช่าโต๊ะ/สถานที่</option>
                    <option value="เงินรางวัล">เงินรางวัล</option>
                    <option value="คืนเงินประกัน">คืนเงินประกัน</option>
                    <option value="รายจ่ายอื่นๆ">รายจ่ายอื่นๆ</option>
                  </>
                )}
              </Form.Select>
            </Col>
            <Col xs={12} sm={6} md={3}>
              <Form.Label className="small fw-semibold">รายละเอียด</Form.Label>
              <Form.Control
                className="slp-input"
                placeholder="เช่น ค่าสมัครคุณต้น / ค่าถ้วย"
                value={txTitle}
                onChange={(e) => setTxTitle(e.target.value)}
                disabled={locked}
                required
              />
            </Col>
            <Col xs={7} sm={4} md={2}>
              <Form.Label className="small fw-semibold">จำนวนเงิน (฿)</Form.Label>
              <Form.Control
                type="number"
                min="1"
                className="slp-input"
                placeholder="1000"
                value={txAmount}
                onChange={(e) => setTxAmount(e.target.value)}
                disabled={locked}
                required
              />
            </Col>
            <Col xs={5} sm={2} md={12} className="text-md-end">
              <Button type="submit" className="slp-btn-primary w-100 w-md-auto px-4" disabled={locked}>
                + บันทึกรายการ
              </Button>
            </Col>
          </Row>
        </Form>

        {visibleTx.length === 0 ? (
          <div className="small slp-muted text-center py-3">ยังไม่มีรายการรายรับ-รายจ่าย</div>
        ) : (
          <div className="d-flex flex-column gap-2">
            {visibleTx.map((t) => (
              <div key={t.id} className="slp-card-alt px-3 py-2 d-flex justify-content-between align-items-center gap-2 small">
                <div>
                  <Badge bg={t.type === 'income' ? 'success' : 'danger'} className="me-2">
                    {t.type === 'income' ? 'รายรับ' : 'รายจ่าย'}
                  </Badge>
                  <span className="slp-muted me-2">{t.date}</span>
                  <strong>{t.title}</strong>{' '}
                  <Badge bg="dark" className="ms-1">{t.category}</Badge>
                </div>
                <div className="d-flex align-items-center gap-2 flex-shrink-0">
                  <span className={`fw-bold ${t.type === 'income' ? 'text-success' : 'text-danger'}`}>
                    {t.type === 'income' ? '+' : '-'}฿{Number(t.amount || 0).toLocaleString()}
                  </span>
                  <Button size="sm" variant="outline-danger" className="py-0 px-2" disabled={locked} onClick={() => handleDeleteTx(t.id)}>
                    <Trash2 size={13} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
