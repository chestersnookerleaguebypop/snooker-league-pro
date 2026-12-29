import { useRef, useState } from 'react'
import { Row, Col, Button, Badge, Form, Modal } from 'react-bootstrap'
import { Coins, PlusCircle, Trophy, Trash2, Edit3, Lock, CheckCircle2, History, Share2, Copy, Download, FileText } from 'lucide-react'
import html2canvas from 'html2canvas'
import toast from 'react-hot-toast'
import { useLeague } from '../../core/leagueContext'
import { copyTextReliable, copyOrShareElementImage } from '../../utils/sharePosterHelper'
import ClubLogo from '../branding/ClubLogo'
import CoinHistoryModal from './CoinHistoryModal'

function nowStamp() {
  const d = new Date()
  return `${d.toISOString().slice(0, 10)} ${d.toTimeString().slice(0, 5)}`
}

export default function SpecialMatchesPage() {
  const { league, leagueData, theme, features, isAdmin, expiry, updateLeagueData } = useLeague()

  // Admin create special match
  const [title, setTitle] = useState('')
  const [p1Name, setP1Name] = useState('')
  const [p2Name, setP2Name] = useState('')

  // Cheer bet modal
  const [betMatch, setBetMatch] = useState(null)
  const [supporterId, setSupporterId] = useState('')
  const [side, setSide] = useState(1)
  const [amount, setAmount] = useState('50')

  // Admin edit bet modal
  const [editCtx, setEditCtx] = useState(null) // { matchId, bet }
  const [editAmount, setEditAmount] = useState('50')
  const [editSide, setEditSide] = useState(1)

  // Coin history modal & Share poster modal
  const [showHistory, setShowHistory] = useState(false)
  const [posterMatch, setPosterMatch] = useState(null)
  const [exportingPoster, setExportingPoster] = useState(false)
  const posterRef = useRef(null)

  if (!league) return null

  if (!features.coins) {
    const buildSpecialMatchText = (m) => {
    const bets = m.bets || []
    const s1 = bets.filter((b) => Number(b.side) === 1).reduce((a, b) => a + Number(b.amount || 0), 0)
    const s2 = bets.filter((b) => Number(b.side) === 2).reduce((a, b) => a + Number(b.amount || 0), 0)
    return [
      `🎯 แมตช์พิเศษ ${league.name}`,
      `🔥 ${m.title}`,
      `⚔️ ${m.player1} (🪙 ${s1}) VS ${m.player2} (🪙 ${s2})`,
      `💰 กองกลางรวม: ${(s1 + s2).toLocaleString()} Coins (${bets.length} รายการ)`
    ].join('\n')
  }

  const handleDownloadSpecialPoster = async () => {
    if (!posterRef.current || !posterMatch) return
    setExportingPoster(true)
    try {
      const canvas = await html2canvas(posterRef.current, {
        scale: 2,
        backgroundColor: theme.colors.bg,
        useCORS: true
      })
      const a = document.createElement('a')
      a.download = `${league.slug}-special-match.png`
      a.href = canvas.toDataURL('image/png')
      a.click()
      toast.success('ดาวน์โหลดรูปแมตช์พิเศษเรียบร้อย!')
    } catch {
      toast.error('ไม่สามารถสร้างรูปได้')
    } finally {
      setExportingPoster(false)
    }
  }

  const handleCopySpecialPosterImage = async () => {
    if (!posterRef.current || !posterMatch) return
    setExportingPoster(true)
    try {
      await copyOrShareElementImage(posterRef.current, `${league.slug}-special-match.png`, theme.colors.bg)
    } catch {
      toast.error('ไม่สามารถคัดลอกรูปได้')
    } finally {
      setExportingPoster(false)
    }
  }

  return (
      <div className="slp-card p-4 text-center">
        <Lock size={34} className="slp-muted mb-2" />
        <h5 className="fw-bold mb-1">ระบบคอยน์และแมตช์พิเศษถูกปิดใช้งาน</h5>
        <p className="small slp-muted mb-0">
          ลีคนี้ไม่ได้เปิดใช้งานฟังก์ชัน Coin (สามารถทดลองกดเปิดในแถบ Demo สด มุมขวาล่างได้ทันที)
        </p>
      </div>
    )
  }

  const players = leagueData?.players || []
  const specialMatches = leagueData?.specialMatches || []
  const adminLocked = expiry.isExpired

  const handleCreateMatch = (e) => {
    e.preventDefault()
    if (adminLocked) return toast.error('ซอฟต์แวร์หมดอายุ กรุณาต่ออายุก่อนแก้ไข')
    if (!title.trim() || !p1Name.trim() || !p2Name.trim()) {
      return toast.error('กรุณากรอกชื่อแมตช์และผู้เล่นทั้ง 2 ฝั่ง')
    }
    const newMatch = {
      id: `sp_${Date.now().toString(36)}`,
      title: title.trim(),
      player1: p1Name.trim(),
      player2: p2Name.trim(),
      status: 'open',
      winnerSide: null,
      bets: []
    }
    updateLeagueData((prev) => ({
      ...prev,
      specialMatches: [newMatch, ...(prev.specialMatches || [])]
    }))
    setTitle('')
    setP1Name('')
    setP2Name('')
    toast.success('สร้างแมตช์พิเศษเรียบร้อย!')
  }

  const handlePlaceBet = (e) => {
    e.preventDefault()
    const amt = Math.max(10, Number(amount || 0))
    const supporter = players.find((p) => p.id === supporterId)
    if (!supporter) return toast.error('กรุณาเลือกผู้เล่นที่ลงคอยน์เชียร์')
    if ((supporter.coins || 0) < amt) {
      return toast.error(`คอยน์ของ ${supporter.name} ไม่พอ (คงเหลือ ${supporter.coins || 0})`)
    }

    const newBet = {
      id: `bet_${Date.now().toString(36)}`,
      supporterId: supporter.id,
      supporterName: supporter.name,
      side: Number(side),
      amount: amt
    }

    const newBalance = (supporter.coins || 0) - amt
    const pickedName = Number(side) === 1 ? betMatch.player1 : betMatch.player2
    const logEntry = {
      id: `cl_${Date.now().toString(36)}`,
      time: nowStamp(),
      playerId: supporter.id,
      playerName: supporter.name,
      delta: -amt,
      balanceAfter: newBalance,
      reason: `ลงคอยน์เชียร์ฝั่ง ${pickedName}`,
      matchTitle: betMatch.title
    }

    updateLeagueData((prev) => ({
      ...prev,
      players: (prev.players || []).map((p) =>
        p.id === supporter.id ? { ...p, coins: newBalance } : p
      ),
      specialMatches: (prev.specialMatches || []).map((m) =>
        m.id === betMatch.id ? { ...m, bets: [...(m.bets || []), newBet] } : m
      ),
      coinLogs: [logEntry, ...(prev.coinLogs || [])].slice(0, 200)
    }))

    toast.success(`${supporter.name} ลงเชียร์ ${amt} Coins เรียบร้อย!`)
    setBetMatch(null)
    setSupporterId('')
  }

  const handleDeleteBet = (matchId, bet) => {
    if (!isAdmin || adminLocked) return
    if (!window.confirm(`ลบรายการเชียร์ของ ${bet.supporterName} (${bet.amount} Coins) และคืนคอยน์ใช่หรือไม่?`)) return

    const targetMatch = specialMatches.find((m) => m.id === matchId)
    const targetPlayer = players.find((p) => p.id === bet.supporterId)
    const refundAmt = Number(bet.amount || 0)
    const nextBal = (targetPlayer?.coins || 0) + refundAmt
    const logEntry = {
      id: `cl_${Date.now().toString(36)}`,
      time: nowStamp(),
      playerId: bet.supporterId,
      playerName: bet.supporterName,
      delta: refundAmt,
      balanceAfter: nextBal,
      reason: 'คืนคอยน์ (Admin ลบรายการเชียร์)',
      matchTitle: targetMatch?.title || 'แมตช์พิเศษ'
    }

    updateLeagueData((prev) => ({
      ...prev,
      players: (prev.players || []).map((p) =>
        p.id === bet.supporterId ? { ...p, coins: nextBal } : p
      ),
      specialMatches: (prev.specialMatches || []).map((m) =>
        m.id === matchId ? { ...m, bets: (m.bets || []).filter((b) => b.id !== bet.id) } : m
      ),
      coinLogs: [logEntry, ...(prev.coinLogs || [])].slice(0, 200)
    }))
    toast.success('ลบรายการและคืนคอยน์ให้ผู้เล่นแล้ว')
  }

  const handleSaveEditBet = (e) => {
    e.preventDefault()
    if (!editCtx || adminLocked) return
    const nextAmt = Math.max(10, Number(editAmount || 0))
    const diff = nextAmt - Number(editCtx.bet.amount || 0)

    const targetMatch = specialMatches.find((m) => m.id === editCtx.matchId)
    const targetPlayer = players.find((p) => p.id === editCtx.bet.supporterId)
    const nextBal = Math.max(0, (targetPlayer?.coins || 0) - diff)
    const logEntry =
      diff !== 0
        ? {
            id: `cl_${Date.now().toString(36)}`,
            time: nowStamp(),
            playerId: editCtx.bet.supporterId,
            playerName: editCtx.bet.supporterName,
            delta: -diff,
            balanceAfter: nextBal,
            reason: `Admin แก้ไขยอดเชียร์ (${editCtx.bet.amount} → ${nextAmt})`,
            matchTitle: targetMatch?.title || 'แมตช์พิเศษ'
          }
        : null

    updateLeagueData((prev) => ({
      ...prev,
      players: (prev.players || []).map((p) =>
        p.id === editCtx.bet.supporterId ? { ...p, coins: nextBal } : p
      ),
      specialMatches: (prev.specialMatches || []).map((m) =>
        m.id === editCtx.matchId
          ? {
              ...m,
              bets: (m.bets || []).map((b) =>
                b.id === editCtx.bet.id ? { ...b, amount: nextAmt, side: Number(editSide) } : b
              )
            }
          : m
      ),
      coinLogs: logEntry ? [logEntry, ...(prev.coinLogs || [])].slice(0, 200) : prev.coinLogs || []
    }))
    toast.success('แก้ไขรายการลงคอยน์เรียบร้อย (ปรับยอดคอยน์อัตโนมัติ)')
    setEditCtx(null)
  }

  const handleSettleMatch = (match, winnerSide) => {
    if (!isAdmin || adminLocked) return
    const winnerName = winnerSide === 1 ? match.player1 : match.player2
    if (!window.confirm(`ยืนยันให้ "${winnerName}" ชนะและจ่ายคอยน์รางวัลอัตโนมัติ?`)) return

    const bets = match.bets || []
    const totalPool = bets.reduce((acc, b) => acc + Number(b.amount || 0), 0)
    const winningBets = bets.filter((b) => Number(b.side) === winnerSide)
    const winningPool = winningBets.reduce((acc, b) => acc + Number(b.amount || 0), 0)

    const payouts = {}
    if (winningPool > 0) {
      winningBets.forEach((b) => {
        const share = Math.round((Number(b.amount) / winningPool) * totalPool)
        payouts[b.supporterId] = (payouts[b.supporterId] || 0) + share
      })
    }

    const payoutLogs = []
    updateLeagueData((prev) => {
      const nextPlayers = (prev.players || []).map((p) => {
        if (!payouts[p.id]) return p
        const nextBal = (p.coins || 0) + payouts[p.id]
        payoutLogs.push({
          id: `cl_win_${p.id}_${Date.now().toString(36)}`,
          time: nowStamp(),
          playerId: p.id,
          playerName: p.name,
          delta: payouts[p.id],
          balanceAfter: nextBal,
          reason: `🏆 ชนะคอยน์เชียร์ (${winnerName} ชนะ)`,
          matchTitle: match.title
        })
        return { ...p, coins: nextBal }
      })
      return {
        ...prev,
        players: nextPlayers,
        specialMatches: (prev.specialMatches || []).map((m) =>
          m.id === match.id ? { ...m, status: 'settled', winnerSide } : m
        ),
        coinLogs: [...payoutLogs, ...(prev.coinLogs || [])].slice(0, 200)
      }
    })
    toast.success(`ปิดแมตช์และจ่ายรางวัลรวม ${totalPool} Coins ให้ผู้เชียร์ฝั่งชนะเรียบร้อย! 🎉`)
  }

  const buildSpecialMatchText = (m) => {
    const bets = m.bets || []
    const s1 = bets.filter((b) => Number(b.side) === 1).reduce((a, b) => a + Number(b.amount || 0), 0)
    const s2 = bets.filter((b) => Number(b.side) === 2).reduce((a, b) => a + Number(b.amount || 0), 0)
    return [
      `🎯 แมตช์พิเศษ ${league.name}`,
      `🔥 ${m.title}`,
      `⚔️ ${m.player1} (🪙 ${s1}) VS ${m.player2} (🪙 ${s2})`,
      `💰 กองกลางรวม: ${(s1 + s2).toLocaleString()} Coins (${bets.length} รายการ)`
    ].join('\n')
  }

  const handleDownloadSpecialPoster = async () => {
    if (!posterRef.current || !posterMatch) return
    setExportingPoster(true)
    try {
      const canvas = await html2canvas(posterRef.current, {
        scale: 2,
        backgroundColor: theme.colors.bg,
        useCORS: true
      })
      const a = document.createElement('a')
      a.download = `${league.slug}-special-match.png`
      a.href = canvas.toDataURL('image/png')
      a.click()
      toast.success('ดาวน์โหลดรูปแมตช์พิเศษเรียบร้อย!')
    } catch {
      toast.error('ไม่สามารถสร้างรูปได้')
    } finally {
      setExportingPoster(false)
    }
  }

  const handleCopySpecialPosterImage = async () => {
    if (!posterRef.current || !posterMatch) return
    setExportingPoster(true)
    try {
      await copyOrShareElementImage(posterRef.current, `${league.slug}-special-match.png`, theme.colors.bg)
    } catch {
      toast.error('ไม่สามารถคัดลอกรูปได้')
    } finally {
      setExportingPoster(false)
    }
  }

  return (
    <div className="d-flex flex-column gap-3">
      <div className="slp-card p-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
        <div>
          <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
            <Coins size={20} className="slp-accent-text" /> แมตช์พิเศษ &amp; ระบบคอยน์เชียร์
          </h5>
          <div className="small slp-muted">
            ลงคอยน์เชียร์คู่เด็ดประจำสัปดาห์ — ผู้ชนะแบ่งกองกลางอัตโนมัติ (Admin สามารถแก้ไข/ลบรายการลงเชียร์ได้)
          </div>
        </div>
        <Button size="sm" className="slp-btn-outline d-inline-flex align-items-center gap-1" onClick={() => setShowHistory(true)}>
          <History size={14} /> ประวัติคอยน์
        </Button>
      </div>

      {/* Admin Create Special Match */}
      {isAdmin && (
        <div className="slp-card p-3">
          <div className="fw-bold small mb-2 d-flex align-items-center gap-1">
            <PlusCircle size={15} className="slp-primary-text" /> สร้างแมตช์พิเศษใหม่ (Admin)
          </div>
          <Form onSubmit={handleCreateMatch}>
            <Row className="g-2">
              <Col xs={12} md={4}>
                <Form.Control
                  className="slp-input"
                  placeholder="ชื่อแมตช์ เช่น ศึกชิงบัลลังก์"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={adminLocked}
                />
              </Col>
              <Col xs={6} md={3}>
                <Form.Control
                  className="slp-input"
                  placeholder="ผู้เล่นฝั่ง 1"
                  value={p1Name}
                  onChange={(e) => setP1Name(e.target.value)}
                  disabled={adminLocked}
                />
              </Col>
              <Col xs={6} md={3}>
                <Form.Control
                  className="slp-input"
                  placeholder="ผู้เล่นฝั่ง 2"
                  value={p2Name}
                  onChange={(e) => setP2Name(e.target.value)}
                  disabled={adminLocked}
                />
              </Col>
              <Col xs={12} md={2}>
                <Button type="submit" className="slp-btn-primary w-100" disabled={adminLocked}>
                  + สร้างคู่
                </Button>
              </Col>
            </Row>
          </Form>
        </div>
      )}

      {/* List of Special Matches */}
      {specialMatches.length === 0 ? (
        <div className="slp-card p-4 text-center slp-muted small">
          ยังไม่มีแมตช์พิเศษในลีคนี้
        </div>
      ) : (
        specialMatches.map((m) => {
          const bets = m.bets || []
          const side1Total = bets.filter((b) => Number(b.side) === 1).reduce((a, b) => a + Number(b.amount || 0), 0)
          const side2Total = bets.filter((b) => Number(b.side) === 2).reduce((a, b) => a + Number(b.amount || 0), 0)
          const totalPool = side1Total + side2Total

          const buildSpecialMatchText = (m) => {
    const bets = m.bets || []
    const s1 = bets.filter((b) => Number(b.side) === 1).reduce((a, b) => a + Number(b.amount || 0), 0)
    const s2 = bets.filter((b) => Number(b.side) === 2).reduce((a, b) => a + Number(b.amount || 0), 0)
    return [
      `🎯 แมตช์พิเศษ ${league.name}`,
      `🔥 ${m.title}`,
      `⚔️ ${m.player1} (🪙 ${s1}) VS ${m.player2} (🪙 ${s2})`,
      `💰 กองกลางรวม: ${(s1 + s2).toLocaleString()} Coins (${bets.length} รายการ)`
    ].join('\n')
  }

  const handleDownloadSpecialPoster = async () => {
    if (!posterRef.current || !posterMatch) return
    setExportingPoster(true)
    try {
      const canvas = await html2canvas(posterRef.current, {
        scale: 2,
        backgroundColor: theme.colors.bg,
        useCORS: true
      })
      const a = document.createElement('a')
      a.download = `${league.slug}-special-match.png`
      a.href = canvas.toDataURL('image/png')
      a.click()
      toast.success('ดาวน์โหลดรูปแมตช์พิเศษเรียบร้อย!')
    } catch {
      toast.error('ไม่สามารถสร้างรูปได้')
    } finally {
      setExportingPoster(false)
    }
  }

  const handleCopySpecialPosterImage = async () => {
    if (!posterRef.current || !posterMatch) return
    setExportingPoster(true)
    try {
      await copyOrShareElementImage(posterRef.current, `${league.slug}-special-match.png`, theme.colors.bg)
    } catch {
      toast.error('ไม่สามารถคัดลอกรูปได้')
    } finally {
      setExportingPoster(false)
    }
  }

  return (
            <div key={m.id} className="slp-card p-3 p-md-4">
              <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                <div>
                  <div className="fw-bold fs-6 d-flex align-items-center gap-2">
                    <span>🎯 {m.title}</span>
                    <Badge bg={m.status === 'open' ? 'success' : 'secondary'}>
                      {m.status === 'open' ? 'เปิดลงคอยน์' : 'จบการแข่งขันแล้ว'}
                    </Badge>
                  </div>
                  <div className="small slp-muted">
                    กองกลางรวม: <strong className="slp-accent-text">🪙 {totalPool} Coins</strong> ({bets.length} รายการ)
                  </div>
                </div>
                <div className="d-flex gap-2 flex-wrap">
                  <Button
                    size="sm"
                    className="slp-btn-outline d-inline-flex align-items-center gap-1"
                    onClick={() => setPosterMatch(m)}
                  >
                    <Share2 size={13} /> แชร์รูป
                  </Button>
                  {m.status === 'open' && (
                    <Button
                      size="sm"
                      className="slp-btn-primary"
                      onClick={() => {
                        setBetMatch(m)
                        setSide(1)
                        setAmount('50')
                      }}
                    >
                      🪙 ลงคอยน์เชียร์
                    </Button>
                  )}
                </div>
              </div>

              <Row className="g-2 mb-3">
                {[
                  { num: 1, name: m.player1, total: side1Total },
                  { num: 2, name: m.player2, total: side2Total }
                ].map((s) => {
                  const isWinner = m.status === 'settled' && m.winnerSide === s.num
                  const buildSpecialMatchText = (m) => {
    const bets = m.bets || []
    const s1 = bets.filter((b) => Number(b.side) === 1).reduce((a, b) => a + Number(b.amount || 0), 0)
    const s2 = bets.filter((b) => Number(b.side) === 2).reduce((a, b) => a + Number(b.amount || 0), 0)
    return [
      `🎯 แมตช์พิเศษ ${league.name}`,
      `🔥 ${m.title}`,
      `⚔️ ${m.player1} (🪙 ${s1}) VS ${m.player2} (🪙 ${s2})`,
      `💰 กองกลางรวม: ${(s1 + s2).toLocaleString()} Coins (${bets.length} รายการ)`
    ].join('\n')
  }

  const handleDownloadSpecialPoster = async () => {
    if (!posterRef.current || !posterMatch) return
    setExportingPoster(true)
    try {
      const canvas = await html2canvas(posterRef.current, {
        scale: 2,
        backgroundColor: theme.colors.bg,
        useCORS: true
      })
      const a = document.createElement('a')
      a.download = `${league.slug}-special-match.png`
      a.href = canvas.toDataURL('image/png')
      a.click()
      toast.success('ดาวน์โหลดรูปแมตช์พิเศษเรียบร้อย!')
    } catch {
      toast.error('ไม่สามารถสร้างรูปได้')
    } finally {
      setExportingPoster(false)
    }
  }

  const handleCopySpecialPosterImage = async () => {
    if (!posterRef.current || !posterMatch) return
    setExportingPoster(true)
    try {
      await copyOrShareElementImage(posterRef.current, `${league.slug}-special-match.png`, theme.colors.bg)
    } catch {
      toast.error('ไม่สามารถคัดลอกรูปได้')
    } finally {
      setExportingPoster(false)
    }
  }

  return (
                    <Col key={s.num} xs={6}>
                      <div
                        className="slp-card-alt p-2 p-sm-3 text-center h-100"
                        style={{
                          border: isWinner ? '2px solid var(--slp-accent)' : '1px solid var(--slp-border)'
                        }}
                      >
                        <div className="fw-bold">
                          {isWinner && <Trophy size={14} className="slp-accent-text me-1" />}
                          {s.name}
                        </div>
                        <div className="slp-accent-text fw-bold small mt-1">🪙 {s.total}</div>
                        {isAdmin && m.status === 'open' && (
                          <Button
                            size="sm"
                            variant="outline-success"
                            className="mt-2 py-0 px-2"
                            style={{ fontSize: '0.72rem' }}
                            disabled={adminLocked}
                            onClick={() => handleSettleMatch(m, s.num)}
                          >
                            <CheckCircle2 size={12} className="me-1" /> ให้ฝั่งนี้ชนะ
                          </Button>
                        )}
                      </div>
                    </Col>
                  )
                })}
              </Row>

              {/* Supporters List (Admin can Edit / Delete any bet) */}
              {bets.length > 0 && (
                <div className="d-flex flex-column gap-1">
                  <div className="small fw-bold slp-muted mb-1">รายชื่อผู้ลงคอยน์เชียร์:</div>
                  {bets.map((b) => (
                    <div
                      key={b.id}
                      className="slp-card-alt px-2 px-sm-3 py-2 d-flex justify-content-between align-items-center gap-2 small"
                    >
                      <div>
                        <strong>{b.supporterName}</strong>{' '}
                        <span className="slp-muted">
                          เชียร์ <strong className="slp-primary-text">{Number(b.side) === 1 ? m.player1 : m.player2}</strong>
                        </span>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <span className="slp-accent-text fw-bold">🪙 {b.amount}</span>
                        {isAdmin && m.status === 'open' && !adminLocked && (
                          <>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-info py-0 px-1"
                              title="แก้ไขรายการเชียร์"
                              onClick={() => {
                                setEditCtx({ matchId: m.id, bet: b })
                                setEditAmount(String(b.amount))
                                setEditSide(b.side)
                              }}
                            >
                              <Edit3 size={12} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger py-0 px-1"
                              title="ลบและคืนคอยน์"
                              onClick={() => handleDeleteBet(m.id, b)}
                            >
                              <Trash2 size={12} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })
      )}

      {/* Modal: Place Coin Cheer */}
      <Modal show={Boolean(betMatch)} onHide={() => setBetMatch(null)} centered>
        <Modal.Header closeButton style={{ background: 'var(--slp-surface)', color: 'var(--slp-text)', borderColor: 'var(--slp-border)' }}>
          <Modal.Title className="fs-6 fw-bold">🪙 ลงคอยน์เชียร์: {betMatch?.title}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handlePlaceBet}>
          <Modal.Body style={{ background: 'var(--slp-bg)', color: 'var(--slp-text)' }} className="d-flex flex-column gap-3">
            <Form.Group>
              <Form.Label className="small fw-semibold">ชื่อผู้ลงคอยน์</Form.Label>
              <Form.Select className="slp-select" value={supporterId} onChange={(e) => setSupporterId(e.target.value)} required>
                <option value="">-- เลือกนักกีฬา --</option>
                {players.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (คงเหลือ {p.coins || 0} Coins)
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group>
              <Form.Label className="small fw-semibold">เลือกฝั่งที่เชียร์</Form.Label>
              <div className="d-flex gap-2">
                <Button type="button" className={side === 1 ? 'slp-btn-primary flex-fill' : 'slp-btn-outline flex-fill'} onClick={() => setSide(1)}>
                  {betMatch?.player1}
                </Button>
                <Button type="button" className={side === 2 ? 'slp-btn-primary flex-fill' : 'slp-btn-outline flex-fill'} onClick={() => setSide(2)}>
                  {betMatch?.player2}
                </Button>
              </div>
            </Form.Group>
            <Form.Group>
              <Form.Label className="small fw-semibold">จำนวนคอยน์</Form.Label>
              <Form.Control type="number" min="10" step="10" className="slp-input" value={amount} onChange={(e) => setAmount(e.target.value)} required />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer style={{ background: 'var(--slp-surface)', borderColor: 'var(--slp-border)' }}>
            <Button variant="secondary" size="sm" onClick={() => setBetMatch(null)}>ยกเลิก</Button>
            <Button type="submit" size="sm" className="slp-btn-primary">ยืนยันลงคอยน์</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Modal: Admin Edit Bet */}
      <Modal show={Boolean(editCtx)} onHide={() => setEditCtx(null)} centered>
        <Modal.Header closeButton style={{ background: 'var(--slp-surface)', color: 'var(--slp-text)', borderColor: 'var(--slp-border)' }}>
          <Modal.Title className="fs-6 fw-bold">✏️ แก้ไขคอยน์เชียร์ ({editCtx?.bet?.supporterName})</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSaveEditBet}>
          <Modal.Body style={{ background: 'var(--slp-bg)', color: 'var(--slp-text)' }} className="d-flex flex-column gap-3">
            <Form.Group>
              <Form.Label className="small fw-semibold">ฝั่งที่เชียร์</Form.Label>
              <Form.Select className="slp-select" value={editSide} onChange={(e) => setEditSide(Number(e.target.value))}>
                <option value={1}>ฝั่ง 1</option>
                <option value={2}>ฝั่ง 2</option>
              </Form.Select>
            </Form.Group>
            <Form.Group>
              <Form.Label className="small fw-semibold">จำนวนคอยน์ใหม่</Form.Label>
              <Form.Control type="number" min="10" step="10" className="slp-input" value={editAmount} onChange={(e) => setEditAmount(e.target.value)} required />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer style={{ background: 'var(--slp-surface)', borderColor: 'var(--slp-border)' }}>
            <Button variant="secondary" size="sm" onClick={() => setEditCtx(null)}>ยกเลิก</Button>
            <Button type="submit" size="sm" className="slp-btn-primary">บันทึกการแก้ไข</Button>
          </Modal.Footer>
        </Form>
      </Modal>
      {/* Special Match Poster Share Modal */}
      {posterMatch && (() => {
        const bets = posterMatch.bets || []
        const s1 = bets.filter((b) => Number(b.side) === 1).reduce((a, b) => a + Number(b.amount || 0), 0)
        const s2 = bets.filter((b) => Number(b.side) === 2).reduce((a, b) => a + Number(b.amount || 0), 0)
        return (
          <Modal show={Boolean(posterMatch)} onHide={() => setPosterMatch(null)} centered>
            <Modal.Header closeButton style={{ background: 'var(--slp-surface)', color: 'var(--slp-text)', borderColor: 'var(--slp-border)' }}>
              <Modal.Title className="fs-6 fw-bold">📸 โปสเตอร์แมตช์พิเศษ</Modal.Title>
            </Modal.Header>
            <Modal.Body style={{ background: 'var(--slp-bg)', color: 'var(--slp-text)' }}>
              <div
                ref={posterRef}
                className="p-3"
                style={{
                  background: `linear-gradient(155deg, ${theme.colors.surface} 0%, ${theme.colors.bg} 100%)`,
                  color: theme.colors.text,
                  border: `2px solid ${theme.colors.accent}`,
                  borderRadius: '16px'
                }}
              >
                <div className="d-flex align-items-center gap-2 pb-2 mb-3" style={{ borderBottom: `1px solid ${theme.colors.border}` }}>
                  <ClubLogo logoUrl={league.branding?.logoUrl} clubName={league.name} variant="navbar" />
                  <div>
                    <div className="fw-bold small" style={{ color: theme.colors.primary }}>{league.name}</div>
                    <div style={{ fontSize: '0.72rem', color: theme.colors.accent, fontWeight: 700 }}>🎯 SPECIAL MATCH</div>
                  </div>
                </div>

                <div className="text-center mb-3">
                  <div className="fw-bold fs-5 mb-2">{posterMatch.title}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 8, alignItems: 'center' }}>
                    <div className="p-2 rounded" style={{ background: theme.colors.surfaceAlt }}>
                      <div className="fw-bold">{posterMatch.player1}</div>
                      <div style={{ color: theme.colors.accent, fontWeight: 800 }}>🪙 {s1.toLocaleString()}</div>
                    </div>
                    <div className="fw-bold" style={{ color: theme.colors.primary }}>VS</div>
                    <div className="p-2 rounded" style={{ background: theme.colors.surfaceAlt }}>
                      <div className="fw-bold">{posterMatch.player2}</div>
                      <div style={{ color: theme.colors.accent, fontWeight: 800 }}>🪙 {s2.toLocaleString()}</div>
                    </div>
                  </div>
                  <div className="mt-2 small" style={{ color: theme.colors.textMuted }}>
                    กองกลางรวม: <strong style={{ color: theme.colors.accent }}>🪙 {(s1 + s2).toLocaleString()} Coins</strong> ({bets.length} รายการ)
                  </div>
                </div>
              </div>
            </Modal.Body>
            <Modal.Footer style={{ background: 'var(--slp-surface)', borderColor: 'var(--slp-border)' }} className="d-flex flex-wrap gap-1">
              <Button variant="secondary" size="sm" onClick={() => setPosterMatch(null)}>ปิด</Button>
              <Button
                size="sm"
                className="slp-btn-outline d-inline-flex align-items-center gap-1"
                onClick={() => copyTextReliable(buildSpecialMatchText(posterMatch), '📝 คัดลอกข้อความแมตช์พิเศษแล้ว!')}
              >
                <FileText size={13} /> ข้อความ
              </Button>
              <Button size="sm" className="slp-btn-outline d-inline-flex align-items-center gap-1" disabled={exportingPoster} onClick={handleCopySpecialPosterImage}>
                <Copy size={13} /> คัดลอกรูป
              </Button>
              <Button
                size="sm"
                variant="success"
                className="d-inline-flex align-items-center gap-1 fw-bold"
                onClick={() => window.open(`https://line.me/R/msg/text/?${encodeURIComponent(buildSpecialMatchText(posterMatch))}`, '_blank', 'noopener,noreferrer')}
              >
                <Share2 size={13} /> LINE
              </Button>
              <Button size="sm" className="slp-btn-primary d-inline-flex align-items-center gap-1" disabled={exportingPoster} onClick={handleDownloadSpecialPoster}>
                <Download size={13} /> PNG
              </Button>
            </Modal.Footer>
          </Modal>
        )
      })()}

      {/* Coin History Ledger Modal */}
      <CoinHistoryModal show={showHistory} onHide={() => setShowHistory(false)} />
    </div>
  )
}
