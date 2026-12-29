import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Row, Col, Form, Badge, ProgressBar, Button, Modal } from 'react-bootstrap'
import { BarChart3, Swords, Sparkles, Lock, User, Trophy, ArrowLeft, Search, History, Share2, Download, List, LayoutGrid, Copy, FileText } from 'lucide-react'
import html2canvas from 'html2canvas'
import toast from 'react-hot-toast'
import { useLeague } from '../../core/leagueContext'
import { computeStandings } from '../../core/rule15'
import { evaluatePlayerHandicap } from '../handicap/handicapEngine'
import HandicapRulesModal from '../handicap/HandicapRulesModal'
import { copyTextReliable, copyOrShareElementImage } from '../../utils/sharePosterHelper'
import ClubLogo from '../branding/ClubLogo'
import CoinHistoryModal from '../coins/CoinHistoryModal'
import PlayerAvatar from './PlayerAvatar'

export default function PlayerStatsPage() {
  const { league, leagueData, theme, features, seasonPlayers, seasonMatches, activeSeasonObj, selectedSeason } = useLeague()
  const [searchParams, setSearchParams] = useSearchParams()
  const players = seasonPlayers || []
  const matches = seasonMatches || []

  const standings = useMemo(
    () => computeStandings(players, matches, 'ALL', { scoringMode: activeSeasonObj?.scoringMode || 'win3', maxFrames: activeSeasonObj?.maxFrames || 3 }),
    [players, matches, activeSeasonObj?.scoringMode, activeSeasonObj?.maxFrames]
  )
  const playerMap = useMemo(() => {
    const m = {}
    standings.forEach((p) => { m[p.id] = p })
    return m
  }, [standings])

  const queryPlayerId = searchParams.get('player') || ''
  const [selectedPlayerId, setSelectedPlayerId] = useState(queryPlayerId || standings[0]?.id || '')
  const [p1Id, setP1Id] = useState(queryPlayerId || standings[0]?.id || '')
  const [p2Id, setP2Id] = useState(standings[1]?.id || '')
  const [playerSearch, setPlayerSearch] = useState('')
  const [groupFilter, setGroupFilter] = useState('ALL')
  const [dirView, setDirView] = useState('table') // 'table' | 'card'
  const [showCoinHistory, setShowCoinHistory] = useState(false)
  const [showPlayerCard, setShowPlayerCard] = useState(false)
  const [showRemainingShare, setShowRemainingShare] = useState(false)
  const [showHandicapRules, setShowHandicapRules] = useState(false)
  const [exportingRemaining, setExportingRemaining] = useState(false)
  const remainingPosterRef = useRef(null)
  const [exportingCard, setExportingCard] = useState(false)
  const playerCardRef = useRef(null)

  // Sync whenever user clicks a player from Leaderboard (?player=...)
  useEffect(() => {
    if (queryPlayerId && playerMap[queryPlayerId]) {
      setSelectedPlayerId(queryPlayerId)
      setP1Id(queryPlayerId)
      if (p2Id === queryPlayerId) {
        const other = standings.find((p) => p.id !== queryPlayerId)
        if (other) setP2Id(other.id)
      }
    }
  }, [queryPlayerId, playerMap, standings])

  const selectedPlayer = playerMap[selectedPlayerId] || standings[0] || null

  const selectedMatches = useMemo(() => {
    if (!selectedPlayer) return []
    return [...matches]
      .filter((m) => m.player1_id === selectedPlayer.id || m.player2_id === selectedPlayer.id)
      .reverse()
  }, [matches, selectedPlayer])

  const activeP1 = standings.find((p) => p.id === (p1Id || standings[0]?.id))
  const activeP2 = standings.find((p) => p.id === (p2Id || standings[1]?.id))

  const h2hMatches = useMemo(() => {
    if (!activeP1 || !activeP2 || activeP1.id === activeP2.id) return []
    return matches.filter(
      (m) =>
        (m.player1_id === activeP1.id && m.player2_id === activeP2.id) ||
        (m.player1_id === activeP2.id && m.player2_id === activeP1.id)
    )
  }, [matches, activeP1, activeP2])

  const h2hSummary = useMemo(() => {
    let p1Wins = 0
    let p2Wins = 0
    h2hMatches.forEach((m) => {
      const p1IsFirst = m.player1_id === activeP1?.id
      const s1 = p1IsFirst ? Number(m.score1) : Number(m.score2)
      const s2 = p1IsFirst ? Number(m.score2) : Number(m.score1)
      if (s1 > s2) p1Wins += 1
      else if (s2 > s1) p2Wins += 1
    })
    return { p1Wins, p2Wins }
  }, [h2hMatches, activeP1])

  const aiProb = useMemo(() => {
    if (!activeP1 || !activeP2) return { p1: 50, p2: 50 }
    const score1 = (activeP1.winRate || 50) * 0.5 + (activeP1.highBreak || 30) * 0.3 + h2hSummary.p1Wins * 12 + 10
    const score2 = (activeP2.winRate || 50) * 0.5 + (activeP2.highBreak || 30) * 0.3 + h2hSummary.p2Wins * 12 + 10
    const p1Pct = Math.min(88, Math.max(12, Math.round((score1 / (score1 + score2)) * 100)))
    return { p1: p1Pct, p2: 100 - p1Pct }
  }, [activeP1, activeP2, h2hSummary])

  if (!league) return null

  if (standings.length === 0) {
    return (
      <div className="slp-card p-4 text-center slp-muted small">
        ยังไม่มีข้อมูลนักกีฬาในลีคนี้สำหรับคำนวณสถิติ
      </div>
    )
  }

  const handleSelectProfile = (id) => {
    setSelectedPlayerId(id)
    setP1Id(id)
    setSearchParams({ player: id })
  }

  const handleDownloadPlayerCard = async () => {
    if (!playerCardRef.current || !selectedPlayer) return
    setExportingCard(true)
    try {
      const canvas = await html2canvas(playerCardRef.current, {
        scale: 2,
        backgroundColor: theme.colors.bg,
        useCORS: true
      })
      const safePlayerName = String(selectedPlayer.name || selectedPlayer.id)
        .trim()
        .replace(/[\\/:*?"<>|]/g, '')
        .replace(/\s+/g, '_')
      const a = document.createElement('a')
      a.download = `${safePlayerName}_${league.slug}_card.png`
      a.href = canvas.toDataURL('image/png')
      a.click()
      toast.success(`ดาวน์โหลดการ์ด "${safePlayerName}_${league.slug}_card.png" เรียบร้อย!`)
    } catch {
      toast.error('ไม่สามารถสร้างการ์ดได้')
    } finally {
      setExportingCard(false)
    }
  }

  const buildCardText = () => {
    if (!selectedPlayer) return ''
    return [
      `🎱 การ์ดนักกีฬา ${league.name}`,
      `🏆 อันดับ #${selectedPlayer.rank} — ${selectedPlayer.name} (สาย ${selectedPlayer.group_name || '-'})`,
      `🎯 แต้มต่อ: ${selectedPlayer.handicap || '0'}`,
      `📊 ชนะ ${selectedPlayer.won} / แพ้ ${selectedPlayer.lost} (Win Rate ${selectedPlayer.winRate}%)`,
      `🔥 High Break: ${selectedPlayer.highBreak || 0} | แต้มรวม: ${selectedPlayer.points}`,
      ...(features.coins ? [`🪙 คอยน์สะสม: ${selectedPlayer.coins || 0} Coins`] : [])
    ].join('\n')
  }

  const handleCopyCardText = () => {
    copyTextReliable(buildCardText(), '📝 คัดลอกข้อความการ์ดนักกีฬาแล้ว! วางใน LINE ได้เลย')
  }

  const handleCopyCardImage = async () => {
    if (!playerCardRef.current || !selectedPlayer) return
    setExportingCard(true)
    try {
      const safePlayerName = String(selectedPlayer.name || selectedPlayer.id)
        .trim()
        .replace(/[\\/:*?"<>|]/g, '')
        .replace(/\s+/g, '_')
      await copyOrShareElementImage(playerCardRef.current, `${safePlayerName}_${league.slug}_card.png`, theme.colors.bg)
    } catch {
      toast.error('คัดลอกรูปไม่ได้ (กรุณากดปุ่มดาวน์โหลด PNG)')
    } finally {
      setExportingCard(false)
    }
  }

  const handleShareCardToLine = () => {
    const text = buildCardText()
    if (!text) return
    window.open(`https://line.me/R/msg/text/?${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
  }

  const buildRemainingText = () => {
    if (!selectedPlayer) return ''
    const opps = selectedPlayer.unplayedOpponents || []
    const lines = [
      `⏳ คู่แข่งที่เหลือของ ${selectedPlayer.name} (สาย ${selectedPlayer.group_name || '-'} • แต้มต่อ ${selectedPlayer.handicap || '0'})`,
      `🏆 ${league.name}${selectedSeason ? ` (${selectedSeason})` : ''}`,
      `📊 แข่งแล้ว ${selectedPlayer.played}/${selectedPlayer.totalGroupMatches} นัด (${selectedPlayer.completionPct}%) • เหลืออีก ${opps.length} คน:`
    ]
    opps.forEach((opp, idx) => {
      lines.push(`${idx + 1}. ${opp.name} (สาย ${opp.group_name || '-'} • ต่อ ${opp.handicap || '0'})`)
    })
    return lines.join('\n')
  }

  const handleCopyRemainingText = () => {
    copyTextReliable(buildRemainingText(), '📝 คัดลอกรายชื่อคู่แข่งที่เหลือแล้ว! วางในกลุ่ม LINE ได้เลย')
  }

  const handleShareRemainingLineText = () => {
    const text = buildRemainingText()
    if (!text) return
    window.open(`https://line.me/R/msg/text/?${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
  }

  const handleCopyRemainingImage = async () => {
    if (!remainingPosterRef.current || !selectedPlayer) return
    setExportingRemaining(true)
    try {
      const safeName = String(selectedPlayer.name || selectedPlayer.id)
        .trim()
        .replace(/[\\/:*?"<>|]/g, '')
        .replace(/\s+/g, '_')
      await copyOrShareElementImage(remainingPosterRef.current, `${safeName}_คู่แข่งที่เหลือ.png`, theme.colors.bg)
    } catch {
      toast.error('คัดลอกรูปไม่ได้ (กรุณากดปุ่มดาวน์โหลด PNG)')
    } finally {
      setExportingRemaining(false)
    }
  }

  const handleDownloadRemainingPng = async () => {
    if (!remainingPosterRef.current || !selectedPlayer) return
    setExportingRemaining(true)
    try {
      const canvas = await html2canvas(remainingPosterRef.current, {
        scale: 2,
        backgroundColor: theme.colors.bg,
        useCORS: true
      })
      const safeName = String(selectedPlayer.name || selectedPlayer.id)
        .trim()
        .replace(/[\\/:*?"<>|]/g, '')
        .replace(/\s+/g, '_')
      const a = document.createElement('a')
      a.download = `${safeName}_คู่แข่งที่เหลือ.png`
      a.href = canvas.toDataURL('image/png')
      a.click()
      toast.success(`⬇️ ดาวน์โหลดรูป "${safeName}_คู่แข่งที่เหลือ.png" เรียบร้อย!`)
    } catch {
      toast.error('สร้างรูปไม่สำเร็จ')
    } finally {
      setExportingRemaining(false)
    }
  }

  return (
    <div className="d-flex flex-column gap-3">
      {/* 1. Selected Player Profile & Match History Detail (just like Chester League!) */}
      {selectedPlayer && (
        <div className="slp-card p-3 p-md-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
            <div className="d-flex align-items-center gap-2">
              <Link to={`/${league.slug}`} className="btn btn-sm slp-btn-outline py-1 px-2 d-inline-flex align-items-center gap-1">
                <ArrowLeft size={14} /> ตาราง
              </Link>
              <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                <User size={18} className="slp-primary-text" /> ประวัตินักกีฬา
              </h5>
            </div>
            <div style={{ minWidth: 190 }}>
              <Form.Select
                size="sm"
                className="slp-select"
                value={selectedPlayer.id}
                onChange={(e) => handleSelectProfile(e.target.value)}
              >
                {standings.map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.rank} {p.name} (สาย {p.group_name})
                  </option>
                ))}
              </Form.Select>
            </div>
          </div>

          {/* Player Header & KPI Grid */}
          <div className="slp-card-alt p-3 mb-3">
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
              <div className="d-flex align-items-center gap-3">
                <PlayerAvatar avatarUrl={selectedPlayer.avatarUrl} name={selectedPlayer.name} size={52} showPhoto={features.playerAvatar} />
                <div>
                  <div className="fw-bold fs-4 d-flex align-items-center gap-2 flex-wrap">
                    <span>{selectedPlayer.name}</span>
                    <Badge bg="secondary">{selectedPlayer.group_name === 'รอจับสาย' ? 'รอจับสาย' : `สาย ${selectedPlayer.group_name}`}</Badge>
                    <Badge bg="warning" text="dark">🎯 แต้มต่อ: {selectedPlayer.handicap || '0'}</Badge>
                  </div>
                  {selectedPlayer.title && (
                    <div className="small slp-accent-text fw-semibold mt-1">{selectedPlayer.title}</div>
                  )}
                </div>
              </div>
              <div className="text-end d-flex align-items-center gap-2 flex-wrap justify-content-end">
                {features.playerCard ? (
                  <Button
                    size="sm"
                    className="slp-btn-primary d-inline-flex align-items-center gap-1"
                    onClick={() => setShowPlayerCard(true)}
                  >
                    <Share2 size={14} /> การ์ดนักกีฬา
                  </Button>
                ) : (
                  <Badge bg="secondary" className="py-2 px-2 d-inline-flex align-items-center gap-1" title="เปิดใช้งานในแพ็กเกจ Pro ขึ้นไป">
                    <Lock size={12} /> การ์ดนักกีฬา (Pro+)
                  </Badge>
                )}
                <Badge bg="info" text="dark" className="fs-6 px-3 py-2 d-inline-flex align-items-center gap-1">
                  <Trophy size={15} /> อันดับ #{selectedPlayer.rank}
                </Badge>
              </div>
            </div>

            <Row className="g-2 text-center">
              <Col xs={4} sm={2}>
                <div className="slp-card p-2">
                  <div className="fw-bold fs-5 slp-primary-text">{selectedPlayer.points}</div>
                  <div style={{ fontSize: '0.72rem' }} className="slp-muted">แต้มรวม</div>
                </div>
              </Col>
              <Col xs={4} sm={2}>
                <div className="slp-card p-2">
                  <div className="fw-bold fs-5">{selectedPlayer.won}-{selectedPlayer.lost}</div>
                  <div style={{ fontSize: '0.72rem' }} className="slp-muted">ชนะ-แพ้</div>
                </div>
              </Col>
              <Col xs={4} sm={2}>
                <div className="slp-card p-2">
                  <div className="fw-bold fs-5 text-success">{selectedPlayer.winRate}%</div>
                  <div style={{ fontSize: '0.72rem' }} className="slp-muted">Win Rate</div>
                </div>
              </Col>
              <Col xs={4} sm={2}>
                <div className="slp-card p-2">
                  <div className="fw-bold fs-5">{selectedPlayer.framesWon}-{selectedPlayer.framesLost}</div>
                  <div style={{ fontSize: '0.72rem' }} className="slp-muted">เฟรมได้-เสีย</div>
                </div>
              </Col>
              <Col xs={4} sm={2}>
                <div className="slp-card p-2">
                  <div className="fw-bold fs-5 slp-accent-text">{selectedPlayer.highBreak || 0}</div>
                  <div style={{ fontSize: '0.72rem' }} className="slp-muted">High Break</div>
                </div>
              </Col>
              {features.coins && (
                <Col xs={4} sm={2}>
                  <div
                    className="slp-card p-2"
                    style={{ cursor: 'pointer', borderColor: 'var(--slp-accent)' }}
                    title="คลิกดูประวัติเข้า-ออกของคอยน์"
                    onClick={() => setShowCoinHistory(true)}
                  >
                    <div className="fw-bold fs-5 slp-accent-text">🪙 {selectedPlayer.coins || 0}</div>
                    <div style={{ fontSize: '0.7rem' }} className="slp-primary-text d-inline-flex align-items-center gap-1">
                      <History size={10} /> ประวัติคอยน์
                    </div>
                  </div>
                </Col>
              )}
            </Row>
            {/* Match Completion Progress Bar (% แข่งไปแล้ว) */}
            <div className="slp-card p-2 px-3 mt-3">
              <div className="d-flex justify-content-between align-items-center small mb-1 flex-wrap gap-1">
                <span>
                  📊 ความคืบหน้าทั้งลีค: แข่งแล้ว <strong>{selectedPlayer.played}</strong> นัด • ยังไม่แข่ง{' '}
                  <strong className="slp-accent-text">{selectedPlayer.remainingMatches}</strong> นัด
                </span>
                <Badge bg={selectedPlayer.completionPct >= 90 ? 'success' : 'info'} text={selectedPlayer.completionPct >= 90 ? 'light' : 'dark'}>
                  แข่งไปแล้ว {selectedPlayer.completionPct}%
                </Badge>
              </div>
              <ProgressBar
                now={selectedPlayer.completionPct}
                variant={selectedPlayer.completionPct >= 90 ? 'success' : 'info'}
                style={{ height: 8 }}
              />
            </div>

            {/* Real-Time Next-Season Handicap Evaluation Card (Pro+ / Add-on) */}
            {features.handicapAnalyzer ? (() => {
              const hcEval = evaluatePlayerHandicap(selectedPlayer, leagueData?.handicapConfig)
              return (
                <div className="slp-card p-3 mt-3" style={{ borderColor: 'rgba(56, 189, 248, 0.45)' }}>
                  <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                    <div className="fw-bold small text-info">🔮 ประเมินแต้มต่อลีคหน้า (Real-Time)</div>
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      <Badge bg={hcEval.meetsThreshold ? 'success' : 'secondary'} style={{ fontSize: '0.7rem' }}>
                        {hcEval.meetsThreshold
                          ? `✅ ผ่านเกณฑ์ ${hcEval.minPct}% (พร้อมปรับจริง)`
                          : `⏳ คาดการณ์สด (แข่ง ${hcEval.completionPct}% / เกณฑ์ ${hcEval.minPct}%)`}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline-info"
                        className="py-0 px-2"
                        style={{ fontSize: '0.72rem' }}
                        onClick={() => setShowHandicapRules(true)}
                      >
                        📖 กติกาปรับแต้มต่อ
                      </Button>
                    </div>
                  </div>
                  <Row className="g-2 text-center">
                    <Col xs={6} sm={3}>
                      <div className="slp-card-alt p-2">
                        <div className="slp-muted" style={{ fontSize: '0.7rem' }}>คะแนนเฉลี่ย</div>
                        <div className="fw-bold fs-5">{hcEval.avg.toFixed(2)}</div>
                      </div>
                    </Col>
                    <Col xs={6} sm={3}>
                      <div className="slp-card-alt p-2">
                        <div className="slp-muted" style={{ fontSize: '0.7rem' }}>แต้มต่อเดิม</div>
                        <div className="fw-bold fs-5">{hcEval.oldHc}</div>
                      </div>
                    </Col>
                    <Col xs={6} sm={3}>
                      <div className="slp-card-alt p-2">
                        <div className="slp-muted" style={{ fontSize: '0.7rem' }}>คาดการณ์การปรับ</div>
                        <div
                          className="fw-bold small mt-1"
                          style={{
                            color: hcEval.projectedAdj > 0 ? '#10b981' : hcEval.projectedAdj < 0 ? '#ef4444' : 'var(--slp-text-muted)'
                          }}
                        >
                          {hcEval.projectedLabel}
                        </div>
                      </div>
                    </Col>
                    <Col xs={6} sm={3}>
                      <div className="slp-card-alt p-2">
                        <div className="slp-muted" style={{ fontSize: '0.7rem' }}>แต้มต่อใหม่คาดการณ์</div>
                        <div className="fw-bold fs-5 slp-accent-text">{hcEval.projectedNewHc}</div>
                      </div>
                    </Col>
                  </Row>
                </div>
              )
            })() : (
              <div className="slp-card p-2 px-3 mt-3 d-flex justify-content-between align-items-center small slp-muted">
                <span>🔮 ประเมินแต้มต่อลีคหน้าอัตโนมัติ (Real-Time)</span>
                <Badge bg="secondary"><Lock size={11} className="me-1" /> แพ็กเกจ Pro ขึ้นไป</Badge>
              </div>
            )}
          </div>

          {/* Remaining Unplayed Opponents List */}
          <div className="mb-3">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
              <div className="fw-bold small">
                ⏳ รายชื่อคู่แข่งที่เหลือทั้งลีค (ยังไม่เคยแข่ง — {selectedPlayer.remainingMatches} คน จาก {selectedPlayer.totalGroupMatches} คน)
              </div>
              {selectedPlayer.unplayedOpponents.length > 0 && (
                <Button
                  size="sm"
                  variant="outline-success"
                  className="py-1 px-2 d-inline-flex align-items-center gap-1"
                  style={{ fontSize: '0.76rem' }}
                  onClick={() => setShowRemainingShare(true)}
                >
                  <Share2 size={13} /> แชร์ลง LINE (รูป / ข้อความ)
                </Button>
              )}
            </div>
            {selectedPlayer.unplayedOpponents.length === 0 ? (
              <div className="small text-success fw-semibold">
                ✅ แข่งครบทุกคนในลีคแล้ว!
              </div>
            ) : (
              <div className="d-flex flex-wrap gap-2">
                {selectedPlayer.unplayedOpponents.map((opp) => (
                  <button
                    key={opp.id}
                    type="button"
                    onClick={() => {
                      setP1Id(selectedPlayer.id)
                      setP2Id(opp.id)
                    }}
                    className="slp-tab-pill py-1 px-2"
                    style={{ fontSize: '0.78rem' }}
                    title="คลิกเพื่อเทียบ H2H กับคนนี้"
                  >
                    <span>{opp.name}</span>
                    {opp.group_name && (
                      <Badge bg="secondary" style={{ fontSize: '0.66rem' }}>สาย {opp.group_name}</Badge>
                    )}
                    <Badge bg="warning" text="dark" style={{ fontSize: '0.68rem' }}>🎯 {opp.handicap}</Badge>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 2. Head-to-Head Comparison (Right below Remaining Opponents for 1-click H2H compare!) */}
          <div className="slp-card-alt p-3 mb-3">
            <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <Swords size={17} className="slp-primary-text" /> เปรียบเทียบสถิติ Head-to-Head (H2H)
            </h6>
            <Row className="g-2 mb-3">
              <Col xs={6}>
                <Form.Select className="slp-select" value={activeP1?.id || ''} onChange={(e) => setP1Id(e.target.value)}>
                  {standings.map((p) => (
                    <option key={p.id} value={p.id}>#{p.rank} {p.name}</option>
                  ))}
                </Form.Select>
              </Col>
              <Col xs={6}>
                <Form.Select className="slp-select" value={activeP2?.id || ''} onChange={(e) => setP2Id(e.target.value)}>
                  {standings.map((p) => (
                    <option key={p.id} value={p.id}>#{p.rank} {p.name}</option>
                  ))}
                </Form.Select>
              </Col>
            </Row>

            {activeP1 && activeP2 && activeP1.id !== activeP2.id && (
              <>
                <Row className="g-2 text-center mb-3">
                  <Col xs={4}>
                    <div className="slp-card p-2 p-sm-3">
                      <div className="fw-bold text-truncate">{activeP1.name}</div>
                      <div className="fs-3 fw-bold slp-primary-text">{h2hSummary.p1Wins}</div>
                      <div className="small slp-muted">Win Rate {activeP1.winRate}% • HB {activeP1.highBreak || 0}</div>
                    </div>
                  </Col>
                  <Col xs={4} className="d-flex flex-column justify-content-center align-items-center">
                    <div className="fw-bold slp-accent-text">VS</div>
                    <div className="small slp-muted">เจอกัน {h2hMatches.length} ครั้ง</div>
                  </Col>
                  <Col xs={4}>
                    <div className="slp-card p-2 p-sm-3">
                      <div className="fw-bold text-truncate">{activeP2.name}</div>
                      <div className="fs-3 fw-bold slp-accent-text">{h2hSummary.p2Wins}</div>
                      <div className="small slp-muted">Win Rate {activeP2.winRate}% • HB {activeP2.highBreak || 0}</div>
                    </div>
                  </Col>
                </Row>

                {/* AI Win Prediction (Advance) */}
                <div className="slp-card p-3">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <div className="fw-bold small d-flex align-items-center gap-1">
                      <Sparkles size={15} className="slp-primary-text" /> AI วิเคราะห์โอกาสชนะก่อนแข่ง (%)
                    </div>
                    {!features.aiPredict ? (
                      <Badge bg="secondary" className="d-inline-flex align-items-center gap-1">
                        <Lock size={11} /> แพ็กเกจ Advance
                      </Badge>
                    ) : (
                      <Badge bg="warning" text="dark">AI Advance</Badge>
                    )}
                  </div>
                  {features.aiPredict ? (
                    <>
                      <div className="d-flex justify-content-between small fw-bold mb-1">
                        <span className="slp-primary-text">{activeP1.name} ({aiProb.p1}%)</span>
                        <span className="slp-accent-text">{activeP2.name} ({aiProb.p2}%)</span>
                      </div>
                      <ProgressBar style={{ height: 10 }}>
                        <ProgressBar variant="info" now={aiProb.p1} key={1} />
                        <ProgressBar variant="warning" now={aiProb.p2} key={2} />
                      </ProgressBar>
                    </>
                  ) : (
                    <div className="small slp-muted">
                      อัปเกรดเป็นแพ็กเกจ Advance (หรือกดสลับในแถบ Demo สด) เพื่อเปิดดูเปอร์เซ็นต์โอกาสชนะที่วิเคราะห์ด้วย AI
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Match History of Selected Player */}
          <div>
            <div className="fw-bold small mb-2">
              📜 ประวัติการแข่งขันของ {selectedPlayer.name} ({selectedMatches.length} แมตช์)
            </div>
            {selectedMatches.length === 0 ? (
              <div className="small slp-muted">ยังไม่มีประวัติการแข่งขัน</div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {selectedMatches.map((m) => {
                  const isP1 = m.player1_id === selectedPlayer.id
                  const myScore = isP1 ? Number(m.score1) : Number(m.score2)
                  const oppScore = isP1 ? Number(m.score2) : Number(m.score1)
                  const oppId = isP1 ? m.player2_id : m.player1_id
                  const opp = playerMap[oppId]
                  const won = myScore > oppScore
                  return (
                    <div key={m.id} className="slp-card-alt px-3 py-2 d-flex justify-content-between align-items-center gap-2 small">
                      <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
                        <Badge bg={won ? 'success' : 'danger'}>{won ? 'W' : 'L'}</Badge>
                        <span className="slp-muted d-none d-sm-inline">{m.date}</span>
                        <span className="text-truncate">
                          vs{' '}
                          <button
                            type="button"
                            className="btn btn-link p-0 fw-bold text-decoration-none"
                            style={{ color: 'var(--slp-text)', fontSize: 'inherit' }}
                            onClick={() => opp && handleSelectProfile(opp.id)}
                          >
                            {opp?.name || oppId}
                          </button>
                          {m.handicap && (
                            <Badge bg="warning" text="dark" className="ms-2" style={{ fontSize: '0.68rem' }}>
                              🎯 {m.handicap}
                            </Badge>
                          )}
                        </span>
                      </div>
                      <div className="fw-bold flex-shrink-0">
                        <span className={won ? 'text-success' : 'text-danger'}>
                          {myScore} - {oppScore}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. Unified All Players Directory (Table/Card Switcher + Group Filter + Handicap Badges) */}
      <div className="slp-card p-3 p-md-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
          <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
            <BarChart3 size={18} className="slp-primary-text" /> รายชื่อนักกีฬาทั้งหมด ({standings.length} คน)
          </h5>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <div className="position-relative" style={{ minWidth: 180 }}>
              <Search size={14} className="slp-muted position-absolute" style={{ left: 10, top: '50%', transform: 'translateY(-50%)' }} />
              <Form.Control
                size="sm"
                className="slp-input ps-4"
                placeholder="ค้นหาชื่อ, สาย, แต้มต่อ..."
                value={playerSearch}
                onChange={(e) => setPlayerSearch(e.target.value)}
              />
            </div>
            <div className="d-flex gap-1">
              <Button
                size="sm"
                className={dirView === 'table' ? 'slp-btn-primary py-1 px-2 d-inline-flex align-items-center gap-1' : 'slp-btn-outline py-1 px-2 d-inline-flex align-items-center gap-1'}
                onClick={() => setDirView('table')}
              >
                <List size={14} /> ตาราง
              </Button>
              <Button
                size="sm"
                className={dirView === 'card' ? 'slp-btn-primary py-1 px-2 d-inline-flex align-items-center gap-1' : 'slp-btn-outline py-1 px-2 d-inline-flex align-items-center gap-1'}
                onClick={() => setDirView('card')}
              >
                <LayoutGrid size={14} /> การ์ด
              </Button>
            </div>
          </div>
        </div>

        {/* Group Filter Pills */}
        {(() => {
          const grpList = ['ALL', ...Array.from(new Set(standings.map((p) => p.group_name || 'รอจับสาย'))).sort()]
          const filtered = standings.filter((p) => {
            const grp = p.group_name || 'รอจับสาย'
            if (groupFilter !== 'ALL' && grp !== groupFilter) return false
            const q = playerSearch.trim().toLowerCase()
            if (!q) return true
            return (
              (p.name || '').toLowerCase().includes(q) ||
              grp.toLowerCase().includes(q) ||
              String(p.handicap || '').toLowerCase().includes(q)
            )
          })
          return (
            <>
              {grpList.length > 1 && (
                <div className="slp-scroll-tabs mb-3">
                  {grpList.map((g) => (
                    <button
                      key={g}
                      type="button"
                      className={`slp-tab-pill ${groupFilter === g ? 'active' : ''}`}
                      onClick={() => setGroupFilter(g)}
                    >
                      {g === 'ALL' ? 'ทุกสาย' : g === 'รอจับสาย' ? '⏳ รอจับสาย' : `สาย ${g}`}
                    </button>
                  ))}
                </div>
              )}

              {dirView === 'table' ? (
                <div className="table-responsive">
                  <table className="slp-table">
                    <thead>
                      <tr>
                        <th style={{ width: 38 }}>#</th>
                        <th>นักกีฬา</th>
                        <th className="text-center">สาย</th>
                        <th className="text-center">🎯 แต้มต่อ</th>
                        <th className="text-center">แข่ง/เหลือ</th>
                        <th className="text-center">% แข่ง</th>
                        <th className="text-center">HB</th>
                        {features.coins && <th className="text-end">คอยน์</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((p) => {
                        const grp = p.group_name || 'รอจับสาย'
                        const isCur = selectedPlayer?.id === p.id
                        return (
                          <tr
                            key={p.id}
                            onClick={() => {
                              handleSelectProfile(p.id)
                              window.scrollTo({ top: 0, behavior: 'smooth' })
                            }}
                            style={{
                              cursor: 'pointer',
                              background: isCur ? 'var(--slp-surface-alt)' : undefined
                            }}
                          >
                            <td className="fw-bold slp-primary-text">{p.rank}</td>
                            <td>
                              <div className="fw-bold">{p.name}</div>
                              {p.title && <div className="slp-accent-text" style={{ fontSize: '0.7rem' }}>{p.title}</div>}
                            </td>
                            <td className="text-center">
                              <Badge bg={grp === 'รอจับสาย' ? 'warning' : 'secondary'} text={grp === 'รอจับสาย' ? 'dark' : 'light'}>
                                {grp === 'รอจับสาย' ? 'รอจับ' : grp}
                              </Badge>
                            </td>
                            <td className="text-center">
                              <Badge bg="warning" text="dark">{p.handicap || '0'}</Badge>
                            </td>
                            <td className="text-center small text-nowrap">
                              <strong>{p.played}</strong> / <span className="slp-accent-text">{p.remainingMatches}</span>
                            </td>
                            <td className="text-center">
                              <Badge bg={p.completionPct >= 90 ? 'success' : 'dark'} style={{ fontSize: '0.7rem' }}>
                                {p.completionPct}%
                              </Badge>
                            </td>
                            <td className="text-center fw-semibold slp-primary-text">{p.highBreak || 0}</td>
                            {features.coins && (
                              <td className="text-end fw-bold slp-accent-text">🪙 {p.coins || 0}</td>
                            )}
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <Row className="g-2 g-md-3">
                  {filtered.map((p) => (
                    <Col key={p.id} xs={12} sm={6} md={4}>
                      <div
                        onClick={() => {
                          handleSelectProfile(p.id)
                          window.scrollTo({ top: 0, behavior: 'smooth' })
                        }}
                        className="slp-card-alt p-3 h-100"
                        style={{
                          cursor: 'pointer',
                          border: selectedPlayer?.id === p.id ? '2px solid var(--slp-primary)' : '1px solid var(--slp-border)'
                        }}
                      >
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <span className="fw-bold">#{p.rank} {p.name}</span>
                          <div className="d-flex gap-1">
                            <Badge bg="warning" text="dark">🎯 {p.handicap || '0'}</Badge>
                            <Badge bg="secondary">{p.group_name === 'รอจับสาย' ? 'รอจับ' : `สาย ${p.group_name}`}</Badge>
                          </div>
                        </div>
                        {p.title && <div className="small slp-accent-text mb-2">{p.title}</div>}
                        <div className="d-flex justify-content-between small slp-muted">
                          <span>แข่ง {p.played} • เหลือ {p.remainingMatches} ({p.completionPct}%)</span>
                          <span>ชนะ {p.won}</span>
                        </div>
                        <div className="d-flex justify-content-between small mt-1">
                          <span>High Break: <strong className="slp-primary-text">{p.highBreak || 0}</strong></span>
                          {features.coins && <span className="slp-accent-text fw-bold">🪙 {p.coins || 0}</span>}
                        </div>
                      </div>
                    </Col>
                  ))}
                </Row>
              )}
            </>
          )
        })()}
      </div>

      {/* Coin History Modal for Selected Player */}
      {features.coins && (
        <CoinHistoryModal
          show={showCoinHistory}
          onHide={() => setShowCoinHistory(false)}
          initialPlayerId={selectedPlayer?.id || 'ALL'}
        />
      )}

      {/* Handicap Rules Info Modal */}
      <HandicapRulesModal
        show={showHandicapRules}
        onHide={() => setShowHandicapRules(false)}
        config={leagueData?.handicapConfig}
      />

      {/* Share Remaining Opponents Modal (Text / Image / LINE) */}
      {selectedPlayer && (
        <Modal show={showRemainingShare} onHide={() => setShowRemainingShare(false)} centered scrollable>
          <Modal.Header closeButton style={{ background: 'var(--slp-surface)', color: 'var(--slp-text)', borderColor: 'var(--slp-border)' }}>
            <Modal.Title className="fs-6 fw-bold">📤 แชร์รายชื่อคู่แข่งที่เหลือ (เลือกแบบรูปหรือข้อความ)</Modal.Title>
          </Modal.Header>
          <Modal.Body style={{ background: 'var(--slp-bg)', color: 'var(--slp-text)', maxHeight: '72vh', overflowY: 'auto' }}>
            <div
              ref={remainingPosterRef}
              className="p-3"
              style={{
                background: theme.colors.bg,
                color: theme.colors.text,
                border: `2px solid ${theme.colors.primary}`,
                borderRadius: 14
              }}
            >
              <div className="d-flex align-items-center justify-content-between gap-2 pb-2 mb-2" style={{ borderBottom: `1px solid ${theme.colors.border}` }}>
                <div className="d-flex align-items-center gap-2">
                  <ClubLogo logoUrl={league.branding?.logoUrl} clubName={league.name} variant="poster" />
                  <div>
                    <div className="fw-bold" style={{ color: theme.colors.primary, fontSize: '0.95rem' }}>{league.name}</div>
                    <div style={{ fontSize: '0.72rem', color: theme.colors.textMuted }}>
                      {selectedSeason || league.subtitle} • รายชื่อคู่แข่งที่เหลือ
                    </div>
                  </div>
                </div>
                <span className="badge bg-info text-dark">เหลือ {selectedPlayer.remainingMatches} คน</span>
              </div>

              <div className="p-2 mb-2 rounded d-flex justify-content-between align-items-center flex-wrap gap-2" style={{ background: theme.colors.surfaceAlt }}>
                <div>
                  <div className="fw-bold">{selectedPlayer.name}</div>
                  <div style={{ fontSize: '0.74rem', color: theme.colors.textMuted }}>
                    สาย {selectedPlayer.group_name || '-'} • 🎯 แต้มต่อ {selectedPlayer.handicap || '0'}
                  </div>
                </div>
                <div className="text-end">
                  <div className="fw-bold" style={{ color: theme.colors.primary, fontSize: '0.9rem' }}>
                    แข่งแล้ว {selectedPlayer.played}/{selectedPlayer.totalGroupMatches} ({selectedPlayer.completionPct}%)
                  </div>
                  <div style={{ fontSize: '0.7rem', color: theme.colors.textMuted }}>
                    เหลืออีก {selectedPlayer.remainingMatches} นัด
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: selectedPlayer.unplayedOpponents.length > 8 ? '1fr 1fr' : '1fr', gap: 6 }}>
                {selectedPlayer.unplayedOpponents.map((opp, idx) => (
                  <div
                    key={opp.id}
                    className="px-2 py-1 rounded d-flex justify-content-between align-items-center gap-1"
                    style={{ background: theme.colors.surface, border: `1px solid ${theme.colors.border}`, fontSize: '0.76rem' }}
                  >
                    <span className="text-truncate">
                      <strong style={{ color: theme.colors.primary }}>{idx + 1}.</strong> {opp.name}
                    </span>
                    <span className="text-nowrap" style={{ fontSize: '0.68rem', color: theme.colors.textMuted }}>
                      ({opp.group_name || '-'} • {opp.handicap || '0'})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer style={{ background: 'var(--slp-surface)', borderColor: 'var(--slp-border)' }} className="d-flex flex-wrap gap-1">
            <Button variant="secondary" size="sm" onClick={() => setShowRemainingShare(false)}>ปิด</Button>
            <Button size="sm" className="slp-btn-outline d-inline-flex align-items-center gap-1" onClick={handleCopyRemainingText}>
              <FileText size={14} /> คัดลอกข้อความ
            </Button>
            <Button size="sm" variant="success" className="d-inline-flex align-items-center gap-1 fw-bold" onClick={handleShareRemainingLineText}>
              <Share2 size={14} /> ส่งข้อความไป LINE
            </Button>
            <Button size="sm" className="slp-btn-outline d-inline-flex align-items-center gap-1" disabled={exportingRemaining} onClick={handleCopyRemainingImage}>
              <Copy size={14} /> คัดลอก / แชร์รูป
            </Button>
            <Button size="sm" className="slp-btn-primary d-inline-flex align-items-center gap-1" disabled={exportingRemaining} onClick={handleDownloadRemainingPng}>
              <Download size={14} /> {exportingRemaining ? '...' : 'PNG'}
            </Button>
          </Modal.Footer>
        </Modal>
      )}

      {/* Shareable Player Card PNG Modal (Pro+ Feature) */}
      {features.playerCard && selectedPlayer && (
        <Modal show={showPlayerCard} onHide={() => setShowPlayerCard(false)} centered>
          <Modal.Header closeButton style={{ background: 'var(--slp-surface)', color: 'var(--slp-text)', borderColor: 'var(--slp-border)' }}>
            <Modal.Title className="fs-6 fw-bold">🃏 การ์ดโปรไฟล์นักกีฬา (Player Card PNG)</Modal.Title>
          </Modal.Header>
          <Modal.Body style={{ background: 'var(--slp-bg)' }} className="d-flex justify-content-center">
            <div
              ref={playerCardRef}
              className="p-4 w-100"
              style={{
                maxWidth: 360,
                background: `linear-gradient(155deg, ${theme.colors.surface} 0%, ${theme.colors.bg} 100%)`,
                color: theme.colors.text,
                border: `2.5px solid ${theme.colors.primary}`,
                borderRadius: '20px'
              }}
            >
              <div className="d-flex justify-content-between align-items-center mb-3 pb-2" style={{ borderBottom: `1px solid ${theme.colors.border}` }}>
                <div className="d-flex align-items-center gap-2">
                  <ClubLogo logoUrl={league.branding?.logoUrl} clubName={league.name} variant="navbar" />
                  <div>
                    <div className="fw-bold small" style={{ color: theme.colors.primary }}>{league.name}</div>
                    <div style={{ fontSize: '0.68rem', color: theme.colors.textMuted }}>OFFICIAL PLAYER CARD</div>
                  </div>
                </div>
                <div className="fw-bold fs-4" style={{ color: theme.colors.accent }}>#{selectedPlayer.rank}</div>
              </div>

              <div className="text-center my-3">
                {features.playerAvatar && (
                  <div className="d-flex justify-content-center mb-2">
                    <PlayerAvatar avatarUrl={selectedPlayer.avatarUrl} name={selectedPlayer.name} size={74} showPhoto={true} />
                  </div>
                )}
                <div className="fw-bold fs-3">{selectedPlayer.name}</div>
                <div className="d-flex justify-content-center gap-2 mt-1 flex-wrap">
                  <span className="badge bg-secondary">สาย {selectedPlayer.group_name}</span>
                  {selectedPlayer.title && (
                    <span className="badge bg-warning text-dark">{selectedPlayer.title}</span>
                  )}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }} className="text-center mt-3">
                <div className="p-2" style={{ background: theme.colors.surfaceAlt, borderRadius: 10 }}>
                  <div className="fw-bold fs-5" style={{ color: theme.colors.primary }}>{selectedPlayer.points}</div>
                  <div style={{ fontSize: '0.68rem', color: theme.colors.textMuted }}>POINTS</div>
                </div>
                <div className="p-2" style={{ background: theme.colors.surfaceAlt, borderRadius: 10 }}>
                  <div className="fw-bold fs-5 text-success">{selectedPlayer.winRate}%</div>
                  <div style={{ fontSize: '0.68rem', color: theme.colors.textMuted }}>WIN RATE</div>
                </div>
                <div className="p-2" style={{ background: theme.colors.surfaceAlt, borderRadius: 10 }}>
                  <div className="fw-bold fs-5" style={{ color: theme.colors.accent }}>{selectedPlayer.highBreak || 0}</div>
                  <div style={{ fontSize: '0.68rem', color: theme.colors.textMuted }}>HIGH BREAK</div>
                </div>
              </div>

              <div className="d-flex justify-content-between small mt-3 pt-2" style={{ borderTop: `1px solid ${theme.colors.border}`, color: theme.colors.textMuted }}>
                <span>สถิติ: ชนะ {selectedPlayer.won} / แพ้ {selectedPlayer.lost}</span>
                {features.coins && <span style={{ color: theme.colors.accent, fontWeight: 700 }}>🪙 {selectedPlayer.coins || 0}</span>}
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer style={{ background: 'var(--slp-surface)', borderColor: 'var(--slp-border)' }} className="d-flex flex-wrap gap-1">
            <Button variant="secondary" size="sm" onClick={() => setShowPlayerCard(false)}>ปิด</Button>
            <Button size="sm" className="slp-btn-outline d-inline-flex align-items-center gap-1" onClick={handleCopyCardText}>
              <FileText size={14} /> คัดลอกข้อความ
            </Button>
            <Button size="sm" className="slp-btn-outline d-inline-flex align-items-center gap-1" disabled={exportingCard} onClick={handleCopyCardImage}>
              <Copy size={14} /> คัดลอกรูป
            </Button>
            <Button size="sm" variant="success" className="d-inline-flex align-items-center gap-1 fw-bold" onClick={handleShareCardToLine}>
              <Share2 size={14} /> LINE
            </Button>
            <Button size="sm" className="slp-btn-primary d-inline-flex align-items-center gap-1" disabled={exportingCard} onClick={handleDownloadPlayerCard}>
              <Download size={14} /> {exportingCard ? '...' : 'PNG'}
            </Button>
          </Modal.Footer>
        </Modal>
      )}
    </div>
  )
}
