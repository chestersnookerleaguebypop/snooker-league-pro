/**
 * Computes leaderboard standings for a single isolated league.
 * Calculates:
 * - played, won, lost, framesWon, framesLost, points, winRate
 * - groupOpponents, remainingMatches, unplayedOpponents[], completionPct (Rule 15 / 90% tracking)
 */
export function computeStandings(players = [], matches = [], groupFilter = 'ALL') {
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
      p1.points += 3
      p1.streak += 1
      p2.streak = 0
      if (s2 === 0) p1.cleanSweeps += 1
    } else if (s2 > s1) {
      p2.won += 1
      p1.lost += 1
      p2.points += 3
      p2.streak += 1
      p1.streak = 0
      if (s1 === 0) p2.cleanSweeps += 1
    } else {
      p1.points += 1
      p2.points += 1
    }
  })

  // Compute remaining opponents & completion % within each player's group
  const allList = Object.values(map).map((item) => {
    const grp = item.group_name
    const isAssigned = grp && grp !== 'รอจับสาย' && grp !== '-'
    const groupMates = isAssigned
      ? players.filter((other) => other.id !== item.id && other.group_name === grp)
      : []
    const playedSet = playedOpponentsMap[item.id] || new Set()
    const unplayedOpponents = groupMates
      .filter((other) => !playedSet.has(other.id))
      .map((other) => ({
        id: other.id,
        name: other.name,
        group_name: other.group_name,
        handicap: other.handicap && String(other.handicap).trim() !== '' ? String(other.handicap).trim() : '0'
      }))

    const totalGroupMatches = groupMates.length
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
    winRate: item.played > 0 ? Math.round((item.won / item.played) * 100) : 0
  }))
}
