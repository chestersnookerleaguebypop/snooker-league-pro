import { useMemo, useState } from 'react'
import { Row, Col, Form, Button, Badge, Modal } from 'react-bootstrap'
import { Calendar, PlusCircle, SlidersHorizontal, RefreshCw, Coins, CheckCircle2, Users } from 'lucide-react'
import toast from 'react-hot-toast'
import { useLeague } from '../../core/leagueContext'
import { computeStandings, SCORING_MODES } from '../../core/rule15'
import { evaluatePlayerHandicap, formatHandicapStr } from '../handicap/handicapEngine'

const FRAME_OPTIONS = [2, 3, 4, 5, 6, 7, 9, 10]

export default function SeasonsAdminTab() {
  const {
    league,
    leagueData,
    features,
    expiry,
    seasons,
    selectedSeason,
    activeSeasonObj,
    setSelectedSeason,
    seasonPlayers,
    seasonMatches,
    updateLeague,
    updateLeagueData
  } = useLeague()

  const [showWizard, setShowWizard] = useState(false)
  const [seasonName, setSeasonName] = useState('')
  const [minPct, setMinPct] = useState('90')
  const [newMaxFrames, setNewMaxFrames] = useState('3')
  const [newScoringMode, setNewScoringMode] = useState('win3')
  const [coinMode, setCoinMode] = useState('reset') // 'reset' | 'carry_over'
  const [startingCoins, setStartingCoins] = useState('100')
  const [closePrevSeason, setClosePrevSeason] = useState(true)
  const [applyAnalyzedHc, setApplyAnalyzedHc] = useState(false)
  const [continuingMap, setContinuingMap] = useState({})
  const [carryDepositMap, setCarryDepositMap] = useState({})
  const [alumniSearch, setAlumniSearch] = useState('')

  const locked = expiry.isExpired
  const financeCfg = leagueData?.finance || { entryFee: 500, depositFee: 300 }
  const entryFee = Number(financeCfg.entryFee ?? 500)
  const depositFee = Number(financeCfg.depositFee ?? 300)

  const currentStandingsMap = useMemo(() => {
    const map = {}
    computeStandings(seasonPlayers, seasonMatches, 'ALL', {
      scoringMode: activeSeasonObj?.scoringMode || 'win3',
      maxFrames: activeSeasonObj?.maxFrames || 3
    }).forEach((row) => {
      map[row.id] = row
    })
    return map
  }, [seasonPlayers, seasonMatches, activeSeasonObj?.scoringMode, activeSeasonObj?.maxFrames])

  // Alumni / Comeback players: exist in Master players (from older seasons) but NOT in current seasonPlayers
  const alumniPlayers = useMemo(() => {
    const currentIdSet = new Set((seasonPlayers || []).map((p) => p.id))
    const allMaster = leagueData?.players || []
    return allMaster
      .filter((p) => !currentIdSet.has(p.id))
      .map((p) => {
        const pastSeasons = (seasons || [])
          .filter((s) => Array.isArray(s.roster) && s.roster.some((r) => r.playerId === p.id))
          .map((s) => s.name)
        return { ...p, pastSeasons }
      })
  }, [leagueData?.players, seasonPlayers, seasons])

  if (!league) return null

  const openWizard = () => {
    if (locked) return toast.error('ซอฟต์แวร์หมดอายุ กรุณาต่ออายุก่อนแก้ไข')
    setSeasonName(`Season ${seasons.length + 1}`)
    setMinPct('90')
    setNewMaxFrames(String(seasons[0]?.maxFrames || 3))
    setNewScoringMode(seasons[0]?.scoringMode || 'win3')
    setCoinMode('reset')
    setStartingCoins('100')
    setClosePrevSeason(true)
    setApplyAnalyzedHc(false)

    const nextCont = {}
    const nextCarry = {}
    seasonPlayers.forEach((p) => {
      nextCont[p.id] = true
      nextCarry[p.id] = true
    })
    alumniPlayers.forEach((p) => {
      nextCont[p.id] = false
      nextCarry[p.id] = false
    })
    setContinuingMap(nextCont)
    setCarryDepositMap(nextCarry)
    setAlumniSearch('')
    setShowWizard(true)
  }

  const continuingCurrentList = seasonPlayers.filter((p) => continuingMap[p.id])
  const comebackAlumniList = alumniPlayers.filter((p) => continuingMap[p.id])
  const continuingList = [...continuingCurrentList, ...comebackAlumniList]
  const optOutList = seasonPlayers.filter((p) => !continuingMap[p.id])
  const carryDepositCount = continuingList.filter((p) => carryDepositMap[p.id]).length
  const filteredAlumni = alumniPlayers.filter((p) => {
    const q = alumniSearch.trim().toLowerCase()
    if (!q) return true
    return (
      (p.name || '').toLowerCase().includes(q) ||
      (p.group_name || '').toLowerCase().includes(q) ||
      (p.pastSeasons || []).some((sn) => sn.toLowerCase().includes(q))
    )
  })

  const handleToggleAllContinue = (val) => {
    const nextCont = {}
    const nextCarry = { ...carryDepositMap }
    seasonPlayers.forEach((p) => {
      nextCont[p.id] = val
      if (val && nextCarry[p.id] === undefined) nextCarry[p.id] = true
    })
    setContinuingMap(nextCont)
    setCarryDepositMap(nextCarry)
  }

  const handleToggleAllCarryDeposit = (val) => {
    const nextCarry = {}
    seasonPlayers.forEach((p) => {
      nextCarry[p.id] = val
    })
    setCarryDepositMap(nextCarry)
  }

  const handleCreateSeason = (e) => {
    e.preventDefault()
    if (locked) return toast.error('ซอฟต์แวร์หมดอายุ กรุณาต่ออายุก่อนแก้ไข')
    const cleanName = seasonName.trim()
    if (!cleanName) return
    if (seasons.some((s) => s.name.trim().toLowerCase() === cleanName.toLowerCase())) {
      return toast.error(`มีชื่อซีซั่น "${cleanName}" อยู่แล้ว กรุณาใช้ชื่ออื่น`)
    }

    const today = new Date().toISOString().slice(0, 10)
    const nowStamp = `${today} ${new Date().toTimeString().slice(0, 5)}`
    const startCoinVal = Math.max(0, Number(startingCoins || 0))

    const newRoster = continuingList.map((p) => {
      let nextHc = p.handicap || '0'
      if (features.handicapAnalyzer && applyAnalyzedHc && currentStandingsMap[p.id]) {
        const evalRes = evaluatePlayerHandicap(currentStandingsMap[p.id], leagueData?.handicapConfig)
        nextHc = formatHandicapStr(evalRes.officialNewHc)
      }
      return {
        playerId: p.id,
        group_name: p.group_name || 'A',
        handicap: nextHc
      }
    })

    const newSeasonObj = {
      id: `sea_${Date.now().toString(36)}`,
      name: cleanName,
      status: 'active',
      startDate: today,
      closeDate: '',
      minMatchPct: Number(minPct || 90),
      maxFrames: Number(newMaxFrames || 3),
      scoringMode: newScoringMode,
      coinMode,
      startingCoins: startCoinVal,
      roster: newRoster,
      withdrawn: []
    }

    const carryRegs = continuingList
      .filter((p) => carryDepositMap[p.id])
      .map((p, idx) => ({
        id: `reg_carry_${Date.now().toString(36)}_${idx}`,
        season: cleanName,
        playerId: p.id,
        name: p.name,
        phone: '-',
        group: p.group_name || 'A',
        entryFee,
        deposit: depositFee,
        depositCarriedOver: true,
        depositRefunded: false,
        amountDue: entryFee,
        slipUrl: '',
        status: 'pending',
        date: today
      }))

    const continuingIdSet = new Set(continuingList.map((p) => p.id))

    updateLeagueData((prev) => {
      const prevSeasons = (prev.seasons || []).map((s) =>
        closePrevSeason && s.status === 'active'
          ? { ...s, status: 'closed', closeDate: s.closeDate || today }
          : s
      )

      let nextPlayers = prev.players || []
      const newCoinLogs = []

      if (features.coins && coinMode === 'reset' && continuingList.length > 0) {
        nextPlayers = nextPlayers.map((p) => {
          if (!continuingIdSet.has(p.id)) return p
          const oldBal = Number(p.coins || 0)
          const delta = startCoinVal - oldBal
          if (delta !== 0) {
            newCoinLogs.push({
              id: `cl_sea_${Date.now().toString(36)}_${p.id.slice(-4)}`,
              time: nowStamp,
              playerId: p.id,
              playerName: p.name,
              delta,
              balanceAfter: startCoinVal,
              reason: `รีเซ็ตคอยน์เริ่ม ${cleanName}`,
              matchTitle: `เปิดซีซั่น ${cleanName}`
            })
          }
          return { ...p, coins: startCoinVal }
        })
      }

      return {
        ...prev,
        players: nextPlayers,
        seasons: [newSeasonObj, ...prevSeasons],
        registrations: [...carryRegs, ...(prev.registrations || [])],
        coinLogs: [...newCoinLogs, ...(prev.coinLogs || [])].slice(0, 200)
      }
    })

    updateLeague((prev) => ({ ...prev, subtitle: cleanName }))
    setSelectedSeason(cleanName)
    setShowWizard(false)
    toast.success(
      `🎉 เปิด "${cleanName}" สำเร็จ! (เล่นต่อ ${continuingCurrentList.length} + ศิษย์เก่ากลับมา ${comebackAlumniList.length} คน • ยกยอดประกัน ${carryDepositCount} คน)`
    )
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

  const handleScoringModeChange = (id, mode) => {
    if (locked) return
    updateLeagueData((prev) => ({
      ...prev,
      seasons: (prev.seasons || []).map((s) =>
        s.id === id ? { ...s, scoringMode: mode } : s
      )
    }))
    const label = SCORING_MODES.find((m) => m.id === mode)?.label || mode
    toast.success(`เปลี่ยนสูตรคิดแต้มเป็น "${label}" แล้ว — ตารางคะแนนคำนวณใหม่ทันที!`)
  }

  return (
    <div className="slp-card p-3 p-md-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
            <Calendar size={18} className="slp-primary-text" /> จัดการซีซั่น &amp; กติกา (Multi-Season)
          </h5>
          <div className="small slp-muted">
            แยกนักกีฬา ผลการแข่งขัน และเงินประกันชัดเจนทุกซีซั่น พร้อมระบบยกยอดนักกีฬาและเงินประกันข้ามซีซั่น
          </div>
        </div>
        <Button
          className="slp-btn-primary d-inline-flex align-items-center gap-2"
          disabled={locked}
          onClick={openWizard}
        >
          <PlusCircle size={15} /> เปิดซีซั่นใหม่ (Rollover Wizard)
        </Button>
      </div>

      <div className="d-flex flex-column gap-2">
        {seasons.map((s) => {
          const curFrames = Number(s.maxFrames || 3)
          const isViewing = s.name === selectedSeason
          const rosterCount = Array.isArray(s.roster) ? s.roster.length : (leagueData?.players || []).length
          return (
            <div
              key={s.id}
              className="slp-card-alt p-3 d-flex justify-content-between align-items-center flex-wrap gap-3"
              style={isViewing ? { borderColor: 'var(--slp-primary)' } : undefined}
            >
              <div>
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <strong>{s.name}</strong>
                  <Badge bg={s.status === 'active' ? 'success' : 'secondary'}>
                    {s.status === 'active' ? 'กำลังแข่งขัน' : 'ปิดซีซั่นแล้ว'}
                  </Badge>
                  {isViewing && <Badge bg="info" text="dark">กำลังแสดงผล</Badge>}
                  <Badge bg="dark" className="d-inline-flex align-items-center gap-1">
                    <Users size={11} /> {rosterCount} คน
                  </Badge>
                  {s.coinMode && (
                    <Badge bg="warning" text="dark" className="d-inline-flex align-items-center gap-1">
                      <Coins size={11} /> {s.coinMode === 'carry_over' ? 'ยกยอดคอยน์' : `รีเซ็ต ${s.startingCoins ?? 100} Coins`}
                    </Badge>
                  )}
                </div>
                <div className="small slp-muted mt-1">
                  เริ่ม {s.startDate || '-'} • เกณฑ์ขั้นต่ำ {s.minMatchPct || 90}% • ตัวเลือกเฟรมหน้าบันทึกผล: <strong className="slp-primary-text">0–{curFrames} เฟรม</strong>
                </div>
              </div>

              <div className="d-flex align-items-center gap-2 flex-wrap">
                {!isViewing && (
                  <Button size="sm" variant="outline-info" onClick={() => { setSelectedSeason(s.name); toast.success(`สลับไปดูข้อมูล ${s.name}`) }}>
                    เลือกดูซีซั่นนี้
                  </Button>
                )}
                <div className="d-flex align-items-center gap-1">
                  <SlidersHorizontal size={14} className="slp-muted" />
                  <Form.Select
                    size="sm"
                    className="slp-select"
                    style={{ width: 135 }}
                    value={curFrames}
                    disabled={locked}
                    onChange={(e) => handleMaxFramesChange(s.id, e.target.value)}
                  >
                    {FRAME_OPTIONS.map((n) => (
                      <option key={n} value={n}>สูงสุด {n} เฟรม (0–{n})</option>
                    ))}
                  </Form.Select>
                </div>
                <Form.Select
                  size="sm"
                  className="slp-select"
                  style={{ width: 195 }}
                  value={s.scoringMode || 'win3'}
                  disabled={locked}
                  onChange={(e) => handleScoringModeChange(s.id, e.target.value)}
                  title="สูตรคิดคะแนนตาราง"
                >
                  {SCORING_MODES.map((m) => (
                    <option key={m.id} value={m.id}>{m.label}</option>
                  ))}
                </Form.Select>
                <Button size="sm" className="slp-btn-outline" disabled={locked} onClick={() => toggleStatus(s.id)}>
                  {s.status === 'active' ? 'ปิดซีซั่น' : 'เปิดอีกครั้ง'}
                </Button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Season Rollover Wizard Modal */}
      <Modal show={showWizard} onHide={() => setShowWizard(false)} size="lg" centered scrollable>
        <Modal.Header closeButton style={{ background: 'var(--slp-surface)', color: 'var(--slp-text)', borderColor: 'var(--slp-border)' }}>
          <Modal.Title className="fs-6 fw-bold d-flex align-items-center gap-2">
            <RefreshCw size={17} className="slp-primary-text" /> เปิดซีซั่นใหม่ (Season Rollover Wizard)
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ background: 'var(--slp-bg)', color: 'var(--slp-text)', maxHeight: '72vh', overflowY: 'auto' }}>
          <Form id="rollover-wizard-form" onSubmit={handleCreateSeason} className="d-flex flex-column gap-3">
            {/* Step 1: Season Rules & Coin Policy */}
            <div className="slp-card-alt p-3">
              <div className="fw-bold small slp-primary-text mb-2">1. ตั้งค่าซีซั่นใหม่ &amp; นโยบายคอยน์</div>
              <Row className="g-2">
                <Col xs={12} sm={5}>
                  <Form.Label className="small fw-semibold">ชื่อซีซั่นใหม่</Form.Label>
                  <Form.Control
                    className="slp-input"
                    value={seasonName}
                    onChange={(e) => setSeasonName(e.target.value)}
                    placeholder="เช่น Season 5"
                    required
                  />
                </Col>
                <Col xs={7} sm={4}>
                  <Form.Label className="small fw-semibold">เฟรมสูงสุดต่อแมตช์</Form.Label>
                  <Form.Select className="slp-select" value={newMaxFrames} onChange={(e) => setNewMaxFrames(e.target.value)}>
                    {FRAME_OPTIONS.map((n) => (
                      <option key={n} value={n}>0–{n} เฟรม</option>
                    ))}
                  </Form.Select>
                </Col>
                <Col xs={5} sm={3}>
                  <Form.Label className="small fw-semibold">เกณฑ์ขั้นต่ำ (%)</Form.Label>
                  <Form.Control type="number" min="50" max="100" className="slp-input" value={minPct} onChange={(e) => setMinPct(e.target.value)} />
                </Col>
                <Col xs={12}>
                  <Form.Label className="small fw-semibold">🎯 สูตรคิดคะแนนตาราง (Scoring Formula)</Form.Label>
                  <Form.Select className="slp-select" value={newScoringMode} onChange={(e) => setNewScoringMode(e.target.value)}>
                    {SCORING_MODES.map((m) => (
                      <option key={m.id} value={m.id}>{m.label}</option>
                    ))}
                  </Form.Select>
                </Col>

                {features.coins && (
                  <>
                    <Col xs={12} sm={8}>
                      <Form.Label className="small fw-semibold">🪙 นโยบายคอยน์เมื่อขึ้นซีซั่นใหม่</Form.Label>
                      <Form.Select className="slp-select" value={coinMode} onChange={(e) => setCoinMode(e.target.value)}>
                        <option value="reset">🔄 รีเซ็ตคอยน์ใหม่ทั้งหมด (เริ่มเท่ากันทุกคน)</option>
                        <option value="carry_over">💰 ยกยอดคอยน์จากซีซั่นเดิมมาสะสมต่อ</option>
                      </Form.Select>
                    </Col>
                    {coinMode === 'reset' && (
                      <Col xs={12} sm={4}>
                        <Form.Label className="small fw-semibold">คอยน์เริ่มต้น (Coins)</Form.Label>
                        <Form.Control type="number" min="0" className="slp-input" value={startingCoins} onChange={(e) => setStartingCoins(e.target.value)} />
                      </Col>
                    )}
                  </>
                )}

                <Col xs={12}>
                  <Form.Check
                    type="switch"
                    id="close-prev-season"
                    label="ปิดสถานะซีซั่นเดิมเป็น 'ปิดซีซั่นแล้ว' อัตโนมัติ (ข้อมูลเก่ายังเปิดดูย้อนหลังได้ครบ)"
                    checked={closePrevSeason}
                    onChange={(e) => setClosePrevSeason(e.target.checked)}
                    className="small mt-1"
                  />
                  {features.handicapAnalyzer && (
                    <Form.Check
                      type="switch"
                      id="apply-analyzed-hc"
                      label="🔮 ใช้แต้มต่อใหม่ที่วิเคราะห์จากซีซั่นนี้ (สำหรับคนที่ครบเกณฑ์ %) กับซีซั่นใหม่อัตโนมัติ"
                      checked={applyAnalyzedHc}
                      onChange={(e) => setApplyAnalyzedHc(e.target.checked)}
                      className="small mt-2 text-info"
                    />
                  )}
                </Col>
              </Row>
            </div>

            {/* Step 2: Select Continuing Players & Deposit Carry-Over */}
            <div className="slp-card-alt p-3">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                <div>
                  <div className="fw-bold small slp-primary-text">
                    2. คัดเลือกนักกีฬาที่จะเล่นต่อจาก {selectedSeason || 'ซีซั่นปัจจุบัน'} ({seasonPlayers.length} คน)
                  </div>
                  <div style={{ fontSize: '0.75rem' }} className="slp-muted">
                    คนที่ติ๊ก <strong>ยกยอดเงินประกัน</strong> จะถูกสร้างใบสมัครซีซั่นใหม่อัตโนมัติ โดยจ่ายเฉพาะค่าสมัคร ฿{entryFee.toLocaleString()} (ไม่ต้องโอนเงินประกัน ฿{depositFee.toLocaleString()} ซ้ำ)
                  </div>
                </div>
                {seasonPlayers.length > 0 && (
                  <div className="d-flex gap-1 flex-wrap">
                    <Button size="sm" variant="outline-success" className="py-0 px-2" style={{ fontSize: '0.74rem' }} onClick={() => handleToggleAllContinue(true)}>
                      เล่นต่อทั้งหมด
                    </Button>
                    <Button size="sm" variant="outline-secondary" className="py-0 px-2" style={{ fontSize: '0.74rem' }} onClick={() => handleToggleAllContinue(false)}>
                      ล้างทั้งหมด
                    </Button>
                    <Button size="sm" variant="outline-info" className="py-0 px-2" style={{ fontSize: '0.74rem' }} onClick={() => handleToggleAllCarryDeposit(true)}>
                      ยกยอดประกันทุกคน
                    </Button>
                  </div>
                )}
              </div>

              {seasonPlayers.length === 0 ? (
                <div className="small slp-muted text-center py-3">ยังไม่มีนักกีฬาในซีซั่นเดิม — สามารถสร้างซีซั่นว่างๆ แล้วเพิ่มนักกีฬาใหม่ได้ทันที</div>
              ) : (
                <div className="d-flex flex-column gap-1" style={{ maxHeight: 280, overflowY: 'auto' }}>
                  {seasonPlayers.map((p) => {
                    const isCont = Boolean(continuingMap[p.id])
                    const isCarry = Boolean(carryDepositMap[p.id])
                    const st = currentStandingsMap[p.id]
                    return (
                      <div
                        key={p.id}
                        className="p-2 rounded d-flex justify-content-between align-items-center flex-wrap gap-2"
                        style={{
                          background: isCont ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.06)',
                          border: `1px solid ${isCont ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.2)'}`
                        }}
                      >
                        <div className="d-flex align-items-center gap-2">
                          <Form.Check
                            type="checkbox"
                            checked={isCont}
                            onChange={(e) => setContinuingMap((prev) => ({ ...prev, [p.id]: e.target.checked }))}
                            label={
                              <span className="small">
                                <strong>{p.name}</strong>{' '}
                                <Badge bg="secondary" style={{ fontSize: '0.68rem' }}>สาย {p.group_name}</Badge>{' '}
                                {st && (
                                  <span className="slp-muted" style={{ fontSize: '0.72rem' }}>
                                    (แข่งแล้ว {st.played} แมตช์)
                                  </span>
                                )}
                              </span>
                            }
                          />
                        </div>

                        {isCont ? (
                          <Form.Check
                            type="checkbox"
                            id={`carry-${p.id}`}
                            checked={isCarry}
                            onChange={(e) => setCarryDepositMap((prev) => ({ ...prev, [p.id]: e.target.checked }))}
                            label={
                              <span style={{ fontSize: '0.76rem' }} className={isCarry ? 'text-info fw-semibold' : 'slp-muted'}>
                                🔄 ยกยอดเงินประกัน (จ่ายเฉพาะ ฿{entryFee.toLocaleString()})
                              </span>
                            }
                          />
                        ) : (
                          <Badge bg="danger" style={{ fontSize: '0.7rem' }}>
                            ❌ ไม่เล่นต่อ (รอคืนเงินประกัน ฿{depositFee.toLocaleString()})
                          </Badge>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Step 2B: Alumni / Comeback Players from Older Seasons (always visible so Admin knows where it lives) */}
            <div className="slp-card-alt p-3" style={{ borderColor: 'rgba(250, 204, 21, 0.35)' }}>
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                <div>
                  <div className="fw-bold small slp-accent-text">
                    🌟 3. ดึงนักกีฬาเก่าจากซีซั่นก่อนๆ กลับมาลงแข่ง ({alumniPlayers.length} คน{alumniPlayers.length > 0 ? ` • เลือกแล้ว ${comebackAlumniList.length} คน` : ''})
                  </div>
                  <div style={{ fontSize: '0.74rem' }} className="slp-muted">
                    เช่น นักกีฬาที่เคยแข่ง Season 1 แต่ไม่ได้ลง Season 3 — ติ๊กดึงกลับมาได้เลยโดยประวัติและสถิติเดิมยังเชื่อมเป็นคนเดิม 100%
                  </div>
                </div>
                {alumniPlayers.length > 0 && (
                  <Form.Control
                    size="sm"
                    className="slp-input"
                    style={{ maxWidth: 210 }}
                    placeholder="🔍 ค้นหาชื่อศิษย์เก่า / ซีซั่น..."
                    value={alumniSearch}
                    onChange={(e) => setAlumniSearch(e.target.value)}
                  />
                )}
              </div>

              {alumniPlayers.length === 0 ? (
                <div className="small slp-muted text-center py-2">
                  ยังไม่มีนักกีฬาเก่าที่อยู่นอกซีซั่นปัจจุบัน (นักกีฬาทุกคนในลีคนี้อยู่ในรายชื่อข้อ 2 ด้านบนแล้ว — หากมีนักกีฬาที่ไม่ได้ลงซีซั่นล่าสุด รายชื่อจะแสดงตรงนี้ให้อัตโนมัติครับ)
                </div>
              ) : (
                <div className="d-flex flex-column gap-1" style={{ maxHeight: 210, overflowY: 'auto' }}>
                  {filteredAlumni.length === 0 ? (
                    <div className="small slp-muted text-center py-2">ไม่พบชื่อนักกีฬาเก่าที่ค้นหา</div>
                  ) : (
                    filteredAlumni.map((p) => {
                      const isPicked = Boolean(continuingMap[p.id])
                      const isCarry = Boolean(carryDepositMap[p.id])
                      return (
                        <div
                          key={p.id}
                          className="p-2 rounded d-flex justify-content-between align-items-center flex-wrap gap-2"
                          style={{
                            background: isPicked ? 'rgba(250, 204, 21, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                            border: `1px solid ${isPicked ? 'rgba(250, 204, 21, 0.45)' : 'var(--slp-border)'}`
                          }}
                        >
                          <Form.Check
                            type="checkbox"
                            id={`alumni-${p.id}`}
                            checked={isPicked}
                            onChange={(e) => setContinuingMap((prev) => ({ ...prev, [p.id]: e.target.checked }))}
                            label={
                              <span className="small">
                                <strong>{p.name}</strong>{' '}
                                <Badge bg="secondary" style={{ fontSize: '0.68rem' }}>สาย {p.group_name}</Badge>{' '}
                                {p.pastSeasons.length > 0 && (
                                  <span className="slp-muted" style={{ fontSize: '0.72rem' }}>
                                    (เคยลง: {p.pastSeasons.join(', ')})
                                  </span>
                                )}
                              </span>
                            }
                          />

                          {isPicked && (
                            <Form.Check
                              type="checkbox"
                              id={`alumni-carry-${p.id}`}
                              checked={isCarry}
                              onChange={(e) => setCarryDepositMap((prev) => ({ ...prev, [p.id]: e.target.checked }))}
                              label={
                                <span style={{ fontSize: '0.75rem' }} className={isCarry ? 'text-info fw-semibold' : 'slp-muted'}>
                                  🔄 ยกยอดเงินประกัน (จ่ายเฉพาะ ฿{entryFee.toLocaleString()})
                                </span>
                              }
                            />
                          )}
                        </div>
                      )
                    })
                  )}
                </div>
              )}
            </div>

            {/* Summary Strip */}
            <div className="slp-card-alt p-2 px-3 d-flex justify-content-between align-items-center flex-wrap gap-2 small">
              <span>
                ✅ เล่นต่อซีซั่นเดิม: <strong className="text-success">{continuingCurrentList.length} คน</strong>
              </span>
              {alumniPlayers.length > 0 && (
                <span>
                  🌟 ดึงศิษย์เก่ากลับ: <strong className="slp-accent-text">{comebackAlumniList.length} คน</strong>
                </span>
              )}
              <span>
                🔄 ยกยอดเงินประกัน: <strong className="text-info">{carryDepositCount} คน</strong>
              </span>
              <span>
                ❌ ไม่เล่นต่อ: <strong className="text-danger">{optOutList.length} คน</strong>
              </span>
            </div>
          </Form>
        </Modal.Body>
        <Modal.Footer style={{ background: 'var(--slp-surface)', borderColor: 'var(--slp-border)' }}>
          <Button variant="outline-secondary" onClick={() => setShowWizard(false)}>ยกเลิก</Button>
          <Button type="submit" form="rollover-wizard-form" className="slp-btn-primary d-inline-flex align-items-center gap-1">
            <CheckCircle2 size={15} /> ยืนยันเปิดซีซั่น {seasonName.trim() || 'ใหม่'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}
