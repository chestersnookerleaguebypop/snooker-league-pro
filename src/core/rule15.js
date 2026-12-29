export const SCORING_MODES = [
  { id: 'win3', label: 'มาตรฐาน (ชนะ 3 / เสมอ 1 / แพ้ 0)' },
  { id: 'chester_5pt', label: 'แบบ Chester 5 แต้ม (3-0=5:0, 3-1=4:1, 3-2=3:2)' },
  { id: 'frames_only', label: 'นับแต้มตามจำนวนเฟรมที่ได้ (1 เฟรม = 1 แต้ม)' }
]

/**
 * Computes leaderboard standings for a single isolated league.
 * Calculates:
 * - played, won, lost, framesWon, framesLost, points, avgPoints, winRate
 * - groupOpponents, remainingMatches, unplayedOpponents[], completionPct (Rule 15 / 90% tracking)
 */
export function computeStandings(players = [], matches = [], groupFilter = 'ALL', options = {}) {
  const scoringMode = options?.scoringMode || 'win3'
  const maxFrames = Number(options?.maxFrames || 3)
  const poolTotal = Math.max(1, maxFrames * 2 - 1) // Best-of-5 => 5 pts pool
  const map = {}
  const playedOpponentsMap = {}

  players.forEach((p) => {
    map[p.id] = {
      ...p,
      handicap: p.handicap && String(p.handicap).trim() !== '' ? String(p.handicap).trim() : '0',
      played: 0,
      won: 0,
      lost: 0,
      framesWon: 0,
      framesLost: 0,
      points: 0,
      highBreak: p.highBreak || 0,
      streak: 0,
      cleanSweeps: 0
    }
    playedOpponentsMap[p.id] = new Set()
  })

  matches.forEach((m) => {
    const p1 = map[m.player1_id]
    const p2 = map[m.player2_id]
    if (!p1 || !p2) return

    playedOpponentsMap[p1.id].add(p2.id)
    playedOpponentsMap[p2.id].add(p1.id)

    const s1 = Number(m.score1 || 0)
    const s2 = Number(m.score2 || 0)
    p1.played += 1
    p2.played += 1
    p1.framesWon += s1
    p1.framesLost += s2
    p2.framesWon += s2
    p2.framesLost += s1

    if (s1 > s2) {
      p1.won += 1
      p2.lost += 1
      p1.streak += 1
      p2.streak = 0
      if (s2 === 0) p1.cleanSweeps += 1
    } else if (s2 > s1) {
      p2.won += 1
      p1.lost += 1
      p2.streak += 1
      p1.streak = 0
      if (s1 === 0) p2.cleanSweeps += 1
    }

    // Points calculation by scoringMode
    if (scoringMode === 'chester_5pt') {
      if (m.points1 !== undefined && m.points1 !== null && m.points2 !== undefined && m.points2 !== null) {
        p1.points += Number(m.points1)
        p2.points += Number(m.points2)
      } else if (s1 > s2) {
        p1.points += Math.max(s1, poolTotal - s2)
        p2.points += s2
      } else if (s2 > s1) {
        p2.points += Math.max(s2, poolTotal - s1)
        p1.points += s1
      } else {
        p1.points += s1
        p2.points += s2
      }
    } else if (scoringMode === 'frames_only') {
      p1.points += s1
      p2.points += s2
    } else {
      // Standard win3
      if (s1 > s2) p1.points += 3
      else if (s2 > s1) p2.points += 3
      else {
        p1.points += 1
        p2.points += 1
      }
    }
  })

  // Compute ALL remaining opponents & completion % across the ENTIRE season (not just intra-group)
  const allList = Object.values(map).map((item) => {
    const allOpponents = players.filter((other) => other.id !== item.id)
    const playedSet = playedOpponentsMap[item.id] || new Set()
    const unplayedOpponents = allOpponents
      .filter((other) => !playedSet.has(other.id))
      .sort((a, b) => {
        const gCmp = String(a.group_name || '').localeCompare(String(b.group_name || ''), 'th')
        if (gCmp !== 0) return gCmp
        return String(a.name || '').localeCompare(String(b.name || ''), 'th')
      })
      .map((other) => ({
        id: other.id,
        name: other.name,
        group_name: other.group_name,
        handicap: other.handicap && String(other.handicap).trim() !== '' ? String(other.handicap).trim() : '0'
      }))

    const totalGroupMatches = allOpponents.length
    const completedGroupMatches = totalGroupMatches - unplayedOpponents.length
    const completionPct =
      totalGroupMatches > 0 ? Math.min(100, Math.round((completedGroupMatches / totalGroupMatches) * 100)) : 0

    return {
      ...item,
      totalGroupMatches,
      completedGroupMatches,
      remainingMatches: unplayedOpponents.length,
      unplayedOpponents,
      completionPct
    }
  })

  let list = allList
  if (groupFilter && groupFilter !== 'ALL') {
    list = list.filter((p) => p.group_name === groupFilter)
  }

  list.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points
    if (scoringMode === 'chester_5pt') {
      const avgA = a.played > 0 ? a.points / a.played : 0
      const avgB = b.played > 0 ? b.points / b.played : 0
      if (Math.abs(avgB - avgA) > 1e-9) return avgB - avgA
    }
    const diffA = a.framesWon - a.framesLost
    const diffB = b.framesWon - b.framesLost
    if (diffB !== diffA) return diffB - diffA
    if (b.won !== a.won) return b.won - a.won
    return (b.highBreak || 0) - (a.highBreak || 0)
  })

  return list.map((item, idx) => ({
    ...item,
    rank: idx + 1,
    frameDiff: item.framesWon - item.framesLost,
    avgPoints: item.played > 0 ? (item.points / item.played).toFixed(2) : '0.00',
    winRate: item.played > 0 ? Math.round((item.won / item.played) * 100) : 0
  }))
}
