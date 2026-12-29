import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Row, Col, Button, Badge, Form } from 'react-bootstrap'
import { Dices, Lock, Save, Download, RotateCcw, Sparkles, Users, Swords, Zap } from 'lucide-react'
import html2canvas from 'html2canvas'
import toast from 'react-hot-toast'
import { useLeague } from '../../core/leagueContext'
import { computeStandings } from '../../core/rule15'
import ClubLogo from '../branding/ClubLogo'
import SpinningWheel from './SpinningWheel'

const GROUP_NAMES = ['A', 'B', 'C', 'D']

function shuffleArray(arr) {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export default function LiveDrawPage() {
  const { league, leagueData, theme, features, isAdmin, expiry, seasonPlayers, seasonMatches, activeSeasonObj, updateLeagueData } = useLeague()
  const players = seasonPlayers || []
  const matches = seasonMatches || []
  const standings = useMemo(
    () => computeStandings(players, matches, 'ALL', { scoringMode: activeSeasonObj?.scoringMode || 'win3', maxFrames: activeSeasonObj?.maxFrames || 3 }),
    [players, matches, activeSeasonObj?.scoringMode, activeSeasonObj?.maxFrames]
  )

  // Draw Mode: 'group' (วงล้อแบ่งสาย A-D ทีละคน) | 'knockout' (วงล้อประกบคู่น็อกเอาท์ทีละคน)
  const [drawMode, setDrawMode] = useState('group')
  const [groupCount, setGroupCount] = useState(2) // 2 = A-B, 3 = A-C, 4 = A-D
  const [roundTitle, setRoundTitle] = useState('จับฉลากแบ่งสายเปิดฤดูกาล (Official Group Draw)')

  // Players currently waiting on the wheel
  const [poolIds, setPoolIds] = useState(() => {
    const unassigned = standings.filter((p) => !p.group_name || p.group_name === 'รอจับสาย' || p.group_name === '-')
    return (unassigned.length >= 2 ? unassigned : standings).map((p) => p.id)
  })

  // Wheel animation state
  const [rotation, setRotation] = useState(0)
  const [isSpinning, setIsSpinning] = useState(false)
  const [lastPicked, setLastPicked] = useState(null) // { player, targetLabel }

  // Group Draw buckets { A: [], B: [], C: [], D: [] }
  const [groupBuckets, setGroupBuckets] = useState({ A: [], B: [], C: [], D: [] })
  const [nextGroupIdx, setNextGroupIdx] = useState(0)

  // Knockout Draw pairs [{ matchNo, p1, p2 }]
  const [knockoutPairs, setKnockoutPairs] = useState(() => leagueData?.knockoutDraw?.pairs || [])

  const boardRef = useRef(null)

  if (!league) return null
  if (!isAdmin) {
    return (
      <div className="slp-card p-4 text-center">
        <Lock size={34} className="slp-muted mb-2" />
        <h5 className="fw-bold mb-1">หน้าสุ่มจับฉลากสดใช้ได้เฉพาะ Admin เท่านั้น</h5>
        <div className="small slp-muted mb-3">กรุณาเข้าสู่ระบบ Admin ของลีคเพื่อเปิดใช้งานวงล้อจับฉลาก</div>
        <Link to={`/${league.slug}/login`} className="btn btn-sm slp-btn-primary px-4">
          เข้าสู่ระบบ Admin
        </Link>
      </div>
    )
  }
  if (!features.liveDraw) {
    return (
      <div className="slp-card p-4 text-center">
        <Lock size={34} className="slp-muted mb-2" />
        <h5 className="fw-bold mb-1">หน้าสุ่มจับฉลากสดขึ้นจอ (Live Draw) เฉพาะแพ็กเกจ Pro ขึ้นไป</h5>
        <div className="small slp-muted">ลองกดสลับเป็น Pro หรือ Advance ในแถบ Demo สด เพื่อทดสอบวงล้อจับฉลากสดได้เลย</div>
      </div>
    )
  }

  const locked = expiry.isExpired
  const playerMap = {}
  standings.forEach((p) => { playerMap[p.id] = p })

  const activeGroups = GROUP_NAMES.slice(0, groupCount)
  const wheelItems = poolIds.map((id) => playerMap[id]).filter(Boolean)
  const unassignedPlayers = standings.filter((p) => !p.group_name || p.group_name === 'รอจับสาย' || p.group_name === '-')

  const resetDraw = (newIds = null) => {
    if (isSpinning) return
    setGroupBuckets({ A: [], B: [], C: [], D: [] })
    setKnockoutPairs([])
    setNextGroupIdx(0)
    setLastPicked(null)
    if (Array.isArray(newIds)) {
      setPoolIds(newIds)
    } else {
      setPoolIds(standings.map((p) => p.id))
    }
  }

  const togglePoolPlayer = (id) => {
    if (isSpinning) return
    setPoolIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const assignPickedPlayer = (winner) => {
    // Remove from wheel pool
    setPoolIds((prev) => prev.filter((id) => id !== winner.id))

    if (drawMode === 'group') {
      const targetGroup = activeGroups[nextGroupIdx % activeGroups.length]
      setGroupBuckets((prev) => ({
        ...prev,
        [targetGroup]: [...(prev[targetGroup] || []), winner]
      }))
      setNextGroupIdx((i) => (i + 1) % activeGroups.length)
      setLastPicked({ player: winner, targetLabel: `สาย ${targetGroup}` })
      toast.success(`🎉 ${winner.name} ได้อยู่ สาย ${targetGroup}!`)
    } else {
      setKnockoutPairs((prev) => {
        const copy = [...prev]
        const openIdx = copy.findIndex((pair) => !pair.p2)
        if (openIdx >= 0) {
          copy[openIdx] = { ...copy[openIdx], p2: winner }
          setLastPicked({ player: winner, targetLabel: `คู่ที่ ${copy[openIdx].matchNo} (ฝั่ง 2)` })
          toast.success(`⚔️ ${winner.name} ประกบคู่ที่ ${copy[openIdx].matchNo} เจอกับ ${copy[openIdx].p1.name}!`)
        } else {
          const matchNo = copy.length + 1
          copy.push({ matchNo, p1: winner, p2: null })
          setLastPicked({ player: winner, targetLabel: `คู่ที่ ${matchNo} (ฝั่ง 1)` })
          toast.success(`🎯 ${winner.name} ยืนรอในคู่ที่ ${matchNo}!`)
        }
        return copy
      })
    }
  }

  const handleSpinOne = () => {
    if (isSpinning || wheelItems.length === 0) return
    const winnerIndex = Math.floor(Math.random() * wheelItems.length)
    const winner = wheelItems[winnerIndex]
    const sliceDeg = 360 / wheelItems.length

    // Calculate exact rotation so winnerIndex lands squarely under 12 o'clock pointer
    const jitter = (Math.random() - 0.5) * sliceDeg * 0.45
    const sliceCenterDeg = (winnerIndex + 0.5) * sliceDeg + jitter
    const targetMod = (360 - (sliceCenterDeg % 360) + 360) % 360
    const currentMod = ((rotation % 360) + 360) % 360
    const delta = (targetMod - currentMod + 360) % 360
    const nextRotation = rotation + 360 * 5 + delta

    setIsSpinning(true)
    setRotation(nextRotation)

    setTimeout(() => {
      setIsSpinning(false)
      assignPickedPlayer(winner)
    }, 3700)
  }

  const handleDrawRemainingAll = () => {
    if (isSpinning || wheelItems.length === 0) return
    const shuffled = shuffleArray(wheelItems)
    if (drawMode === 'group') {
      const nextBuckets = { ...groupBuckets }
      let gIdx = nextGroupIdx
      shuffled.forEach((p) => {
        const g = activeGroups[gIdx % activeGroups.length]
        nextBuckets[g] = [...(nextBuckets[g] || []), p]
        gIdx += 1
      })
      setGroupBuckets(nextBuckets)
      setNextGroupIdx(gIdx % activeGroups.length)
      setPoolIds([])
      setLastPicked(null)
      toast.success(`⚡ สุ่มแบ่งสายที่เหลือทั้งหมด (${shuffled.length} คน) เสร็จสิ้น!`)
    } else {
      const nextPairs = [...knockoutPairs]
      shuffled.forEach((p) => {
        const openIdx = nextPairs.findIndex((pair) => !pair.p2)
        if (openIdx >= 0) {
          nextPairs[openIdx] = { ...nextPairs[openIdx], p2: p }
        } else {
          nextPairs.push({ matchNo: nextPairs.length + 1, p1: p, p2: null })
        }
      })
      setKnockoutPairs(nextPairs)
      setPoolIds([])
      setLastPicked(null)
      toast.success(`⚡ สุ่มประกบคู่น็อกเอาท์ที่เหลือทั้งหมดเสร็จสิ้น!`)
    }
  }

  const handleSaveGroupsToLeague = () => {
    if (!isAdmin || locked) return toast.error('ต้องเข้าสู่ระบบ Admin เพื่อบันทึกสายเข้าลีค')
    const assignmentMap = {}
    let totalAssigned = 0
    activeGroups.forEach((g) => {
      ;(groupBuckets[g] || []).forEach((p) => {
        assignmentMap[p.id] = g
        totalAssigned += 1
      })
    })
    if (totalAssigned === 0) return toast.error('ยังไม่มีผลการจับสายให้บันทึก')

    updateLeagueData((prev) => ({
      ...prev,
      players: (prev.players || []).map((p) =>
        assignmentMap[p.id] ? { ...p, group_name: assignmentMap[p.id] } : p
      )
    }))
    toast.success(`💾 บันทึกการจัดสายให้นักกีฬา ${totalAssigned} คนเข้าตารางลีคเรียบร้อย!`)
  }

  const handleSaveKnockout = () => {
    if (!isAdmin || locked) return toast.error('ต้องเข้าสู่ระบบ Admin เพื่อบันทึกสายน็อกเอาท์')
    if (knockoutPairs.length === 0) return
    const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ')
    updateLeagueData((prev) => ({
      ...prev,
      knockoutDraw: { title: roundTitle, savedAt: stamp, pairs: knockoutPairs }
    }))
    toast.success('💾 บันทึกสายการแข่งขันรอบน็อกเอาท์เรียบร้อย!')
  }

  const handleDownloadPoster = async () => {
    if (!boardRef.current) return
    try {
      const canvas = await html2canvas(boardRef.current, {
        scale: 2,
        backgroundColor: theme.colors.bg,
        useCORS: true
      })
      const a = document.createElement('a')
      a.download = `${league.slug}-${drawMode}-draw.png`
      a.href = canvas.toDataURL('image/png')
      a.click()
      toast.success('ดาวน์โหลดรูปผลจับฉลากเรียบร้อย!')
    } catch {
      toast.error('ไม่สามารถสร้างรูปได้')
    }
  }

  const totalDrawnInGroups = activeGroups.reduce((acc, g) => acc + (groupBuckets[g]?.length || 0), 0)

  return (
    <div className="d-flex flex-column gap-3">
      {/* Header & Mode Switcher */}
      <div className="slp-card p-3 p-md-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
              <Dices size={20} className="slp-accent-text" /> วงล้อสุ่มจับฉลากสด (Live Spinning Wheel)
            </h5>
            <div className="small slp-muted">
              หมุนวงล้อจับทีละคนขึ้นจอทีวี — รองรับทั้งจับฉลากแบ่งสายตอนเปิดลีค และจับประกบคู่น็อกเอาท์วันปิดลีค
            </div>
          </div>
          <div className="d-flex gap-1">
            <Button
              size="sm"
              className={drawMode === 'group' ? 'slp-btn-primary d-inline-flex align-items-center gap-1' : 'slp-btn-outline d-inline-flex align-items-center gap-1'}
              disabled={isSpinning}
              onClick={() => {
                setDrawMode('group')
                setRoundTitle('จับฉลากแบ่งสายเปิดฤดูกาล (Official Group Draw)')
                setLastPicked(null)
              }}
            >
              <Users size={14} /> จับฉลากแบ่งสาย
            </Button>
            <Button
              size="sm"
              className={drawMode === 'knockout' ? 'slp-btn-primary d-inline-flex align-items-center gap-1' : 'slp-btn-outline d-inline-flex align-items-center gap-1'}
              disabled={isSpinning}
              onClick={() => {
                setDrawMode('knockout')
                setRoundTitle('จับฉลากประกบคู่น็อกเอาท์ (Knockout Draw)')
                setLastPicked(null)
              }}
            >
              <Swords size={14} /> จับคู่น็อกเอาท์
            </Button>
          </div>
        </div>

        {/* Quick Pool Selection & Group Count */}
        <Row className="g-2 align-items-center mb-2">
          <Col xs={12} md={6}>
            <Form.Control
              size="sm"
              className="slp-input"
              value={roundTitle}
              onChange={(e) => setRoundTitle(e.target.value)}
            />
          </Col>
          {drawMode === 'group' && (
            <Col xs={6} md={3}>
              <Form.Select
                size="sm"
                className="slp-select"
                disabled={isSpinning}
                value={groupCount}
                onChange={(e) => {
                  setGroupCount(Number(e.target.value))
                  setNextGroupIdx(0)
                }}
              >
                <option value={2}>แบ่ง 2 สาย (A–B)</option>
                <option value={3}>แบ่ง 3 สาย (A–C)</option>
                <option value={4}>แบ่ง 4 สาย (A–D)</option>
              </Form.Select>
            </Col>
          )}
          <Col xs={drawMode === 'group' ? 6 : 12} md={drawMode === 'group' ? 3 : 6} className="d-flex gap-1 flex-wrap justify-content-md-end">
            {unassignedPlayers.length > 0 && (
              <Button size="sm" variant="warning" className="py-1 px-2 small fw-bold" disabled={isSpinning} onClick={() => resetDraw(unassignedPlayers.map((p) => p.id))}>
                รอจับสาย ({unassignedPlayers.length})
              </Button>
            )}
            <Button size="sm" className="slp-btn-outline py-1 px-2 small" disabled={isSpinning} onClick={() => resetDraw(standings.map((p) => p.id))}>
              ทุกคน ({standings.length})
            </Button>
            <Button size="sm" className="slp-btn-outline py-1 px-2 small" disabled={isSpinning} onClick={() => resetDraw(standings.slice(0, 8).map((p) => p.id))}>
              Top 8
            </Button>
          </Col>
        </Row>

        {/* Toggle individual players in wheel */}
        <div className="d-flex flex-wrap gap-1 mt-2">
          {standings.map((p) => {
            const inWheel = poolIds.includes(p.id)
            return (
              <button
                key={p.id}
                type="button"
                disabled={isSpinning}
                className={`slp-tab-pill py-0 px-2 ${inWheel ? 'active' : ''}`}
                style={{ fontSize: '0.74rem' }}
                onClick={() => togglePoolPlayer(p.id)}
              >
                {p.name} {p.group_name === 'รอจับสาย' ? '(รอจับ)' : `(${p.group_name})`}
              </button>
            )
          })}
        </div>
      </div>

      {/* Main Stage: Spinning Wheel + Live Result Board */}
      <Row className="g-3 align-items-start">
        {/* Left: Interactive Spinning Wheel */}
        <Col xs={12} lg={5}>
          <div className="slp-card p-3 p-md-4 text-center">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <Badge bg="info" text="dark">เหลือบนวงล้อ: {wheelItems.length} คน</Badge>
              {drawMode === 'group' && (
                <Badge bg="warning" text="dark">
                  ตาต่อไปลง: สาย {activeGroups[nextGroupIdx % activeGroups.length]}
                </Badge>
              )}
            </div>

            <SpinningWheel
              items={wheelItems}
              rotation={rotation}
              spinning={isSpinning}
              onSpinClick={handleSpinOne}
            />

            {/* Winner Spotlight Banner */}
            {lastPicked && !isSpinning && (
              <div
                className="mt-3 p-2 px-3 rounded fw-bold"
                style={{
                  background: 'rgba(250, 204, 21, 0.16)',
                  border: '1.5px solid var(--slp-accent)',
                  color: 'var(--slp-accent)'
                }}
              >
                🎉 {lastPicked.player.name} → เข้าสู่ {lastPicked.targetLabel}!
              </div>
            )}

            {/* Action Buttons */}
            <div className="d-flex gap-2 mt-3">
              <Button
                className="slp-btn-primary flex-fill py-2 fw-bold d-inline-flex align-items-center justify-content-center gap-1"
                disabled={isSpinning || wheelItems.length === 0}
                onClick={handleSpinOne}
              >
                <Sparkles size={16} /> {isSpinning ? 'กำลังหมุนวงล้อ...' : '🎡 หมุนจับทีละคน'}
              </Button>
              <Button
                variant="outline-warning"
                title="สุ่มที่เหลือทั้งหมดทันที"
                disabled={isSpinning || wheelItems.length === 0}
                onClick={handleDrawRemainingAll}
              >
                <Zap size={16} />
              </Button>
              <Button
                variant="outline-secondary"
                title="รีเซ็ตวงล้อใหม่"
                disabled={isSpinning}
                onClick={() => resetDraw()}
              >
                <RotateCcw size={16} />
              </Button>
            </div>
          </div>
        </Col>

        {/* Right: Official TV Draw Result Board */}
        <Col xs={12} lg={7}>
          <div ref={boardRef} className="slp-card p-3 p-md-4" style={{ border: '2px solid var(--slp-primary)' }}>
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 pb-3 mb-3" style={{ borderBottom: '1px solid var(--slp-border)' }}>
              <div className="d-flex align-items-center gap-2">
                <ClubLogo logoUrl={league.branding?.logoUrl} clubName={league.name} variant="poster" />
                <div>
                  <div className="fw-bold fs-5 slp-primary-text">{league.name}</div>
                  <div className="small slp-muted">{roundTitle}</div>
                </div>
              </div>
              <Badge bg="danger" className="px-2 py-1">LIVE DRAW</Badge>
            </div>

            {drawMode === 'group' ? (
              <Row className="g-2 g-md-3">
                {activeGroups.map((g, gIdx) => {
                  const list = groupBuckets[g] || []
                  const isNextTarget = activeGroups[nextGroupIdx % activeGroups.length] === g && wheelItems.length > 0
                  return (
                    <Col key={g} xs={6}>
                      <div
                        className="slp-card-alt p-2 p-sm-3 h-100"
                        style={{
                          cursor: 'pointer',
                          border: isNextTarget ? '2px solid var(--slp-accent)' : '1px solid var(--slp-border)'
                        }}
                        title="คลิกเพื่อเลือกให้ตาต่อไปลงสายนี้"
                        onClick={() => !isSpinning && setNextGroupIdx(gIdx)}
                      >
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="fw-bold slp-primary-text">สาย {g}</span>
                          <Badge bg={isNextTarget ? 'warning' : 'secondary'} text={isNextTarget ? 'dark' : 'light'}>
                            {list.length} คน
                          </Badge>
                        </div>
                        {list.length === 0 ? (
                          <div className="small slp-muted fst-italic">รอผลจับฉลาก...</div>
                        ) : (
                          <div className="d-flex flex-column gap-1">
                            {list.map((p, idx) => (
                              <div key={p.id} className="small fw-semibold px-2 py-1 rounded" style={{ background: 'var(--slp-surface)' }}>
                                {idx + 1}. {p.name}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </Col>
                  )
                })}
              </Row>
            ) : (
              knockoutPairs.length === 0 ? (
                <div className="text-center py-5 slp-muted small">
                  กดปุ่ม <strong>🎡 หมุนจับทีละคน</strong> เพื่อเริ่มสุ่มประกบคู่น็อกเอาท์!
                </div>
              ) : (
                <Row className="g-2">
                  {knockoutPairs.map((pair) => (
                    <Col key={pair.matchNo} xs={12}>
                      <div className="slp-card-alt p-2 p-sm-3 d-flex justify-content-between align-items-center gap-2">
                        <Badge bg="dark">คู่ {pair.matchNo}</Badge>
                        <div className="flex-fill text-end fw-bold text-truncate">{pair.p1?.name || '-'}</div>
                        <Badge bg="info" text="dark">VS</Badge>
                        <div className="flex-fill text-start fw-bold text-truncate">
                          {pair.p2 ? pair.p2.name : <span className="slp-accent-text">รอจับคู่...</span>}
                        </div>
                      </div>
                    </Col>
                  ))}
                </Row>
              )
            )}
          </div>

          {/* Save & Export Actions */}
          <div className="d-flex justify-content-end gap-2 flex-wrap mt-3">
            <Button size="sm" className="slp-btn-outline d-inline-flex align-items-center gap-1" onClick={handleDownloadPoster}>
              <Download size={14} /> ดาวน์โหลดรูปผลจับฉลาก (PNG)
            </Button>
            {drawMode === 'group' && totalDrawnInGroups > 0 && isAdmin && (
              <Button size="sm" className="slp-btn-primary d-inline-flex align-items-center gap-1" disabled={locked} onClick={handleSaveGroupsToLeague}>
                <Save size={14} /> บันทึกสายเข้าตารางลีคทันที ({totalDrawnInGroups} คน)
              </Button>
            )}
            {drawMode === 'knockout' && knockoutPairs.length > 0 && isAdmin && (
              <Button size="sm" className="slp-btn-primary d-inline-flex align-items-center gap-1" disabled={locked} onClick={handleSaveKnockout}>
                <Save size={14} /> บันทึกสายน็อกเอาท์
              </Button>
            )}
          </div>
        </Col>
      </Row>
    </div>
  )
}
