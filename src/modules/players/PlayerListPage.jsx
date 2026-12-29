import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Row, Col, Badge, Form, Button } from 'react-bootstrap'
import { Users, Search, Target, Flame, Coins, List, LayoutGrid } from 'lucide-react'
import { useLeague } from '../../core/leagueContext'
import { computeStandings } from '../../core/rule15'

export default function PlayerListPage() {
  const { league, leagueData, features } = useLeague()
  const [groupFilter, setGroupFilter] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState('table') // 'table' | 'card'

  const players = leagueData?.players || []
  const matches = leagueData?.matches || []

  const standingsMap = useMemo(() => {
    const map = {}
    computeStandings(players, matches).forEach((s) => {
      map[s.id] = s
    })
    return map
  }, [players, matches])

  const groups = useMemo(() => {
    const s = new Set(players.map((p) => p.group_name || 'รอจับสาย'))
    return ['ALL', ...Array.from(s).sort()]
  }, [players])

  const filteredPlayers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return players.filter((p) => {
      const grp = p.group_name || 'รอจับสาย'
      if (groupFilter !== 'ALL' && grp !== groupFilter) return false
      if (!q) return true
      return (
        (p.name || '').toLowerCase().includes(q) ||
        (p.short_code || '').toLowerCase().includes(q) ||
        (p.handicap || '').toString().toLowerCase().includes(q) ||
        grp.toLowerCase().includes(q)
      )
    })
  }, [players, groupFilter, searchQuery])

  if (!league) return null

  return (
    <div className="d-flex flex-column gap-3">
      <div className="slp-card p-3">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
          <div>
            <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
              <Users size={18} className="slp-primary-text" /> รายชื่อนักกีฬาทั้งหมด ({players.length} คน)
            </h5>
            <div className="small slp-muted">
              ดูรายชื่อ สายการแข่ง และแต้มต่อประจำตัว (Handicap) ของนักกีฬาทุกคนใน {league.name}
            </div>
          </div>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            <div className="position-relative" style={{ minWidth: 185, maxWidth: 250 }}>
              <Search size={14} className="slp-muted position-absolute" style={{ left: 10, top: '50%', transform: 'translateY(-50%)' }} />
              <Form.Control
                size="sm"
                className="slp-input ps-4"
                placeholder="ค้นหาชื่อ, สาย, แต้มต่อ..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* View Mode Switcher: Compact Table (Chester style) vs Card Grid */}
            <div className="d-flex gap-1">
              <Button
                size="sm"
                className={viewMode === 'table' ? 'slp-btn-primary py-1 px-2 d-inline-flex align-items-center gap-1' : 'slp-btn-outline py-1 px-2 d-inline-flex align-items-center gap-1'}
                onClick={() => setViewMode('table')}
              >
                <List size={14} /> ตาราง
              </Button>
              <Button
                size="sm"
                className={viewMode === 'card' ? 'slp-btn-primary py-1 px-2 d-inline-flex align-items-center gap-1' : 'slp-btn-outline py-1 px-2 d-inline-flex align-items-center gap-1'}
                onClick={() => setViewMode('card')}
              >
                <LayoutGrid size={14} /> การ์ด
              </Button>
            </div>
          </div>
        </div>

        {groups.length > 1 && (
          <div className="slp-scroll-tabs mt-2">
            {groups.map((g) => (
              <button
                key={g}
                type="button"
                className={`slp-tab-pill ${groupFilter === g ? 'active' : ''}`}
                onClick={() => setGroupFilter(g)}
              >
                {g === 'ALL' ? `ทั้งหมด (${players.length})` : g === 'รอจับสาย' ? '⏳ รอจับสาย' : `สาย ${g}`}
              </button>
            ))}
          </div>
        )}
      </div>

      {filteredPlayers.length === 0 ? (
        <div className="slp-card p-4 text-center slp-muted small">
          ไม่พบรายชื่อนักกีฬาในเงื่อนไขที่เลือก
        </div>
      ) : viewMode === 'table' ? (
        /* COMPACT TABLE VIEW (Chester style — fast scanning for 32-64 players on mobile) */
        <div className="slp-card p-2 p-sm-3">
          <div className="table-responsive">
            <table className="slp-table">
              <thead>
                <tr>
                  <th style={{ width: 38 }}>#</th>
                  <th>นักกีฬา</th>
                  <th className="text-center">สาย</th>
                  <th className="text-center">🎯 แต้มต่อ</th>
                  <th className="text-center">HB</th>
                  {features.coins && <th className="text-end">คอยน์</th>}
                </tr>
              </thead>
              <tbody>
                {filteredPlayers.map((p, idx) => {
                  const st = standingsMap[p.id]
                  const grp = p.group_name || 'รอจับสาย'
                  const hc = p.handicap && String(p.handicap).trim() !== '' ? String(p.handicap).trim() : '0'
                  return (
                    <tr key={p.id}>
                      <td className="slp-muted fw-semibold">{idx + 1}</td>
                      <td>
                        <Link
                          to={`/${league.slug}/stats?player=${p.id}`}
                          className="fw-bold d-block text-decoration-none"
                          style={{ color: 'var(--slp-text)' }}
                        >
                          {p.name}
                        </Link>
                        <div className="slp-muted" style={{ fontSize: '0.72rem' }}>
                          {st ? `อันดับ #${st.rank}` : p.short_code || '-'}
                          {p.title ? ` • ${p.title}` : ''}
                        </div>
                      </td>
                      <td className="text-center">
                        <Badge bg={grp === 'รอจับสาย' ? 'warning' : 'secondary'} text={grp === 'รอจับสาย' ? 'dark' : 'light'}>
                          {grp === 'รอจับสาย' ? 'รอจับ' : grp}
                        </Badge>
                      </td>
                      <td className="text-center">
                        <Badge bg="warning" text="dark">{hc}</Badge>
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
        </div>
      ) : (
        /* CARD GRID VIEW */
        <Row className="g-2 g-md-3">
          {filteredPlayers.map((p, idx) => {
            const st = standingsMap[p.id]
            const grp = p.group_name || 'รอจับสาย'
            const hc = p.handicap && String(p.handicap).trim() !== '' ? String(p.handicap).trim() : '0 (เสมอ)'
            return (
              <Col key={p.id} xs={12} sm={6} md={4}>
                <Link
                  to={`/${league.slug}/stats?player=${p.id}`}
                  className="slp-card p-3 h-100 d-flex flex-column justify-content-between text-decoration-none"
                  style={{ color: 'var(--slp-text)' }}
                >
                  <div>
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                      <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
                        <div
                          className="fw-bold d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 10,
                            background: 'var(--slp-surface-alt)',
                            color: 'var(--slp-primary)',
                            border: '1px solid var(--slp-border)'
                          }}
                        >
                          {idx + 1}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div className="fw-bold text-truncate">{p.name}</div>
                          <div className="slp-muted" style={{ fontSize: '0.73rem' }}>
                            รหัส {p.short_code || '-'} {st ? `• อันดับ #${st.rank}` : ''}
                          </div>
                        </div>
                      </div>
                      <Badge bg={grp === 'รอจับสาย' ? 'warning' : 'secondary'} text={grp === 'รอจับสาย' ? 'dark' : 'light'}>
                        {grp === 'รอจับสาย' ? 'รอจับสาย' : `สาย ${grp}`}
                      </Badge>
                    </div>

                    {p.title && <div className="small slp-accent-text mb-2">{p.title}</div>}
                  </div>

                  <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 pt-2 mt-1 small" style={{ borderTop: '1px solid var(--slp-border)' }}>
                    <Badge bg="warning" text="dark" className="d-inline-flex align-items-center gap-1 px-2 py-1">
                      <Target size={12} /> แต้มต่อ: {hc}
                    </Badge>
                    <div className="d-flex align-items-center gap-2 slp-muted">
                      <span className="d-inline-flex align-items-center gap-1">
                        <Flame size={12} className="slp-primary-text" /> HB {p.highBreak || 0}
                      </span>
                      {features.coins && (
                        <span className="slp-accent-text fw-bold d-inline-flex align-items-center gap-1">
                          <Coins size={12} /> {p.coins || 0}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              </Col>
            )
          })}
        </Row>
      )}
    </div>
  )
}
