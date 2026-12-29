// Crisp SVG club logos (data URIs) so demo works 100% offline with zero broken images
const LOGO_SIAM_CLUB =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#10b981"/>
          <stop offset="100%" stop-color="#065f46"/>
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="56" fill="url(#g1)" stroke="#facc15" stroke-width="5"/>
      <circle cx="60" cy="48" r="18" fill="#ef4444" stroke="#ffffff" stroke-width="2.5"/>
      <circle cx="54" cy="42" r="4" fill="#ffffff" opacity="0.7"/>
      <text x="60" y="90" text-anchor="middle" fill="#facc15" font-family="Arial,sans-serif" font-weight="800" font-size="16">SIAM 147</text>
    </svg>`
  )

const LOGO_ROYAL_LOUNGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs>
        <linearGradient id="g2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#27272a"/>
          <stop offset="100%" stop-color="#09090b"/>
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="108" height="108" rx="26" fill="url(#g2)" stroke="#eab308" stroke-width="5"/>
      <path d="M30 62 L42 36 L60 52 L78 36 L90 62 Z" fill="#eab308"/>
      <rect x="30" y="66" width="60" height="8" rx="4" fill="#f59e0b"/>
      <text x="60" y="96" text-anchor="middle" fill="#fef08a" font-family="Arial,sans-serif" font-weight="800" font-size="15">ROYAL VIP</text>
    </svg>`
  )

function makeScoreboardSvg(title, p1, s1, p2, s2, bg = '#062016', accent = '#10b981') {
  return (
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300">
        <rect width="480" height="300" rx="16" fill="${bg}"/>
        <rect x="14" y="14" width="452" height="272" rx="12" fill="none" stroke="${accent}" stroke-width="3"/>
        <text x="240" y="54" text-anchor="middle" fill="${accent}" font-family="Arial,sans-serif" font-weight="700" font-size="18">${title}</text>
        <text x="120" y="130" text-anchor="middle" fill="#ffffff" font-family="Arial,sans-serif" font-weight="700" font-size="22">${p1}</text>
        <text x="360" y="130" text-anchor="middle" fill="#ffffff" font-family="Arial,sans-serif" font-weight="700" font-size="22">${p2}</text>
        <text x="120" y="210" text-anchor="middle" fill="#facc15" font-family="Arial,sans-serif" font-weight="800" font-size="64">${s1}</text>
        <text x="240" y="198" text-anchor="middle" fill="#94a3b8" font-family="Arial,sans-serif" font-weight="700" font-size="32">:</text>
        <text x="360" y="210" text-anchor="middle" fill="#facc15" font-family="Arial,sans-serif" font-weight="800" font-size="64">${s2}</text>
        <text x="240" y="264" text-anchor="middle" fill="#94a3b8" font-family="Arial,sans-serif" font-size="13">Official Match Scoreboard Photo</text>
      </svg>`
    )
  )
}

function addDaysIso(days) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

const LOGO_BANGKOK_32 =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs>
        <linearGradient id="g3" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0ea5e9"/>
          <stop offset="100%" stop-color="#1e3a8a"/>
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="56" fill="url(#g3)" stroke="#38bdf8" stroke-width="5"/>
      <text x="60" y="56" text-anchor="middle" fill="#ffffff" font-family="Arial,sans-serif" font-weight="900" font-size="34">32</text>
      <text x="60" y="84" text-anchor="middle" fill="#fde047" font-family="Arial,sans-serif" font-weight="800" font-size="13">BKK LEAGUE</text>
    </svg>`
  )

function makePlayerPortraitSvg({ bg1, bg2, skin, hair, shirt, tie, glasses = false, beard = false }) {
  return (
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${bg1}"/>
            <stop offset="100%" stop-color="${bg2}"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" fill="url(#bg)"/>
        <!-- Shoulders & Snooker Vest -->
        <path d="M16 120 C20 88, 38 78, 60 78 C82 78, 100 88, 104 120 Z" fill="${shirt}"/>
        <path d="M48 79 L60 100 L72 79 Z" fill="#f8fafc"/>
        <path d="M55 83 L60 91 L65 83 L60 88 Z" fill="${tie}"/>
        <!-- Neck & Head -->
        <rect x="52" y="64" width="16" height="16" rx="6" fill="${skin}"/>
        <ellipse cx="60" cy="48" rx="22" ry="25" fill="${skin}"/>
        <!-- Hair -->
        <path d="M38 45 C38 22, 82 22, 82 45 C78 33, 68 30, 60 31 C50 30, 42 35, 38 45 Z" fill="${hair}"/>
        <!-- Eyes -->
        <circle cx="51" cy="49" r="2.6" fill="#0f172a"/>
        <circle cx="69" cy="49" r="2.6" fill="#0f172a"/>
        ${glasses ? '<rect x="43" y="44" width="14" height="9" rx="3" fill="none" stroke="#1e293b" stroke-width="2"/><rect x="63" y="44" width="14" height="9" rx="3" fill="none" stroke="#1e293b" stroke-width="2"/><line x1="57" y1="48" x2="63" y2="48" stroke="#1e293b" stroke-width="2"/>' : ''}
        <!-- Smile & Optional Beard -->
        <path d="M52 59 Q60 65 68 59" fill="none" stroke="#7c2d12" stroke-width="2.2" stroke-linecap="round"/>
        ${beard ? '<path d="M44 56 C46 72, 74 72, 76 56 C72 65, 48 65, 44 56 Z" fill="' + hair + '" opacity="0.65"/>' : ''}
      </svg>`
    )
  )
}

export const SAMPLE_10_AVATARS = [
  makePlayerPortraitSvg({ bg1: '#0ea5e9', bg2: '#1e3a8a', skin: '#f1c27d', hair: '#1e293b', shirt: '#0f172a', tie: '#ef4444', glasses: true }),
  makePlayerPortraitSvg({ bg1: '#10b981', bg2: '#064e3b', skin: '#e0ac69', hair: '#09090b', shirt: '#1e293b', tie: '#facc15', beard: true }),
  makePlayerPortraitSvg({ bg1: '#f59e0b', bg2: '#78350f', skin: '#ffdbac', hair: '#3f2e21', shirt: '#172554', tie: '#38bdf8' }),
  makePlayerPortraitSvg({ bg1: '#8b5cf6', bg2: '#4c1d95', skin: '#e0ac69', hair: '#18181b', shirt: '#0f172a', tie: '#10b981', glasses: true }),
  makePlayerPortraitSvg({ bg1: '#ef4444', bg2: '#7f1d1d', skin: '#f1c27d', hair: '#27272a', shirt: '#111827', tie: '#f59e0b', beard: true }),
  makePlayerPortraitSvg({ bg1: '#06b6d4', bg2: '#164e63', skin: '#c68642', hair: '#09090b', shirt: '#1f2937', tie: '#f43f5e' }),
  makePlayerPortraitSvg({ bg1: '#ec4899', bg2: '#831843', skin: '#ffdbac', hair: '#451a03', shirt: '#0f172a', tie: '#eab308', glasses: true }),
  makePlayerPortraitSvg({ bg1: '#14b8a6', bg2: '#134e4a', skin: '#f1c27d', hair: '#1e293b', shirt: '#18181b', tie: '#38bdf8' }),
  makePlayerPortraitSvg({ bg1: '#f97316', bg2: '#7c2d12', skin: '#e0ac69', hair: '#09090b', shirt: '#0f172a', tie: '#ef4444', beard: true }),
  makePlayerPortraitSvg({ bg1: '#3b82f6', bg2: '#1e1b4b', skin: '#ffdbac', hair: '#1c1917', shirt: '#1e293b', tie: '#10b981' })
]

const LOGO_LONDON_EN =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs>
        <linearGradient id="g4" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#dc2626"/>
          <stop offset="100%" stop-color="#450a0a"/>
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="108" height="108" rx="54" fill="url(#g4)" stroke="#fbbf24" stroke-width="5"/>
      <text x="60" y="56" text-anchor="middle" fill="#ffffff" font-family="Arial,sans-serif" font-weight="900" font-size="28">147</text>
      <text x="60" y="84" text-anchor="middle" fill="#fde68a" font-family="Arial,sans-serif" font-weight="800" font-size="12">LONDON CLUB</text>
    </svg>`
  )

function buildEnglishLeagueData() {
  const namesByGroup = {
    A: ['James Wilson', 'Liam Parker', 'Noah Brooks', 'Oliver Grant', 'Harry Bennett', 'Jack Foster', 'Arthur Clarke', 'George Taylor'],
    B: ['Ethan Carter', 'Mason Cooper', 'Lucas Reed', 'Henry Turner', 'Charlie Morgan', 'Oscar Hayes', 'Alfie Ward', 'Theo Mitchell']
  }
  const hcCycle = ['-14', '-7', '0', '0', '+7', '+7', '+14', '+14']
  const players = []
  let pIdx = 1

  Object.entries(namesByGroup).forEach(([grp, names]) => {
    names.forEach((name, idx) => {
      const hb = 52 + ((pIdx * 17) % 74)
      players.push({
        id: `en_p${pIdx}`,
        name,
        short_code: name.split(' ').map((w) => w[0]).join('').toUpperCase(),
        group_name: grp,
        handicap: hcCycle[idx],
        coins: 200 + ((pIdx * 65) % 700),
        highBreak: hb,
        avatarUrl: pIdx <= 10 ? SAMPLE_10_AVATARS[pIdx - 1] : '',
        title: hb >= 100 ? '💯 Century Maker' : idx === 0 ? '🔥 Hot Hand' : idx === 1 ? '⚡ Giant Killer' : ''
      })
      pIdx += 1
    })
  })

  const matches = []
  const scorePairs = [[3, 0], [3, 1], [3, 2], [2, 3], [1, 3], [0, 3]]
  let mIdx = 1
  ;['A', 'B'].forEach((grp, gOff) => {
    const grpPlayers = players.filter((p) => p.group_name === grp)
    for (let i = 0; i < grpPlayers.length; i++) {
      for (let step = 1; step <= 2; step++) {
        const j = (i + step) % grpPlayers.length
        if (i < j) {
          const d = new Date()
          d.setDate(d.getDate() - ((mIdx + gOff) % 6))
          const [s1, s2] = scorePairs[(mIdx + i) % scorePairs.length]
          matches.push({
            id: `en_m${mIdx}`,
            date: d.toISOString().slice(0, 10),
            player1_id: grpPlayers[i].id,
            player2_id: grpPlayers[j].id,
            score1: s1,
            score2: s2,
            season: 'Premier 2026'
          })
          mIdx += 1
        }
      }
    }
    // Add 3 today matches per group
    for (let k = 0; k < 3; k++) {
      const [s1, s2] = scorePairs[(k + gOff) % scorePairs.length]
      matches.push({
        id: `en_m${mIdx}`,
        date: TODAY,
        player1_id: grpPlayers[k].id,
        player2_id: grpPlayers[k + 4].id,
        score1: s1,
        score2: s2,
        season: 'Premier 2026'
      })
      mIdx += 1
    }
  })

  return {
    players,
    matches,
    specialMatches: [
      {
        id: 'en_sp1',
        title: 'London 147 Feature Match: Group A vs B',
        player1: players[0].name,
        player2: players[8].name,
        player1_id: players[0].id,
        player2_id: players[8].id,
        status: 'open',
        winnerSide: null,
        bets: [
          { id: 'en_b1', supporterId: players[1].id, supporterName: players[1].name, side: 1, amount: 200 },
          { id: 'en_b2', supporterId: players[9].id, supporterName: players[9].name, side: 2, amount: 180 },
          { id: 'en_b3', supporterId: players[2].id, supporterName: players[2].name, side: 1, amount: 120 }
        ]
      }
    ],
    coinLogs: [
      { id: 'en_cl1', time: `${TODAY} 19:00`, playerId: players[1].id, playerName: players[1].name, delta: -200, balanceAfter: players[1].coins, reason: `Cheered for ${players[0].name}`, matchTitle: 'London 147 Feature Match' }
    ],
    appointments: [
      { id: 'en_ap1', date: TODAY, playerId: players[0].id, playerName: players[0].name, group: 'A', arrivalTime: '18:30', maxMatches: 2, floorStatus: 'playing', tableNo: 'Table 1' },
      { id: 'en_ap2', date: TODAY, playerId: players[8].id, playerName: players[8].name, group: 'B', arrivalTime: '19:00', maxMatches: 2, floorStatus: 'arrived', tableNo: '' },
      { id: 'en_ap3', date: TODAY, playerId: players[2].id, playerName: players[2].name, group: 'A', arrivalTime: '19:30', maxMatches: 3, floorStatus: 'waiting', tableNo: '' }
    ],
    albums: [
      {
        id: 'en_alb1',
        date: TODAY,
        season: 'Premier 2026',
        player1Id: players[0].id,
        player2Id: players[4].id,
        title: `${players[0].name} 3-1 ${players[4].name}`,
        imageUrl: makeScoreboardSvg('LONDON 147 CLUB', 'WILSON', 3, 'BENNETT', 1, '#12080a', '#ef4444')
      }
    ],
    registrations: [
      { id: 'en_reg1', name: 'Daniel Hughes', phone: '084-555-6677', group: 'รอจับสาย', entryFee: 1500, deposit: 500, status: 'pending', date: TODAY }
    ],
    finance: {
      entryFee: 1500,
      depositFee: 500,
      prizes: [
        { id: 'en_pz1', rankLabel: '🏆 Champion (1st Place)', amount: 12000, paid: false },
        { id: 'en_pz2', rankLabel: '🥈 Runner-Up (2nd Place)', amount: 6000, paid: false },
        { id: 'en_pz3', rankLabel: '🔥 Highest Break Award', amount: 2000, paid: false }
      ],
      transactions: [
        { id: 'en_tx1', date: '2026-12-12', type: 'income', category: 'ค่าสมัคร', title: 'Entry Fees (16 Players x 1,500)', amount: 24000 },
        { id: 'en_tx2', date: '2026-12-16', type: 'expense', category: 'อุปกรณ์/ถ้วยรางวัล', title: 'Crystal Trophies & Medals', amount: 3200 }
      ]
    },
    seasons: [
      { id: 'en_sea1', name: 'Premier 2026', status: 'active', startDate: '2026-12-12', closeDate: '2027-03-31', minMatchPct: 90, maxFrames: 3, withdrawn: [] }
    ],
    liveMatch: {
      tableNo: 'Arena Table 1',
      p1Name: players[0].name,
      p2Name: players[8].name,
      p1Frames: 2,
      p2Frames: 2,
      p1Break: 64,
      p2Break: 0,
      bestOf: 5
    },
    lineBot: {
      enabled: true,
      botName: 'London 147 AI Assistant',
      channelConfigured: true,
      webhookUrl: '/api/webhook?league=demo-en'
    }
  }
}

const TODAY = new Date().toISOString().slice(0, 10)

function build32LeagueData() {
  const namesByGroup = {
    A: ['ต้น สุขุมวิท', 'บอส บางนา', 'เอก รัชดา', 'เป้ ลาดพร้าว', 'มาร์ค ทองหล่อ', 'จ็อบ พระราม 9', 'โอ๊ต อโศก', 'เฟิร์ส พญาไท'],
    B: ['นิว อ่อนนุช', 'กอล์ฟ ลาดกระบัง', 'โอม ห้วยขวาง', 'เบนซ์ ดินแดง', 'ตั้ม บางกะปิ', 'ปอนด์ มีนบุรี', 'ฟลุ๊ค รามอินทรา', 'บอล เกษตร'],
    C: ['วิน สาทร', 'เจมส์ สีลม', 'ภูมิ เอกมัย', 'อาร์ต ปิ่นเกล้า', 'พีท บางแค', 'ก้อง พระราม 2', 'บิ๊ก ธนบุรี', 'โน้ต วงเวียนใหญ่'],
    D: ['เค นนทบุรี', 'แบงค์ งามวงศ์วาน', 'ต้า รัตนาธิเบศร์', 'แม็กซ์ ปากเกร็ด', 'แชมป์ แจ้งวัฒนะ', 'ดิว ดอนเมือง', 'บอย รังสิต', 'เอ็ม ลำลูกกา']
  }
  const hcCycle = ['-7', '0', '0', '+7', '+7', '+14', '+14', '+21']
  const players = []
  let pIdx = 1

  Object.entries(namesByGroup).forEach(([grp, names]) => {
    names.forEach((name, idx) => {
      const hb = 40 + ((pIdx * 13) % 65)
      players.push({
        id: `b32_p${pIdx}`,
        name,
        short_code: `P${String(pIdx).padStart(2, '0')}`,
        group_name: grp,
        handicap: hcCycle[idx],
        coins: 150 + ((pIdx * 47) % 650),
        highBreak: hb,
        avatarUrl: pIdx <= 10 ? SAMPLE_10_AVATARS[pIdx - 1] : '',
        title: hb >= 95 ? '💯 Century Maker' : idx === 0 ? '🔥 Hot Hand' : idx === 1 ? '🛡️ Iron Defense' : ''
      })
      pIdx += 1
    })
  })

  // Generate 72 realistic matches across all 4 groups (18 matches per group, each player plays 4-5 matches)
  const matches = []
  const scorePairs = [
    [3, 0], [3, 1], [3, 2], [2, 3], [1, 3], [0, 3], [3, 1], [3, 2]
  ]
  let mIdx = 1
  ;['A', 'B', 'C', 'D'].forEach((grp, gOffset) => {
    const grpPlayers = players.filter((p) => p.group_name === grp)
    // Round-robin subset: pairs with step 1, 2, 3 (around 18 matches/group)
    for (let i = 0; i < grpPlayers.length; i++) {
      for (let step = 1; step <= 2; step++) {
        const j = (i + step) % grpPlayers.length
        if (i < j || (step === 2 && i === 6 && j === 0) || (step === 2 && i === 7 && j === 1)) {
          const dayAgo = (mIdx + gOffset) % 7
          const d = new Date()
          d.setDate(d.getDate() - dayAgo)
          const [s1, s2] = scorePairs[(mIdx + i + gOffset) % scorePairs.length]
          matches.push({
            id: `b32_m${mIdx}`,
            date: d.toISOString().slice(0, 10),
            player1_id: grpPlayers[i].id,
            player2_id: grpPlayers[j].id,
            score1: s1,
            score2: s2,
            season: 'Season 1 (32 Players)'
          })
          mIdx += 1
        }
      }
    }
    // Add 4 extra cross-pair matches inside each group
    for (let k = 0; k < 4; k++) {
      const [s1, s2] = scorePairs[(k + gOffset) % scorePairs.length]
      matches.push({
        id: `b32_m${mIdx}`,
        date: TODAY,
        player1_id: grpPlayers[k].id,
        player2_id: grpPlayers[k + 4].id,
        score1: s1,
        score2: s2,
        season: 'Season 1 (32 Players)'
      })
      mIdx += 1
    }
  })

  return {
    players,
    matches,
    specialMatches: [
      {
        id: 'b32_sp1',
        title: 'ศึกบิ๊กแมตช์ 32 คน: สาย A ปะทะ สาย B',
        player1: players[0].name,
        player2: players[8].name,
        player1_id: players[0].id,
        player2_id: players[8].id,
        status: 'open',
        winnerSide: null,
        bets: [
          { id: 'b32_b1', supporterId: players[1].id, supporterName: players[1].name, side: 1, amount: 150 },
          { id: 'b32_b2', supporterId: players[2].id, supporterName: players[2].name, side: 1, amount: 100 },
          { id: 'b32_b3', supporterId: players[9].id, supporterName: players[9].name, side: 2, amount: 200 },
          { id: 'b32_b4', supporterId: players[16].id, supporterName: players[16].name, side: 2, amount: 120 },
          { id: 'b32_b5', supporterId: players[24].id, supporterName: players[24].name, side: 1, amount: 180 }
        ]
      }
    ],
    coinLogs: [
      { id: 'b32_cl1', time: `${TODAY} 18:10`, playerId: players[1].id, playerName: players[1].name, delta: -150, balanceAfter: players[1].coins, reason: `ลงคอยน์เชียร์ฝั่ง ${players[0].name}`, matchTitle: 'ศึกบิ๊กแมตช์ 32 คน: สาย A ปะทะ สาย B' },
      { id: 'b32_cl2', time: `${TODAY} 18:15`, playerId: players[9].id, playerName: players[9].name, delta: -200, balanceAfter: players[9].coins, reason: `ลงคอยน์เชียร์ฝั่ง ${players[8].name}`, matchTitle: 'ศึกบิ๊กแมตช์ 32 คน: สาย A ปะทะ สาย B' }
    ],
    appointments: [
      { id: 'b32_ap1', date: TODAY, playerId: players[0].id, playerName: players[0].name, group: 'A', arrivalTime: '18:00', maxMatches: 2, floorStatus: 'playing', tableNo: 'โต๊ะ 1' },
      { id: 'b32_ap2', date: TODAY, playerId: players[1].id, playerName: players[1].name, group: 'A', arrivalTime: '18:00', maxMatches: 2, floorStatus: 'playing', tableNo: 'โต๊ะ 1' },
      { id: 'b32_ap3', date: TODAY, playerId: players[8].id, playerName: players[8].name, group: 'B', arrivalTime: '18:30', maxMatches: 3, floorStatus: 'arrived', tableNo: '' },
      { id: 'b32_ap4', date: TODAY, playerId: players[16].id, playerName: players[16].name, group: 'C', arrivalTime: '19:00', maxMatches: 2, floorStatus: 'arrived', tableNo: '' },
      { id: 'b32_ap5', date: TODAY, playerId: players[24].id, playerName: players[24].name, group: 'D', arrivalTime: '19:30', maxMatches: 2, floorStatus: 'waiting', tableNo: '' },
      { id: 'b32_ap6', date: TODAY, playerId: players[25].id, playerName: players[25].name, group: 'D', arrivalTime: '20:00', maxMatches: 1, floorStatus: 'waiting', tableNo: '' }
    ],
    albums: [
      {
        id: 'b32_alb1',
        date: TODAY,
        season: 'Season 1 (32 Players)',
        player1Id: players[0].id,
        player2Id: players[4].id,
        title: `${players[0].name} 3-1 ${players[4].name}`,
        imageUrl: makeScoreboardSvg('BANGKOK 32 LEAGUE', 'P01', 3, 'P05', 1, '#0b1120', '#38bdf8')
      }
    ],
    registrations: [
      { id: 'b32_reg1', name: 'เต้ สายไหม', phone: '082-333-4455', group: 'รอจับสาย', entryFee: 1000, deposit: 500, status: 'pending', date: TODAY }
    ],
    finance: {
      entryFee: 1000,
      depositFee: 500,
      prizes: [
        { id: 'b32_pz1', rankLabel: '🏆 แชมป์อันดับ 1', amount: 15000, paid: false },
        { id: 'b32_pz2', rankLabel: '🥈 รองแชมป์อันดับ 2', amount: 8000, paid: false },
        { id: 'b32_pz3', rankLabel: '🥉 อันดับ 3 ร่วม (2 รางวัล)', amount: 5000, paid: false },
        { id: 'b32_pz4', rankLabel: '🔥 High Break สูงสุด', amount: 2000, paid: false }
      ],
      transactions: [
        { id: 'b32_tx1', date: '2026-12-15', type: 'income', category: 'ค่าสมัคร', title: 'ค่าสมัครนักกีฬาครบ 32 คน (คนละ 1,000)', amount: 32000 },
        { id: 'b32_tx2', date: '2026-12-18', type: 'income', category: 'สปอนเซอร์', title: 'สปอนเซอร์เครื่องดื่มประจำลีค', amount: 6000 },
        { id: 'b32_tx3', date: '2026-12-20', type: 'expense', category: 'อุปกรณ์/ถ้วยรางวัล', title: 'สั่งทำถ้วย + เหรียญรางวัล 32 คน', amount: 4200 }
      ]
    },
    seasons: [
      { id: 'b32_sea1', name: 'Season 1 (32 Players)', status: 'active', startDate: '2026-12-15', closeDate: '2027-03-15', minMatchPct: 90, maxFrames: 3, withdrawn: [] }
    ],
    liveMatch: {
      tableNo: 'Table 1 (Live)',
      p1Name: players[0].name,
      p2Name: players[1].name,
      p1Frames: 2,
      p2Frames: 1,
      p1Break: 52,
      p2Break: 28,
      bestOf: 5
    },
    lineBot: {
      enabled: true,
      botName: 'Bangkok 32 AI Bot',
      channelConfigured: true,
      webhookUrl: '/api/webhook?league=demo-32'
    }
  }
}

export const INITIAL_LEAGUES = [
  {
    id: 'league_siam_01',
    slug: 'demo-pro',
    name: 'Siam Snooker Club',
    subtitle: 'Season 1 • Bangkok Amateur League',
    packageId: 'pro',
    featureOverrides: {},
    expiresAt: addDaysIso(60),
    adminEmail: 'admin@siamsnooker.demo',
    adminPass: '1234',
    branding: {
      logoUrl: LOGO_SIAM_CLUB,
      themePreset: 'classic_snooker',
      layoutStyle: 'classic',
      useCustomColors: false,
      customColors: {
        bg: '#061a12',
        surface: '#0c291d',
        primary: '#10b981',
        accent: '#facc15'
      }
    },
    createdAt: '2026-12-01'
  },
  {
    id: 'league_royal_02',
    slug: 'demo-vip',
    name: 'Royal 147 Lounge',
    subtitle: 'Premier Championship 2026',
    packageId: 'advance',
    featureOverrides: {},
    expiresAt: addDaysIso(120),
    adminEmail: 'admin@royal147.demo',
    adminPass: '1234',
    branding: {
      logoUrl: LOGO_ROYAL_LOUNGE,
      themePreset: 'royal_vip',
      layoutStyle: 'broadcast',
      useCustomColors: false,
      customColors: {
        bg: '#09090b',
        surface: '#16161a',
        primary: '#eab308',
        accent: '#f97316'
      }
    },
    createdAt: '2026-12-10'
  },
  {
    id: 'league_bkk32_04',
    slug: 'demo-32',
    name: 'Bangkok 32 Championship',
    subtitle: 'Season 1 • ลีคใหญ่ 32 คน (4 สาย A–D)',
    packageId: 'pro',
    featureOverrides: {},
    expiresAt: addDaysIso(90),
    adminEmail: 'admin@bkk32.demo',
    adminPass: '1234',
    branding: {
      logoUrl: LOGO_BANGKOK_32,
      themePreset: 'midnight_neon',
      layoutStyle: 'classic',
      useCustomColors: false,
      customColors: {
        bg: '#0b1120',
        surface: '#152036',
        primary: '#38bdf8',
        accent: '#f59e0b'
      }
    },
    createdAt: TODAY
  },
  {
    id: 'league_london_en_05',
    slug: 'demo-en',
    name: 'London 147 International',
    subtitle: 'Premier League 2026 • English Edition (16 Players)',
    packageId: 'pro',
    featureOverrides: {},
    expiresAt: addDaysIso(90),
    adminEmail: 'admin@london147.demo',
    adminPass: '1234',
    branding: {
      logoUrl: LOGO_LONDON_EN,
      themePreset: 'championship_red',
      layoutStyle: 'broadcast',
      useCustomColors: false,
      customColors: {
        bg: '#12080a',
        surface: '#1f1014',
        primary: '#ef4444',
        accent: '#fbbf24'
      }
    },
    createdAt: TODAY
  },
  {
    id: 'league_blank_03',
    slug: 'demo-new',
    name: 'New Snooker Club',
    subtitle: 'ลีคตัวอย่างว่าง (พร้อมตั้งค่าใหม่)',
    packageId: 'standard',
    featureOverrides: {},
    expiresAt: addDaysIso(30),
    adminEmail: 'admin@newclub.demo',
    adminPass: '1234',
    branding: {
      logoUrl: '',
      themePreset: 'clean_light',
      layoutStyle: 'minimal',
      useCustomColors: false,
      customColors: {
        bg: '#f1f5f9',
        surface: '#ffffff',
        primary: '#0f766e',
        accent: '#d97706'
      }
    },
    createdAt: '2026-12-27'
  }
]

export const INITIAL_LEAGUE_DATA = {
  // Strictly isolated data for League 1: Siam Snooker Club
  league_siam_01: {
    players: [
      { id: 's1', name: 'ต้น สุขุมวิท', short_code: 'TON', group_name: 'A', handicap: '0', coins: 420, highBreak: 68, title: '🔥 Hot Hand' },
      { id: 's2', name: 'บอส บางนา', short_code: 'BOS', group_name: 'A', handicap: '+7', coins: 350, highBreak: 54, title: '🛡️ Iron Defense' },
      { id: 's3', name: 'เอก รัชดา', short_code: 'EAK', group_name: 'A', handicap: '+7', coins: 290, highBreak: 61, title: '' },
      { id: 's4', name: 'นิว อ่อนนุช', short_code: 'NEW', group_name: 'B', handicap: '-7', coins: 510, highBreak: 74, title: '👑 King of Break' },
      { id: 's5', name: 'กอล์ฟ ลาดพร้าว', short_code: 'GLF', group_name: 'B', handicap: '+14', coins: 240, highBreak: 48, title: '' },
      { id: 's6', name: 'โอม พระราม 9', short_code: 'OHM', group_name: 'B', handicap: '+14', coins: 180, highBreak: 42, title: '' }
    ],
    matches: [
      { id: 'sm1', date: '2026-12-20', player1_id: 's1', player2_id: 's2', score1: 3, score2: 1, season: 'Season 1' },
      { id: 'sm2', date: '2026-12-21', player1_id: 's1', player2_id: 's3', score1: 3, score2: 0, season: 'Season 1' },
      { id: 'sm3', date: '2026-12-22', player1_id: 's2', player2_id: 's3', score1: 3, score2: 2, season: 'Season 1' },
      { id: 'sm4', date: '2026-12-23', player1_id: 's4', player2_id: 's5', score1: 3, score2: 0, season: 'Season 1' },
      { id: 'sm5', date: '2026-12-24', player1_id: 's4', player2_id: 's6', score1: 3, score2: 1, season: 'Season 1' },
      { id: 'sm6', date: '2026-12-25', player1_id: 's5', player2_id: 's6', score1: 3, score2: 2, season: 'Season 1' },
      { id: 'sm7', date: TODAY, player1_id: 's4', player2_id: 's1', score1: 3, score2: 2, season: 'Season 1' }
    ],
    specialMatches: [
      {
        id: 'ssp1',
        title: 'ศึกชิงจ่าฝูง Siam 147',
        player1: 'นิว อ่อนนุช',
        player2: 'ต้น สุขุมวิท',
        player1_id: 's4',
        player2_id: 's1',
        status: 'open',
        winnerSide: null,
        bets: [
          { id: 'sb1', supporterId: 's2', supporterName: 'บอส บางนา', side: 1, amount: 100 },
          { id: 'sb2', supporterId: 's3', supporterName: 'เอก รัชดา', side: 2, amount: 150 },
          { id: 'sb3', supporterId: 's5', supporterName: 'กอล์ฟ ลาดพร้าว', side: 1, amount: 80 }
        ]
      }
    ],
    coinLogs: [
      { id: 'scl1', time: '2026-12-26 19:10', playerId: 's2', playerName: 'บอส บางนา', delta: -100, balanceAfter: 350, reason: 'ลงคอยน์เชียร์ฝั่ง นิว อ่อนนุช', matchTitle: 'ศึกชิงจ่าฝูง Siam 147' },
      { id: 'scl2', time: '2026-12-26 19:15', playerId: 's3', playerName: 'เอก รัชดา', delta: -150, balanceAfter: 290, reason: 'ลงคอยน์เชียร์ฝั่ง ต้น สุขุมวิท', matchTitle: 'ศึกชิงจ่าฝูง Siam 147' },
      { id: 'scl3', time: '2026-12-26 19:22', playerId: 's5', playerName: 'กอล์ฟ ลาดพร้าว', delta: -80, balanceAfter: 240, reason: 'ลงคอยน์เชียร์ฝั่ง นิว อ่อนนุช', matchTitle: 'ศึกชิงจ่าฝูง Siam 147' }
    ],
    appointments: [
      { id: 'sa1', date: TODAY, playerId: 's1', playerName: 'ต้น สุขุมวิท', group: 'A', arrivalTime: '18:30', maxMatches: 2 },
      { id: 'sa2', date: TODAY, playerId: 's4', playerName: 'นิว อ่อนนุช', group: 'B', arrivalTime: '19:00', maxMatches: 3 }
    ],
    albums: [
      {
        id: 'sal1',
        date: TODAY,
        season: 'Season 1',
        player1Id: 's4',
        player2Id: 's1',
        title: 'นิว อ่อนนุช 3-2 ต้น สุขุมวิท',
        imageUrl: makeScoreboardSvg('SIAM SNOOKER CLUB', 'NEW', 3, 'TON', 2, '#061a12', '#10b981')
      }
    ],
    registrations: [
      { id: 'sreg1', name: 'พีท บางแค', phone: '089-111-2233', group: 'B', entryFee: 1000, deposit: 500, status: 'pending', date: TODAY }
    ],
    finance: {
      entryFee: 1000,
      depositFee: 500,
      prizes: [
        { id: 'spz1', rankLabel: '🏆 แชมป์อันดับ 1', amount: 3000, paid: false },
        { id: 'spz2', rankLabel: '🥈 รองแชมป์อันดับ 2', amount: 1500, paid: false },
        { id: 'spz3', rankLabel: '🥉 อันดับ 3', amount: 800, paid: false },
        { id: 'spz4', rankLabel: '🔥 High Break สูงสุด', amount: 500, paid: false }
      ],
      transactions: [
        { id: 'stx1', date: '2026-12-01', type: 'income', category: 'ค่าสมัคร', title: 'ค่าสมัครนักกีฬา 6 คน (คนละ 1,000)', amount: 6000 },
        { id: 'stx2', date: '2026-12-05', type: 'expense', category: 'อุปกรณ์/ถ้วยรางวัล', title: 'สั่งทำถ้วยรางวัล Season 1', amount: 1200 }
      ]
    },
    seasons: [
      { id: 'ssea1', name: 'Season 1', status: 'active', startDate: '2026-12-01', closeDate: '2027-02-28', minMatchPct: 90, withdrawn: [] }
    ],
    liveMatch: {
      tableNo: 'Table 1 (TV)',
      p1Name: 'นิว อ่อนนุช',
      p2Name: 'ต้น สุขุมวิท',
      p1Frames: 2,
      p2Frames: 2,
      p1Break: 46,
      p2Break: 32,
      bestOf: 5
    },
    lineBot: {
      enabled: true,
      botName: 'น้องสยาม AI Bot',
      channelConfigured: true,
      webhookUrl: '/api/webhook?league=demo-pro'
    }
  },

  // Strictly isolated data for League 2: Royal 147 Lounge
  league_royal_02: {
    players: [
      { id: 'r1', name: 'Max Sterling', short_code: 'MAX', group_name: 'A', handicap: '-14', coins: 980, highBreak: 112, title: '💯 Century Maker' },
      { id: 'r2', name: 'วิน ทองหล่อ', short_code: 'WIN', group_name: 'A', handicap: '0', coins: 740, highBreak: 88, title: '⚡ Giant Killer' },
      { id: 'r3', name: 'เจมส์ สาทร', short_code: 'JAM', group_name: 'A', handicap: '+7', coins: 620, highBreak: 79, title: '' },
      { id: 'r4', name: 'Kenji Sato', short_code: 'KEN', group_name: 'B', handicap: '-7', coins: 810, highBreak: 95, title: '🧹 Clean Sweep' },
      { id: 'r5', name: 'ภูมิ เอกมัย', short_code: 'PHM', group_name: 'B', handicap: '+14', coins: 530, highBreak: 66, title: '' },
      { id: 'r6', name: 'อาร์ต สีลม', short_code: 'ART', group_name: 'B', handicap: '+14', coins: 410, highBreak: 58, title: '' }
    ],
    matches: [
      { id: 'rm1', date: '2026-12-19', player1_id: 'r1', player2_id: 'r2', score1: 4, score2: 2, season: 'Premier 2026' },
      { id: 'rm2', date: '2026-12-20', player1_id: 'r1', player2_id: 'r3', score1: 4, score2: 0, season: 'Premier 2026' },
      { id: 'rm3', date: '2026-12-21', player1_id: 'r4', player2_id: 'r5', score1: 4, score2: 0, season: 'Premier 2026' },
      { id: 'rm4', date: '2026-12-22', player1_id: 'r4', player2_id: 'r6', score1: 4, score2: 1, season: 'Premier 2026' },
      { id: 'rm5', date: '2026-12-23', player1_id: 'r2', player2_id: 'r3', score1: 4, score2: 3, season: 'Premier 2026' },
      { id: 'rm6', date: TODAY, player1_id: 'r1', player2_id: 'r4', score1: 4, score2: 3, season: 'Premier 2026' },
      { id: 'rm7', date: TODAY, player1_id: 'r5', player2_id: 'r6', score1: 4, score2: 2, season: 'Premier 2026' }
    ],
    specialMatches: [
      {
        id: 'rsp1',
        title: 'VIP Gold Cup Showcase',
        player1: 'Max Sterling',
        player2: 'Kenji Sato',
        player1_id: 'r1',
        player2_id: 'r4',
        status: 'open',
        winnerSide: null,
        bets: [
          { id: 'rb1', supporterId: 'r2', supporterName: 'วิน ทองหล่อ', side: 1, amount: 300 },
          { id: 'rb2', supporterId: 'r3', supporterName: 'เจมส์ สาทร', side: 2, amount: 250 }
        ]
      }
    ],
    coinLogs: [
      { id: 'rcl1', time: '2026-12-26 20:05', playerId: 'r2', playerName: 'วิน ทองหล่อ', delta: -300, balanceAfter: 740, reason: 'ลงคอยน์เชียร์ฝั่ง Max Sterling', matchTitle: 'VIP Gold Cup Showcase' },
      { id: 'rcl2', time: '2026-12-26 20:12', playerId: 'r3', playerName: 'เจมส์ สาทร', delta: -250, balanceAfter: 620, reason: 'ลงคอยน์เชียร์ฝั่ง Kenji Sato', matchTitle: 'VIP Gold Cup Showcase' }
    ],
    appointments: [
      { id: 'ra1', date: TODAY, playerId: 'r1', playerName: 'Max Sterling', group: 'A', arrivalTime: '19:30', maxMatches: 2 },
      { id: 'ra2', date: TODAY, playerId: 'r4', playerName: 'Kenji Sato', group: 'B', arrivalTime: '20:00', maxMatches: 2 }
    ],
    albums: [
      {
        id: 'ral1',
        date: TODAY,
        season: 'Premier 2026',
        player1Id: 'r1',
        player2Id: 'r4',
        title: 'Max Sterling 4-3 Kenji Sato',
        imageUrl: makeScoreboardSvg('ROYAL 147 LOUNGE', 'MAX', 4, 'KENJI', 3, '#09090b', '#eab308')
      }
    ],
    registrations: [
      { id: 'rreg1', name: 'David Chen', phone: '081-999-8877', group: 'A', entryFee: 2000, deposit: 1000, status: 'approved', date: '2026-12-20' }
    ],
    finance: {
      entryFee: 2000,
      depositFee: 1000,
      prizes: [
        { id: 'rpz1', rankLabel: '👑 Champion (1st)', amount: 8000, paid: false },
        { id: 'rpz2', rankLabel: '🥈 Runner-up (2nd)', amount: 4000, paid: false },
        { id: 'rpz3', rankLabel: '💯 Century Break Bonus', amount: 1500, paid: false }
      ],
      transactions: [
        { id: 'rtx1', date: '2026-12-10', type: 'income', category: 'ค่าสมัคร', title: 'ค่าสมัคร VIP League 6 คน (คนละ 2,000)', amount: 12000 },
        { id: 'rtx2', date: '2026-12-12', type: 'income', category: 'สปอนเซอร์', title: 'ผู้สนับสนุนโต๊ะ Royal 147', amount: 5000 },
        { id: 'rtx3', date: '2026-12-15', type: 'expense', category: 'จัดงาน/ถ้วย', title: 'ป้ายแบนเนอร์และถ้วย VIP', amount: 2500 }
      ]
    },
    seasons: [
      { id: 'rsea1', name: 'Premier 2026', status: 'active', startDate: '2026-12-10', closeDate: '2027-03-31', minMatchPct: 90, withdrawn: [] }
    ],
    liveMatch: {
      tableNo: 'VIP Arena 1',
      p1Name: 'Max Sterling',
      p2Name: 'Kenji Sato',
      p1Frames: 3,
      p2Frames: 3,
      p1Break: 78,
      p2Break: 0,
      bestOf: 7
    },
    lineBot: {
      enabled: true,
      botName: 'Royal 147 Concierge Bot',
      channelConfigured: true,
      webhookUrl: '/api/webhook?league=demo-vip'
    }
  },

  // Strictly isolated data for League 4: Bangkok 32 Championship (32 Players + ~72 Matches)
  league_bkk32_04: build32LeagueData(),

  // Strictly isolated data for League 5: London 147 International (All-English 16 Players)
  league_london_en_05: buildEnglishLeagueData(),

  // Strictly isolated data for League 3: Blank New Club (empty for live setup demo)
  league_blank_03: {
    players: [],
    matches: [],
    specialMatches: [],
    coinLogs: [],
    appointments: [],
    albums: [],
    registrations: [],
    finance: {
      entryFee: 500,
      depositFee: 300,
      prizes: [],
      transactions: []
    },
    seasons: [
      { id: 'bsea1', name: 'Season 1', status: 'active', startDate: TODAY, closeDate: addDaysIso(90), minMatchPct: 90, withdrawn: [] }
    ],
    liveMatch: {
      tableNo: 'Table 1',
      p1Name: 'Player 1',
      p2Name: 'Player 2',
      p1Frames: 0,
      p2Frames: 0,
      p1Break: 0,
      p2Break: 0,
      bestOf: 5
    },
    lineBot: {
      enabled: false,
      botName: '',
      channelConfigured: false,
      webhookUrl: '/api/webhook?league=demo-new'
    }
  }
}
