import * as XLSX from 'xlsx'

/**
 * Decodes a CSV ArrayBuffer cleanly as UTF-8 (handles both UTF-8 with BOM and UTF-8 without BOM),
 * with automatic fallback to Windows-874 / TIS-620 for legacy Thai Excel CSV exports.
 */
function decodeCsvBuffer(buf) {
  const bytes = new Uint8Array(buf)
  let text = new TextDecoder('utf-8', { fatal: false }).decode(bytes)
  // If UTF-8 produced replacement characters (), fall back to Thai Windows-874
  if (text.includes('\uFFFD')) {
    try {
      text = new TextDecoder('windows-874').decode(bytes)
    } catch {
      // keep utf-8 text if windows-874 is unavailable
    }
  }
  // Strip UTF-8 BOM if present
  return text.replace(/^\uFEFF/, '')
}

function pickField(row, keys) {
  for (const k of keys) {
    if (row[k] !== undefined && row[k] !== '') return row[k]
  }
  return undefined
}

/**
 * Parses an uploaded .xlsx, .xls, or .csv file into normalized player objects.
 * Supports UTF-8 (with or without BOM), Windows-874, and both Thai & English column headers.
 */
export async function parsePlayersFile(file) {
  const buf = await file.arrayBuffer()
  const isCsv =
    (file.name && file.name.toLowerCase().endsWith('.csv')) ||
    file.type === 'text/csv' ||
    file.type === 'application/csv'

  let wb
  if (isCsv) {
    const csvText = decodeCsvBuffer(buf)
    wb = XLSX.read(csvText, { type: 'string', raw: false })
  } else {
    wb = XLSX.read(buf, { type: 'array' })
  }

  const firstSheet = wb.SheetNames[0]
  if (!firstSheet) throw new Error('ไม่พบชีตข้อมูลในไฟล์')

  const rows = XLSX.utils.sheet_to_json(wb.Sheets[firstSheet], { defval: '' })
  if (!rows || rows.length === 0) throw new Error('ไม่พบแถวข้อมูลในไฟล์')

  const parsed = []
  rows.forEach((raw) => {
    // Normalize keys by trimming whitespace, BOM & lowercasing
    const row = {}
    Object.entries(raw).forEach(([k, v]) => {
      const cleanKey = String(k).replace(/^\uFEFF/, '').trim().toLowerCase()
      row[cleanKey] = v
    })

    const nameVal =
      pickField(row, ['ชื่อนักกีฬา', 'ชื่อผู้เล่น', 'นักกีฬา', 'ชื่อ', 'name', 'player', 'player_name']) ??
      Object.values(row)[0]

    const cleanName = String(nameVal || '').trim()
    if (!cleanName) return

    const groupVal = pickField(row, ['สาย', 'กลุ่ม', 'group', 'group_name', 'division'])
    const groupRaw = String(groupVal ?? '').trim().toUpperCase()
    const groupName = groupRaw
      ? groupRaw.replace(/^สาย\s*/i, '').replace(/^กลุ่ม\s*/i, '').slice(0, 8) || 'รอจับสาย'
      : 'รอจับสาย'

    const coinsVal = pickField(row, ['คอยน์', 'เหรียญ', 'coin', 'coins'])
    const coins = coinsVal !== undefined ? Math.max(0, Number(coinsVal) || 0) : 100

    const hbVal = pickField(row, ['เบรกสูงสุด', 'ไฮเบรก', 'high break', 'highbreak', 'high_break', 'hb'])
    const highBreak = hbVal !== undefined ? Math.max(0, Number(hbVal) || 0) : 0

    const codeVal = pickField(row, ['รหัส', 'ชื่อย่อ', 'code', 'short_code'])
    const shortCode = codeVal ? String(codeVal).trim().toUpperCase().slice(0, 4) : cleanName.slice(0, 3).toUpperCase()

    const hcVal = pickField(row, ['แต้มต่อ', 'handicap', 'hc'])
    const handicap = hcVal !== undefined ? String(hcVal).trim() : '0'

    const titleVal = pickField(row, ['ฉายา', 'title', 'nickname'])
    const title = titleVal !== undefined ? String(titleVal).trim() : ''

    parsed.push({
      name: cleanName,
      short_code: shortCode,
      group_name: groupName,
      handicap,
      coins,
      highBreak,
      title
    })
  })

  return parsed
}

/**
 * Downloads a ready-to-fill Excel (.xlsx) template for bulk importing players.
 */
export function downloadPlayersTemplateXlsx() {
  const sampleRows = [
    { ชื่อนักกีฬา: 'ก้อง พระราม 2', สาย: 'รอจับสาย', แต้มต่อ: '0', คอยน์: 100, เบรกสูงสุด: 45 },
    { ชื่อนักกีฬา: 'บอล ลาดพร้าว', สาย: 'รอจับสาย', แต้มต่อ: '+7', คอยน์: 100, เบรกสูงสุด: 52 },
    { ชื่อนักกีฬา: 'ตั้ม รามคำแหง', สาย: 'รอจับสาย', แต้มต่อ: '+14', คอยน์: 100, เบรกสูงสุด: 38 }
  ]
  const ws = XLSX.utils.json_to_sheet(sampleRows)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Players')
  XLSX.writeFile(wb, 'SnookerLeaguePro_Players_Template.xlsx')
}
