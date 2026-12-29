import { useMemo } from 'react'
import { Row, Col, Badge } from 'react-bootstrap'
import { Award, Crown, Flame, Coins } from 'lucide-react'
import { useLeague } from '../../core/leagueContext'
import { computeStandings } from '../../core/rule15'

export default function HallOfFamePage() {
  const { league, leagueData, features } = useLeague()
  const players = leagueData?.players || []
  const matches = leagueData?.matches || []

  const standings = useMemo(() => computeStandings(players, matches), [players, matches])

  if (!league) return null

  if (standings.length === 0) {
    return (
      <div className="slp-card p-4 text-center slp-muted small">
        ยังไม่มีสถิติหอเกียรติยศในลีคนี้
      </div>
    )
  }

  const leader = standings[0]
  const kingOfBreak = [...standings].sort((a, b) => (b.highBreak || 0) - (a.highBreak || 0))[0]
  const cleanSweepKing = [...standings].sort((a, b) => (b.cleanSweeps || 0) - (a.cleanSweeps || 0))[0]
  const coinKing = [...standings].sort((a, b) => (b.coins || 0) - (a.coins || 0))[0]

  const awards = [
    {
      icon: <Crown size={26} className="slp-accent-text" />,
      title: '👑 จ่าฝูงคะแนนรวม (League Leader)',
      winner: leader?.name,
      stat: `${leader?.points || 0} แต้ม • ชนะ ${leader?.won || 0} แมตช์`
    },
    {
      icon: <Flame size={26} className="slp-primary-text" />,
      title: '🔥 เจ้าแห่งเบรกสูงสุด (King of Break)',
      winner: kingOfBreak?.name,
      stat: `High Break ${kingOfBreak?.highBreak || 0} แต้ม`
    },
    {
      icon: <Award size={26} className="text-info" />,
      title: '🧹 จอมกวาดเฟรม (Clean Sweep)',
      winner: cleanSweepKing?.name,
      stat: `ชนะขาดไม่เสียเฟรม ${cleanSweepKing?.cleanSweeps || 0} ครั้ง`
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
        <div className="small slp-muted">{league.name} • {league.subtitle}</div>
      </div>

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
