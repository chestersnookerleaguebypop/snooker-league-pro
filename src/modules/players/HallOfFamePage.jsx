import { useMemo } from 'react'
import { Row, Col, Badge } from 'react-bootstrap'
import { Award, Crown, Flame, Coins } from 'lucide-react'
import { useLeague } from '../../core/leagueContext'
import { computeStandings } from '../../core/rule15'

export default function HallOfFamePage() {
  const { league, leagueData, features, seasons, seasonPlayers, seasonMatches, selectedSeason, activeSeasonObj } = useLeague()
  const players = seasonPlayers || []
  const matches = seasonMatches || []
  const scoringOpts = { scoringMode: activeSeasonObj?.scoringMode || 'win3', maxFrames: activeSeasonObj?.maxFrames || 3 }

  const standings = useMemo(
    () => computeStandings(players, matches, 'ALL', scoringOpts),
    [players, matches, activeSeasonObj?.scoringMode, activeSeasonObj?.maxFrames]
  )

  if (!league) return null

  if (standings.length === 0) {
    return (
      <div className="slp-card p-4 text-center slp-muted small">
        ยังไม่มีสถิติหอเกียรติยศในลีคนี้
      </div>
    )
  }

  const hasMatches = matches.length > 0
  const leader = hasMatches ? standings[0] : null
  const kingOfBreak = [...standings].filter((p) => (p.highBreak || 0) > 0).sort((a, b) => (b.highBreak || 0) - (a.highBreak || 0))[0] || null
  const cleanSweepKing = [...standings].filter((p) => (p.cleanSweeps || 0) > 0).sort((a, b) => (b.cleanSweeps || 0) - (a.cleanSweeps || 0))[0] || null
  const coinKing = [...standings].sort((a, b) => (b.coins || 0) - (a.coins || 0))[0]

  const awards = [
    {
      icon: <Crown size={26} className="slp-accent-text" />,
      title: '👑 จ่าฝูงคะแนนรวม (League Leader)',
      winner: leader ? leader.name : 'ยังไม่มีผลแข่ง',
      stat: leader ? `${leader.points || 0} แต้ม • ชนะ ${leader.won || 0} แมตช์` : 'รอผลการแข่งขันนัดแรก'
    },
    {
      icon: <Flame size={26} className="slp-primary-text" />,
      title: '🔥 เจ้าแห่งเบรกสูงสุด (King of Break)',
      winner: kingOfBreak ? kingOfBreak.name : 'ยังไม่มีสถิติ',
      stat: kingOfBreak ? `High Break ${kingOfBreak.highBreak || 0} แต้ม` : 'รอการบันทึก High Break'
    },
    {
      icon: <Award size={26} className="text-info" />,
      title: '🧹 จอมกวาดเฟรม (Clean Sweep)',
      winner: cleanSweepKing ? cleanSweepKing.name : 'ยังไม่มีสถิติ',
      stat: cleanSweepKing ? `ชนะขาดไม่เสียเฟรม ${cleanSweepKing.cleanSweeps || 0} ครั้ง` : 'รอการชนะขาด 3-0'
    },
    ...(features.coins
      ? [
          {
            icon: <Coins size={26} className="slp-accent-text" />,
            title: '🪙 มหาเศรษฐีคอยน์ (Top Coins)',
            winner: coinKing?.name,
            stat: `${coinKing?.coins || 0} Coins`
          }
        ]
      : [])
  ]

  return (
    <div className="d-flex flex-column gap-3">
      <div className="slp-card p-3 p-md-4 text-center">
        <Award size={32} className="slp-accent-text mb-2" />
        <h4 className="fw-bold mb-1">🏆 หอเกียรติยศ (Hall of Fame)</h4>
        <div className="small slp-muted">{league.name} • {selectedSeason || league.subtitle}</div>
      </div>

      {seasons.length > 1 && (
        <div className="slp-card p-3">
          <div className="fw-bold small mb-2">📜 ทำเนียบแชมป์แต่ละซีซั่น ({seasons.length} ซีซั่น)</div>
          <div className="d-flex flex-column gap-2">
            {seasons.map((s) => {
              const sMatches = (leagueData?.matches || []).filter((m) => m.season === s.name)
              const masterPlayers = leagueData?.players || []
              const sPlayers = Array.isArray(s.roster) && s.roster.length > 0
                ? s.roster.map((r) => masterPlayers.find((p) => p.id === r.playerId)).filter(Boolean)
                : masterPlayers
              const top =
                sMatches.length > 0
                  ? computeStandings(sPlayers, sMatches, 'ALL', { scoringMode: s.scoringMode || 'win3', maxFrames: s.maxFrames || 3 })[0]
                  : null
              return (
                <div key={s.id || s.name} className="slp-card-alt px-3 py-2 d-flex justify-content-between align-items-center flex-wrap gap-2 small">
                  <div>
                    <strong>{s.name}</strong>{' '}
                    <Badge bg={s.status === 'active' ? 'success' : 'secondary'}>
                      {s.status === 'active' ? 'กำลังแข่ง' : 'ปิดซีซั่นแล้ว'}
                    </Badge>
                  </div>
                  <div>
                    {top ? (
                      <span>👑 <strong>{top.name}</strong> ({top.points} แต้ม • {sMatches.length} แมตช์)</span>
                    ) : (
                      <span className="slp-muted">ยังไม่มีผลแข่ง</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <Row className="g-3">
        {awards.map((a, idx) => (
          <Col key={idx} xs={12} sm={6}>
            <div className="slp-card p-3 p-md-4 h-100 d-flex align-items-center gap-3">
              <div className="slp-card-alt p-3 d-flex align-items-center justify-content-center">
                {a.icon}
              </div>
              <div>
                <div className="small slp-muted fw-semibold">{a.title}</div>
                <div className="fw-bold fs-5">{a.winner || '-'}</div>
                <Badge bg="dark" className="mt-1">{a.stat}</Badge>
              </div>
            </div>
          </Col>
        ))}
      </Row>
    </div>
  )
}
