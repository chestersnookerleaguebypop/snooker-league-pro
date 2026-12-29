import JSZip from 'jszip'
import { getLeagueData, listLeagues } from '../../core/dataAdapter'

function toCsv(rows, columns) {
  if (!rows || rows.length === 0) return columns.join(',') + '\n'
  const escape = (val) => {
    const s = String(val ?? '')
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const header = columns.join(',')
  const body = rows.map((r) => columns.map((c) => escape(r[c])).join(',')).join('\n')
  return '\uFEFF' + header + '\n' + body + '\n' // UTF-8 BOM for Thai Excel compatibility
}

function addLeagueToFolder(folder, league, data) {
  folder.file('league_config.json', JSON.stringify(league, null, 2))
  folder.file(
    'players.csv',
    toCsv(data.players || [], ['id', 'name', 'short_code', 'group_name', 'coins', 'highBreak', 'title'])
  )
  folder.file(
    'matches.csv',
    toCsv(data.matches || [], ['id', 'date', 'season', 'player1_id', 'player2_id', 'score1', 'score2'])
  )
  folder.file(
    'registrations.csv',
    toCsv(data.registrations || [], ['id', 'date', 'name', 'phone', 'group', 'entryFee', 'deposit', 'status'])
  )
  const finance = data.finance || { entryFee: 0, depositFee: 0, prizes: [], transactions: [] }
  folder.file(
    'finance_ledger.csv',
    toCsv(finance.transactions || [], ['id', 'date', 'type', 'category', 'title', 'amount'])
  )
  folder.file(
    'prizes.csv',
    toCsv(finance.prizes || [], ['id', 'rankLabel', 'amount', 'paid'])
  )
  folder.file('special_matches.json', JSON.stringify(data.specialMatches || [], null, 2))
  folder.file('appointments.json', JSON.stringify(data.appointments || [], null, 2))
  folder.file('seasons.json', JSON.stringify(data.seasons || [], null, 2))

  // Export embedded album images if present
  const albums = data.albums || []
  if (albums.length > 0) {
    const albFolder = folder.folder('albums')
    albums.forEach((a, idx) => {
      if (a.imageUrl && a.imageUrl.startsWith('data:image/svg+xml')) {
        const svgContent = decodeURIComponent(a.imageUrl.split(',')[1] || '')
        albFolder.file(`${idx + 1}_${a.date || 'photo'}.svg`, svgContent)
      } else if (a.imageUrl && a.imageUrl.startsWith('data:image/')) {
        const base64 = a.imageUrl.split(',')[1]
        const ext = a.imageUrl.includes('png') ? 'png' : 'jpg'
        if (base64) albFolder.file(`${idx + 1}_${a.date || 'photo'}.${ext}`, base64, { base64: true })
      }
    })
  }

  // Export attached transfer slip images if present
  const regsWithSlips = (data.registrations || []).filter((r) => r.slipUrl && r.slipUrl.startsWith('data:image/'))
  if (regsWithSlips.length > 0) {
    const slipFolder = folder.folder('slips')
    regsWithSlips.forEach((r, idx) => {
      const base64 = r.slipUrl.split(',')[1]
      const ext = r.slipUrl.includes('png') ? 'png' : 'jpg'
      const safeName = String(r.name || idx).replace(/[\\/:*?"<>|]/g, '_')
      if (base64) slipFolder.file(`${idx + 1}_${safeName}.${ext}`, base64, { base64: true })
    })
  }
}

export async function exportSingleLeagueBackupZip(league) {
  const zip = new JSZip()
  const data = getLeagueData(league.id)
  const root = zip.folder(`backup_${league.slug}`)
  addLeagueToFolder(root, league, data)

  const blob = await zip.generateAsync({ type: 'blob' })
  const dateStr = new Date().toISOString().slice(0, 10)
  const fileName = `SnookerLeaguePro_${league.slug}_${dateStr}.zip`
  triggerDownload(blob, fileName)
  return { fileName, sizeKB: Math.max(1, Math.round(blob.size / 1024)) }
}

export async function exportAllLeaguesBackupZip() {
  const zip = new JSZip()
  const leagues = listLeagues()
  leagues.forEach((league) => {
    const data = getLeagueData(league.id)
    const folder = zip.folder(league.slug)
    addLeagueToFolder(folder, league, data)
  })

  const blob = await zip.generateAsync({ type: 'blob' })
  const dateStr = new Date().toISOString().slice(0, 10)
  const fileName = `SnookerLeaguePro_ALL_LEAGUES_${dateStr}.zip`
  triggerDownload(blob, fileName)
  return { fileName, leagueCount: leagues.length, sizeKB: Math.max(1, Math.round(blob.size / 1024)) }
}

function triggerDownload(blob, fileName) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
