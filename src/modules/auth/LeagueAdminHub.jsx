import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Alert, Badge, Button, Form, Row, Col, Modal } from 'react-bootstrap'
import {
  Palette, Users, Swords, Bot, Coins, LogOut, Lock, AlertTriangle,
  Trash2, Camera, UserCheck, Calendar, Wallet, Download, Upload, Search, FileSpreadsheet, History, Edit3
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useLeague } from '../../core/leagueContext'
import { useLang } from '../../core/i18n'
import { PACKAGES, getPackageLimits } from '../../core/featureFlags'
import { exportSingleLeagueBackupZip } from '../security/backupExporter'
import { parsePlayersFile, downloadPlayersTemplateXlsx } from '../players/playerImporter'
import DatePickerInput from '../../components/DatePickerInput'
import BrandingStudio from '../branding/BrandingStudio'
import RegistrationAdminTab from '../registration/RegistrationAdminTab'
import SeasonsAdminTab from '../seasons/SeasonsAdminTab'
import FinanceAdminTab from '../finance/FinanceAdminTab'
import CoinHistoryModal from '../coins/CoinHistoryModal'
import PlayerAvatar from '../players/PlayerAvatar'
import HandicapAnalyzerModal from '../handicap/HandicapAnalyzerModal'

const COIN_REASON_PRESETS = ['โบนัสเข้าซ้อม', 'โบนัส High Break', 'แลกชั่วโมงโต๊ะ', 'แลกเครื่องดื่ม/อาหาร', 'ปรับยอดโดย Admin']
const TITLE_PRESETS = ['', '🔥 Hot Hand', '👑 King of Break', '💯 Century Maker', '🛡️ Iron Defense', '⚡ Giant Killer', '🧹 Clean Sweep']

export default function LeagueAdminHub() {
  const {
    league,
    leagueData,
    features,
    expiry,
    isAdmin,
    logoutAdmin,
    updateLeagueData,
    seasonPlayers,
    seasonMatches,
    activeSeasonObj,
    selectedSeason
  } = useLeague()
  const { t } = useLang()
  const [tab, setTab] = useState('branding')

  // Player form
  const [playerName, setPlayerName] = useState('')
  const [playerGroup, setPlayerGroup] = useState('A')
  const [playerHandicap, setPlayerHandicap] = useState('0')
  const [playerCoins, setPlayerCoins] = useState('100')
  const [playerHB, setPlayerHB] = useState('0')
  const [playerTitle, setPlayerTitle] = useState('')
  const [adminPlayerSearch, setAdminPlayerSearch] = useState('')
  const [editingPlayer, setEditingPlayer] = useState(null)
  const [showAlumniModal, setShowAlumniModal] = useState(false)
  const [alumniPickSearch, setAlumniPickSearch] = useState('')
  const [selectedAlumniIds, setSelectedAlumniIds] = useState({})
  const [showHandicapAnalyzer, setShowHandicapAnalyzer] = useState(false)

  // Match form (with explicit date + clear Player 1 / Player 2 paired frame inputs)
  const [matchDate, setMatchDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [p1Id, setP1Id] = useState('')
  const [p2Id, setP2Id] = useState('')
  const [s1, setS1] = useState('3')
  const [s2, setS2] = useState('1')

  // Manual Coin Adjust modal state
  const [coinTarget, setCoinTarget] = useState(null)
  const [coinMode, setCoinMode] = useState('add') // 'add' | 'deduct'
  const [coinDeltaAmt, setCoinDeltaAmt] = useState('50')
  const [coinReason, setCoinReason] = useState('โบนัสเข้าซ้อม')
  const [showCoinLedger, setShowCoinLedger] = useState(false)

  // LINE Bot config form
  const [botName, setBotName] = useState(leagueData?.lineBot?.botName || '')
  const [backingUp, setBackingUp] = useState(false)

  const handleDownloadBackup = async () => {
    setBackingUp(true)
    try {
      const res = await exportSingleLeagueBackupZip(league)
      toast.success(`⬇️ ดาวน์โหลด ${res.fileName} สำเร็จ (${res.sizeKB} KB)`)
    } catch {
      toast.error('สร้างไฟล์ Backup ZIP ไม่สำเร็จ')
    } finally {
      setBackingUp(false)
    }
  }

  if (!league) return null
  if (!isAdmin) return <Navigate to={`/${league.slug}/login`} replace />

  const players = seasonPlayers || []
  const matches = seasonMatches || []
  const activeSeason = activeSeasonObj || (leagueData?.seasons || []).find((s) => s.status === 'active') || (leagueData?.seasons || [])[0]
  const currentSeasonName = selectedSeason || activeSeason?.name || league.subtitle || 'Season 1'
  const maxFrames = Number(activeSeason?.maxFrames || 3)
  const frameChoices = Array.from({ length: maxFrames + 1 }, (_, i) => i)
  const locked = expiry.isExpired
  const pkg = PACKAGES[league.packageId] || PACKAGES.standard
  const limits = getPackageLimits(league.packageId)
  const atPlayerLimit = players.length >= limits.maxPlayers
  const isSingleGroup = limits.maxGroups === 1

  const playerMap = {}
  players.forEach((p) => { playerMap[p.id] = p })

  // Alumni players: exist in Master players but not in current season's roster
  const currentIdSet = new Set(players.map((p) => p.id))
  const alumniPlayers = Array.isArray(activeSeason?.roster)
    ? (leagueData?.players || []).filter((p) => !currentIdSet.has(p.id))
    : []

  const handleConfirmPullAlumni = () => {
    if (locked) return
    const chosen = alumniPlayers.filter((p) => selectedAlumniIds[p.id])
    if (chosen.length === 0) return toast.error('กรุณาเลือกนักกีฬาอย่างน้อย 1 คน')
    updateLeagueData((prev) => ({
      ...prev,
      seasons: (prev.seasons || []).map((s) =>
        s.name === currentSeasonName && Array.isArray(s.roster)
          ? {
              ...s,
              roster: [
                ...s.roster,
                ...chosen.map((p) => ({ playerId: p.id, group_name: p.group_name || 'A', handicap: p.handicap || '0' }))
              ]
            }
          : s
      )
    }))
    toast.success(`🌟 ดึงนักกีฬาเก่าเข้า ${currentSeasonName} สำเร็จ ${chosen.length} คน!`)
    setSelectedAlumniIds({})
    setAlumniPickSearch('')
    setShowAlumniModal(false)
  }

  const p1Label = playerMap[p1Id]?.name || 'นักกีฬา 1'
  const p2Label = playerMap[p2Id]?.name || 'นักกีฬา 2'

  const handleAddPlayer = (e) => {
    e.preventDefault()
    if (locked) return toast.error('ซอฟต์แวร์หมดอายุ กรุณาต่ออายุก่อนเพิ่มข้อมูล')
    if (atPlayerLimit) {
      return toast.error(`แพ็กเกจ ${pkg.name} เพิ่มนักกีฬาได้สูงสุด ${limits.maxPlayers} คน (อัปเกรดเป็น Standard เพื่อเพิ่มไม่จำกัด)`)
    }
    const clean = playerName.trim()
    if (!clean) return
    if (players.some((p) => p.name.toLowerCase() === clean.toLowerCase())) {
      return toast.error('มีชื่อนักกีฬานี้ในลีคแล้ว')
    }
    const newPlayer = {
      id: `p_${Date.now().toString(36)}`,
      name: clean,
      short_code: clean.slice(0, 3).toUpperCase(),
      group_name: isSingleGroup ? 'A' : playerGroup,
      handicap: String(playerHandicap || '0').trim(),
      coins: features.coins ? Number(playerCoins || 0) : 0,
      highBreak: Number(playerHB || 0),
      title: playerTitle.trim()
    }
    updateLeagueData((prev) => {
      const nextSeasons = (prev.seasons || []).map((s) => {
        if (s.name !== currentSeasonName || !Array.isArray(s.roster)) return s
        return {
          ...s,
          roster: [...s.roster, { playerId: newPlayer.id, group_name: newPlayer.group_name, handicap: newPlayer.handicap }]
        }
      })
      return {
        ...prev,
        players: [...(prev.players || []), newPlayer],
        seasons: nextSeasons
      }
    })
    setPlayerName('')
    setPlayerHandicap('0')
    setPlayerHB('0')
    setPlayerTitle('')
    toast.success(`เพิ่มนักกีฬา "${newPlayer.name}" เข้าลีค ${league.name} เรียบร้อย!`)
  }

  const handleSaveEditPlayer = (e) => {
    e.preventDefault()
    if (!editingPlayer || locked) return
    const cleanName = String(editingPlayer.name || '').trim()
    if (!cleanName) return toast.error('กรุณาระบุชื่อนักกีฬา')
    updateLeagueData((prev) => ({
      ...prev,
      players: (prev.players || []).map((p) =>
        p.id === editingPlayer.id
          ? {
              ...p,
              name: cleanName,
              short_code: String(editingPlayer.short_code || cleanName.slice(0, 3)).trim().toUpperCase().slice(0, 4),
              group_name: editingPlayer.group_name || 'รอจับสาย',
              handicap: String(editingPlayer.handicap || '0').trim(),
              highBreak: Math.max(0, Number(editingPlayer.highBreak || 0)),
              title: String(editingPlayer.title || '').trim(),
              avatarUrl: editingPlayer.avatarUrl || ''
            }
          : p
      ),
      seasons: (prev.seasons || []).map((s) => {
        if (s.name !== currentSeasonName || !Array.isArray(s.roster)) return s
        return {
          ...s,
          roster: s.roster.map((r) =>
            r.playerId === editingPlayer.id
              ? { ...r, group_name: editingPlayer.group_name || 'รอจับสาย', handicap: String(editingPlayer.handicap || '0').trim() }
              : r
          )
        }
      })
    }))
    toast.success(`บันทึกข้อมูล "${cleanName}" เรียบร้อย!`)
    setEditingPlayer(null)
  }

  const handlePlayerAvatarUpload = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !editingPlayer) return
    if (file.size > 8 * 1024 * 1024) return toast.error('ไฟล์รูปต้นฉบับต้องไม่เกิน 8 MB')

    // Auto-resize & compress to 160x160 JPEG (~5-8 KB) so 32-64 players load instantaneously!
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const size = 160
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        // Center-crop square
        const minSide = Math.min(img.width, img.height)
        const sx = (img.width - minSide) / 2
        const sy = (img.height - minSide) / 2
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size)
        const compressed = canvas.toDataURL('image/jpeg', 0.8)
        const kb = Math.max(1, Math.round((compressed.length * 0.75) / 1024))
        setEditingPlayer((prev) => (prev ? { ...prev, avatarUrl: compressed } : prev))
        toast.success(`ย่อรูปอัตโนมัติเหลือ ${kb} KB แล้ว — กด "บันทึกข้อมูล" เพื่อยืนยัน`)
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  }

  const handleUpdatePlayerHandicap = (id, nextHc) => {
    if (locked) return
    updateLeagueData((prev) => ({
      ...prev,
      players: (prev.players || []).map((p) => (p.id === id ? { ...p, handicap: nextHc } : p)),
      seasons: (prev.seasons || []).map((s) =>
        s.name === currentSeasonName && Array.isArray(s.roster)
          ? { ...s, roster: s.roster.map((r) => (r.playerId === id ? { ...r, handicap: nextHc } : r)) }
          : s
      )
    }))
    toast.success(`อัปเดตแต้มต่อเป็น "${nextHc}" เรียบร้อย`)
  }

  const handleImportPlayersFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (locked) return toast.error('ซอฟต์แวร์หมดอายุ กรุณาต่ออายุก่อนนำเข้าข้อมูล')
    try {
      const imported = await parsePlayersFile(file)
      const existingNames = new Set(players.map((p) => p.name.trim().toLowerCase()))
      const toAdd = []
      let skipped = 0
      imported.forEach((row, idx) => {
        const key = row.name.trim().toLowerCase()
        if (existingNames.has(key)) {
          skipped += 1
          return
        }
        existingNames.add(key)
        toAdd.push({
          ...row,
          id: `p_imp_${Date.now().toString(36)}_${idx}`,
          coins: features.coins ? row.coins : 0
        })
      })
      if (toAdd.length === 0) {
        return toast.error(`ไม่พบรายชื่อใหม่ (ซ้ำทั้งหมด ${skipped} คน)`)
      }
      updateLeagueData((prev) => ({
        ...prev,
        players: [...(prev.players || []), ...toAdd],
        seasons: (prev.seasons || []).map((s) =>
          s.name === currentSeasonName && Array.isArray(s.roster)
            ? {
                ...s,
                roster: [
                  ...s.roster,
                  ...toAdd.map((p) => ({ playerId: p.id, group_name: p.group_name, handicap: p.handicap || '0' }))
                ]
              }
            : s
        )
      }))
      toast.success(`📥 นำเข้านักกีฬาสำเร็จ ${toAdd.length} คน${skipped > 0 ? ` (ข้ามชื่อซ้ำ ${skipped} คน)` : ''}!`)
    } catch (err) {
      toast.error('นำเข้าไฟล์ไม่สำเร็จ: ' + (err.message || 'รูปแบบไฟล์ไม่ถูกต้อง'))
    }
  }

  const handleDeletePlayer = (id, name) => {
    if (locked) return
    const hasRoster = Array.isArray(activeSeason?.roster)
    if (!window.confirm(hasRoster ? `นำ "${name}" ออกจาก ${currentSeasonName} ใช่หรือไม่? (ประวัติซีซั่นเก่ายังคงอยู่)` : `ลบนักกีฬา "${name}" ออกจากลีคนี้ใช่หรือไม่?`)) return
    updateLeagueData((prev) => ({
      ...prev,
      players: hasRoster ? prev.players : (prev.players || []).filter((p) => p.id !== id),
      seasons: hasRoster
        ? (prev.seasons || []).map((s) =>
            s.name === currentSeasonName && Array.isArray(s.roster)
              ? { ...s, roster: s.roster.filter((r) => r.playerId !== id) }
              : s
          )
        : prev.seasons
    }))
    toast.success(hasRoster ? `นำ ${name} ออกจาก ${currentSeasonName} เรียบร้อย` : `ลบ ${name} เรียบร้อย`)
  }

  const handleManualCoinAdjust = (e) => {
    e.preventDefault()
    if (!coinTarget || locked) return
    const amt = Math.max(1, Number(coinDeltaAmt || 0))
    const delta = coinMode === 'add' ? amt : -amt
    const curBal = Number(coinTarget.coins || 0)
    if (coinMode === 'deduct' && curBal < amt) {
      return toast.error(`คอยน์ของ ${coinTarget.name} ไม่พอหัก (คงเหลือ ${curBal})`)
    }
    const nextBal = curBal + delta
    const now = new Date()
    const stamp = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`
    const logEntry = {
      id: `cl_adm_${Date.now().toString(36)}`,
      time: stamp,
      playerId: coinTarget.id,
      playerName: coinTarget.name,
      delta,
      balanceAfter: nextBal,
      reason: coinReason.trim() || (coinMode === 'add' ? 'Admin แจกคอยน์' : 'Admin หัก/แลกคอยน์'),
      matchTitle: 'Admin ปรับยอดคอยน์'
    }

    updateLeagueData((prev) => ({
      ...prev,
      players: (prev.players || []).map((p) =>
        p.id === coinTarget.id ? { ...p, coins: nextBal } : p
      ),
      coinLogs: [logEntry, ...(prev.coinLogs || [])].slice(0, 200)
    }))
    toast.success(`${coinMode === 'add' ? '➕ แจก' : '➖ หัก'} ${amt} Coins ให้ ${coinTarget.name} เรียบร้อย (คงเหลือ ${nextBal})`)
    setCoinTarget(null)
  }

  const handleAddMatch = (e) => {
    e.preventDefault()
    if (locked) return toast.error('ซอฟต์แวร์หมดอายุ กรุณาต่ออายุก่อนบันทึกผล')
    if (!p1Id || !p2Id || p1Id === p2Id) {
      return toast.error('กรุณาเลือกนักกีฬา 2 คนที่ไม่ซ้ำกัน')
    }
    const newMatch = {
      id: `m_${Date.now().toString(36)}`,
      date: matchDate || new Date().toISOString().slice(0, 10),
      player1_id: p1Id,
      player2_id: p2Id,
      score1: Number(s1),
      score2: Number(s2),
      season: currentSeasonName
    }
    updateLeagueData((prev) => ({
      ...prev,
      matches: [...(prev.matches || []), newMatch]
    }))
    toast.success(`บันทึกผล ${p1Label} ${s1}-${s2} ${p2Label} เรียบร้อย!`)
  }

  const handleDeleteMatch = (id) => {
    if (locked) return
    if (!window.confirm('ลบผลการแข่งขันนี้ใช่หรือไม่?')) return
    updateLeagueData((prev) => ({
      ...prev,
      matches: (prev.matches || []).filter((m) => m.id !== id)
    }))
    toast.success('ลบแมตช์เรียบร้อย ตารางคะแนนคำนวณใหม่แล้ว')
  }

  const handleSimulateOcr = () => {
    if (!features.aiOcr) return toast.error('AI OCR เฉพาะแพ็กเกจ Advance')
    if (players.length < 2) return toast.error('ต้องมีนักกีฬาอย่างน้อย 2 คนในลีคก่อน')
    setP1Id(players[0].id)
    setP2Id(players[1].id)
    setS1('3')
    setS2('2')
    toast.success('📷 AI OCR อ่านกระดานคะแนนสำเร็จ! เติมสกอร์ 3 - 2 ให้เรียบร้อย')
  }

  const handleSaveBot = (e) => {
    e.preventDefault()
    if (locked) return
    updateLeagueData((prev) => ({
      ...prev,
      lineBot: {
        ...(prev.lineBot || {}),
        enabled: true,
        botName: botName.trim() || `${league.name} AI Bot`,
        webhookUrl: `/api/webhook?league=${league.slug}`
      }
    }))
    toast.success('บันทึกการตั้งค่า LINE Bot ของลีคเรียบร้อย!')
  }

  // Note: Security Logs are intentionally excluded from Club Admin — Super Admin ONLY!
  const tabs = [
    { id: 'branding', label: t('branding'), icon: <Palette size={15} />, enabled: true },
    { id: 'players', label: `${t('players')} (${players.length})`, icon: <Users size={15} />, enabled: true },
    { id: 'matches', label: `${t('matches')} (${matches.length})`, icon: <Swords size={15} />, enabled: true },
    { id: 'seasons', label: t('seasons'), icon: <Calendar size={15} />, enabled: true },
    { id: 'finance', label: '💰 การเงิน', icon: <Wallet size={15} />, enabled: features.finance, hiddenWhenOff: true },
    { id: 'registrations', label: t('registrations'), icon: <UserCheck size={15} />, enabled: features.registration, lockLabel: 'Pro+' },
    { id: 'linebot', label: t('lineBot'), icon: <Bot size={15} />, enabled: features.lineBot, lockLabel: 'Pro+' },
    { id: 'coins', label: 'คอยน์ & แมตช์พิเศษ', icon: <Coins size={15} />, enabled: features.coins, hiddenWhenOff: true }
  ].filter((item) => !item.hiddenWhenOff || item.enabled)

  return (
    <div className="d-flex flex-column gap-3">
      {/* ADMIN-ONLY EXPIRY NOTICE (Never shown to regular players!) */}
      {expiry.isExpired && (
        <Alert variant="danger" className="mb-0 d-flex align-items-start gap-2">
          <AlertTriangle size={22} className="flex-shrink-0 mt-1" />
          <div>
            <div className="fw-bold">{t('expiredAdminTitle')}</div>
            <div className="small">{t('expiredAdminDesc')}</div>
          </div>
        </Alert>
      )}
      {expiry.isExpiringSoon && (
        <Alert variant="warning" className="mb-0 small">
          ⏳ <strong>แจ้งเตือนเฉพาะ Admin:</strong> แพ็กเกจของคุณใกล้หมดอายุ ({expiry.statusBadge}) — กรุณาติดต่อต่ออายุเพื่อใช้งานต่อเนื่อง
        </Alert>
      )}

      {/* Admin Header */}
      <div className="slp-card p-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
        <div>
          <div className="fw-bold d-flex align-items-center gap-2">
            <span>⚙️ ศูนย์จัดการ Admin: {league.name}</span>
            <Badge style={{ backgroundColor: pkg.color, color: '#09090b' }}>{pkg.name}</Badge>
          </div>
          <div className="small slp-muted">
            สถานะสัญญา: {expiry.statusBadge} • ข้อมูลแยกอิสระ 100% (ID: {league.id})
          </div>
        </div>
        <div className="d-flex align-items-center gap-2">
          {features.backup && (
            <Button
              size="sm"
              variant="outline-warning"
              disabled={backingUp}
              className="d-inline-flex align-items-center gap-1"
              onClick={handleDownloadBackup}
            >
              <Download size={14} /> {backingUp ? 'กำลังสร้าง ZIP...' : 'Backup ZIP'}
            </Button>
          )}
          <Button size="sm" variant="outline-danger" className="d-inline-flex align-items-center gap-1" onClick={logoutAdmin}>
            <LogOut size={14} /> {t('logout')}
          </Button>
        </div>
      </div>

      {/* Wrapped Admin Navigation Tabs (never clips or overflows off-screen on mobile/desktop) */}
      <div className="d-flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`slp-tab-pill ${tab === item.id ? 'active' : ''}`}
            onClick={() => setTab(item.id)}
          >
            {item.icon}
            <span>{item.label}</span>
            {!item.enabled && item.lockLabel && <Lock size={12} />}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'branding' && <BrandingStudio />}

      {tab === 'players' && (
        <div className="slp-card p-3 p-md-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
            <div>
              <h5 className="fw-bold mb-0">
                👥 จัดการรายชื่อนักกีฬา ({players.length}
                {limits.maxPlayers < 999 ? ` / ${limits.maxPlayers}` : ''} คน)
              </h5>
              {limits.maxPlayers < 999 && (
                <div className="small slp-muted">
                  แพ็กเกจ Free: สูงสุด {limits.maxPlayers} คน • {limits.maxGroups} สาย (สาย A เท่านั้น)
                </div>
              )}
            </div>
            <div className="d-flex flex-wrap gap-2">
              {features.handicapAnalyzer ? (
                <Button
                  size="sm"
                  variant="outline-info"
                  className="d-inline-flex align-items-center gap-1"
                  onClick={() => setShowHandicapAnalyzer(true)}
                >
                  📊 วิเคราะห์แต้มต่อ
                </Button>
              ) : (
                <Badge bg="secondary" className="py-2 px-2 d-inline-flex align-items-center gap-1">
                  <Lock size={12} /> วิเคราะห์แต้มต่อ (Pro+)
                </Badge>
              )}
              {alumniPlayers.length > 0 && (
                <Button
                  size="sm"
                  variant="outline-warning"
                  disabled={locked}
                  className="d-inline-flex align-items-center gap-1"
                  onClick={() => {
                    setSelectedAlumniIds({})
                    setAlumniPickSearch('')
                    setShowAlumniModal(true)
                  }}
                >
                  🌟 ดึงนักกีฬาเก่า ({alumniPlayers.length})
                </Button>
              )}
              {features.bulkImport ? (
                <>
                  <Button
                    size="sm"
                    className="slp-btn-outline d-inline-flex align-items-center gap-1"
                    onClick={downloadPlayersTemplateXlsx}
                  >
                    <FileSpreadsheet size={14} /> ไฟล์ตัวอย่าง (.xlsx)
                  </Button>
                  <label
                    className={`btn btn-sm slp-btn-primary mb-0 d-inline-flex align-items-center gap-1 ${locked ? 'disabled' : ''}`}
                    style={{ cursor: locked ? 'not-allowed' : 'pointer' }}
                  >
                    <Upload size={14} /> นำเข้า Excel / CSV
                    <input
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      hidden
                      disabled={locked}
                      onChange={handleImportPlayersFile}
                    />
                  </label>
                </>
              ) : (
                <Badge bg="secondary" className="py-2 px-2 d-inline-flex align-items-center gap-1">
                  <Lock size={12} /> นำเข้า Excel/CSV (Standard+)
                </Badge>
              )}
            </div>
          </div>

          {atPlayerLimit && (
            <Alert variant="warning" className="py-2 small mb-3">
              🔒 ครบโควตาแพ็กเกจ <strong>{pkg.name} ({limits.maxPlayers} คน)</strong> แล้ว — อัปเกรดเป็นแพ็กเกจ <strong>Standard</strong> เพื่อเพิ่มนักกีฬาไม่จำกัดและแบ่งหลายสาย (A–D)
            </Alert>
          )}

          <Form onSubmit={handleAddPlayer} className="mb-3">
            <Row className="g-2 align-items-end">
              <Col xs={12} sm={3}>
                <Form.Label className="small fw-semibold">ชื่อนักกีฬา</Form.Label>
                <Form.Control className="slp-input" placeholder="เช่น ต้น รัชดา" value={playerName} onChange={(e) => setPlayerName(e.target.value)} disabled={locked} required />
              </Col>
              <Col xs={6} sm={2}>
                <Form.Label className="small fw-semibold">สาย</Form.Label>
                <Form.Select className="slp-select" value={isSingleGroup ? 'A' : playerGroup} onChange={(e) => setPlayerGroup(e.target.value)} disabled={locked || isSingleGroup}>
                  {!isSingleGroup && <option value="รอจับสาย">รอจับสาย</option>}
                  <option value="A">สาย A</option>
                  {!isSingleGroup && <option value="B">สาย B</option>}
                  {!isSingleGroup && <option value="C">สาย C</option>}
                  {!isSingleGroup && <option value="D">สาย D</option>}
                </Form.Select>
              </Col>
              <Col xs={6} sm={2}>
                <Form.Label className="small fw-semibold">🎯 แต้มต่อ</Form.Label>
                <Form.Control className="slp-input" placeholder="เช่น 0, +7, +14" value={playerHandicap} onChange={(e) => setPlayerHandicap(e.target.value)} disabled={locked} />
              </Col>
              <Col xs={6} sm={1}>
                <Form.Label className="small fw-semibold">HB</Form.Label>
                <Form.Control type="number" className="slp-input" value={playerHB} onChange={(e) => setPlayerHB(e.target.value)} disabled={locked} />
              </Col>
              <Col xs={12} sm={3}>
                <Form.Label className="small fw-semibold">🏅 ฉายา (ไม่บังคับ)</Form.Label>
                <Form.Control className="slp-input" placeholder="เช่น 🔥 Hot Hand" value={playerTitle} onChange={(e) => setPlayerTitle(e.target.value)} disabled={locked} />
              </Col>
              {features.coins && (
                <Col xs={6} sm={2}>
                  <Form.Label className="small fw-semibold">คอยน์</Form.Label>
                  <Form.Control type="number" className="slp-input" value={playerCoins} onChange={(e) => setPlayerCoins(e.target.value)} disabled={locked} />
                </Col>
              )}
              <Col xs={features.coins ? 6 : 12} sm={2}>
                <Button type="submit" className="slp-btn-primary w-100" disabled={locked || atPlayerLimit}>+ เพิ่มคน</Button>
              </Col>
            </Row>
          </Form>

          {players.length > 0 && (
            <div className="position-relative mb-3" style={{ maxWidth: 320 }}>
              <Search size={14} className="slp-muted position-absolute" style={{ left: 10, top: '50%', transform: 'translateY(-50%)' }} />
              <Form.Control
                size="sm"
                className="slp-input ps-4"
                placeholder="ค้นหาชื่อนักกีฬา หรือสาย..."
                value={adminPlayerSearch}
                onChange={(e) => setAdminPlayerSearch(e.target.value)}
              />
            </div>
          )}

          {players.length === 0 ? (
            <div className="small slp-muted text-center py-3">ยังไม่มีนักกีฬาในลีคนี้ — ลองเพิ่มคนแรก หรือกด "นำเข้า Excel / CSV" ด้านบนได้เลยครับ</div>
          ) : (
            <div className="d-flex flex-column gap-2">
              {players
                .filter((p) => {
                  const q = adminPlayerSearch.trim().toLowerCase()
                  if (!q) return true
                  return (p.name || '').toLowerCase().includes(q) || (p.group_name || '').toLowerCase().includes(q)
                })
                .map((p) => (
                <div key={p.id} className="slp-card-alt p-2 px-3 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2">
                  <div className="d-flex justify-content-between align-items-center gap-2">
                    <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
                      <PlayerAvatar avatarUrl={p.avatarUrl} name={p.name} size={30} showPhoto={features.playerAvatar} />
                      <div style={{ minWidth: 0 }}>
                        <strong className="me-1">{p.name}</strong>
                        <Badge bg="secondary">{p.group_name === 'รอจับสาย' ? 'รอจับสาย' : `สาย ${p.group_name}`}</Badge>{' '}
                        <span className="small slp-muted">HB {p.highBreak || 0}</span>
                        {p.title && <span className="small slp-accent-text ms-2">{p.title}</span>}
                      </div>
                    </div>
                    <div className="d-flex gap-1 d-md-none flex-shrink-0">
                      <Button size="sm" variant="outline-info" className="py-0 px-2" disabled={locked} onClick={() => setEditingPlayer({ ...p })}>
                        <Edit3 size={13} />
                      </Button>
                      <Button size="sm" variant="outline-danger" className="py-0 px-2" disabled={locked} onClick={() => handleDeletePlayer(p.id, p.name)}>
                        <Trash2 size={13} />
                      </Button>
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between justify-content-md-end gap-2 flex-wrap">
                    <Form.Select
                      size="sm"
                      className="slp-select py-0"
                      style={{ width: 112, fontSize: '0.75rem', height: 28 }}
                      disabled={locked}
                      value={p.handicap || '0'}
                      onChange={(e) => handleUpdatePlayerHandicap(p.id, e.target.value)}
                      title="แต้มต่อประจำตัว"
                    >
                      <option value="0">🎯 เสมอ (0)</option>
                      <option value="+7">🎯 +7 แต้ม</option>
                      <option value="+14">🎯 +14 แต้ม</option>
                      <option value="+21">🎯 +21 แต้ม</option>
                      <option value="+28">🎯 +28 แต้ม</option>
                      <option value="-7">🎯 -7 แต้ม</option>
                      <option value="-14">🎯 -14 แต้ม</option>
                    </Form.Select>
                    {features.coins && (
                      <div className="d-flex align-items-center gap-2">
                        <span className="slp-accent-text fw-bold small text-nowrap">🪙 {p.coins}</span>
                        <Button
                          size="sm"
                          variant="outline-warning"
                          className="py-0 px-2 small text-nowrap"
                          disabled={locked}
                          title="แจก / หัก / แลกคอยน์"
                          onClick={() => {
                            setCoinTarget(p)
                            setCoinMode('add')
                            setCoinDeltaAmt('50')
                            setCoinReason('โบนัสเข้าซ้อม')
                          }}
                        >
                          ± คอยน์
                        </Button>
                      </div>
                    )}
                    <Button size="sm" variant="outline-info" className="py-0 px-2 d-none d-md-inline-flex" disabled={locked} title="แก้ไขข้อมูลนักกีฬา" onClick={() => setEditingPlayer({ ...p })}>
                      <Edit3 size={13} />
                    </Button>
                    <Button size="sm" variant="outline-danger" className="py-0 px-2 d-none d-md-inline-flex" disabled={locked} onClick={() => handleDeletePlayer(p.id, p.name)}>
                      <Trash2 size={13} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'matches' && (
        <div className="slp-card p-3 p-md-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
            <h5 className="fw-bold mb-0">⚔️ บันทึกผลการแข่งขัน ({matches.length} แมตช์)</h5>
            <Button
              size="sm"
              className={features.aiOcr ? 'slp-btn-primary d-inline-flex align-items-center gap-1' : 'slp-btn-outline d-inline-flex align-items-center gap-1'}
              disabled={locked}
              onClick={handleSimulateOcr}
            >
              <Camera size={14} /> {features.aiOcr ? '📷 AI สแกนกระดาน (OCR)' : '🔒 AI OCR (Advance)'}
            </Button>
          </div>

          {/* Redesigned Mobile-First Match Form: Clearly pairs each Player with their own Frame box! */}
          <Form onSubmit={handleAddMatch} className="mb-4 d-flex flex-column gap-3">
            <Row className="g-2 align-items-end">
              <Col xs={12} sm={5} md={4}>
                <Form.Label className="small fw-semibold">📅 วันที่แข่งขัน</Form.Label>
                <DatePickerInput value={matchDate} onChange={setMatchDate} disabled={locked} />
              </Col>
              <Col xs={12} sm={7} md={8}>
                <div className="small slp-muted">
                  กติกาปัจจุบัน: <Badge bg="info" text="dark">0–{maxFrames} เฟรม</Badge>{' '}
                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 ms-1 text-decoration-none slp-primary-text"
                    onClick={() => setTab('seasons')}
                  >
                    (เปลี่ยนจำนวนเฟรม)
                  </button>
                </div>
              </Col>
            </Row>

            <Row className="g-2 align-items-stretch">
              {/* Player 1 Card */}
              <Col xs={12} md={5}>
                <div className="slp-card-alt p-3 h-100" style={{ borderLeft: '3px solid var(--slp-primary)' }}>
                  <div className="small fw-bold slp-primary-text mb-2">ฝั่งที่ 1 (Player 1)</div>
                  <Row className="g-2 align-items-end">
                    <Col xs={8}>
                      <Form.Label className="small mb-1">ชื่อนักกีฬา 1</Form.Label>
                      <Form.Select className="slp-select" value={p1Id} onChange={(e) => setP1Id(e.target.value)} disabled={locked}>
                        <option value="">-- เลือกนักกีฬา 1 --</option>
                        {players.map((p) => <option key={p.id} value={p.id}>{p.name} (สาย {p.group_name})</option>)}
                      </Form.Select>
                    </Col>
                    <Col xs={4}>
                      <Form.Label className="small mb-1 fw-bold slp-primary-text text-truncate d-block">
                        เฟรม ({p1Label})
                      </Form.Label>
                      <Form.Select
                        className="slp-select text-center fw-bold fs-5"
                        value={Math.min(Number(s1), maxFrames)}
                        onChange={(e) => setS1(e.target.value)}
                        disabled={locked}
                      >
                        {frameChoices.map((n) => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                      </Form.Select>
                    </Col>
                  </Row>
                </div>
              </Col>

              {/* VS Divider */}
              <Col xs={12} md={2} className="d-flex align-items-center justify-content-center py-1">
                <Badge bg="dark" className="px-3 py-2 fs-6 slp-accent-text">VS</Badge>
              </Col>

              {/* Player 2 Card */}
              <Col xs={12} md={5}>
                <div className="slp-card-alt p-3 h-100" style={{ borderLeft: '3px solid var(--slp-accent)' }}>
                  <div className="small fw-bold slp-accent-text mb-2">ฝั่งที่ 2 (Player 2)</div>
                  <Row className="g-2 align-items-end">
                    <Col xs={8}>
                      <Form.Label className="small mb-1">ชื่อนักกีฬา 2</Form.Label>
                      <Form.Select className="slp-select" value={p2Id} onChange={(e) => setP2Id(e.target.value)} disabled={locked}>
                        <option value="">-- เลือกนักกีฬา 2 --</option>
                        {players.map((p) => <option key={p.id} value={p.id}>{p.name} (สาย {p.group_name})</option>)}
                      </Form.Select>
                    </Col>
                    <Col xs={4}>
                      <Form.Label className="small mb-1 fw-bold slp-accent-text text-truncate d-block">
                        เฟรม ({p2Label})
                      </Form.Label>
                      <Form.Select
                        className="slp-select text-center fw-bold fs-5"
                        value={Math.min(Number(s2), maxFrames)}
                        onChange={(e) => setS2(e.target.value)}
                        disabled={locked}
                      >
                        {frameChoices.map((n) => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                      </Form.Select>
                    </Col>
                  </Row>
                </div>
              </Col>
            </Row>

            <div className="d-flex justify-content-end">
              <Button type="submit" className="slp-btn-primary px-4 py-2 w-100 w-md-auto" disabled={locked}>
                ✅ บันทึกผล: {p1Label} ({s1}) - ({s2}) {p2Label}
              </Button>
            </div>
          </Form>

          <div className="d-flex flex-column gap-2">
            {[...matches].reverse().map((m) => (
              <div key={m.id} className="slp-card-alt px-3 py-2 d-flex justify-content-between align-items-center gap-2 small">
                <div>
                  <span className="slp-muted me-2">{m.date}</span>
                  <strong>{playerMap[m.player1_id]?.name || m.player1_id}</strong>{' '}
                  <Badge bg="info" text="dark" className="mx-1">{m.score1} - {m.score2}</Badge>{' '}
                  <strong>{playerMap[m.player2_id]?.name || m.player2_id}</strong>
                  {m.handicap && <Badge bg="warning" text="dark" className="ms-2">🎯 {m.handicap}</Badge>}
                </div>
                <Button size="sm" variant="outline-danger" className="py-0 px-2" disabled={locked} onClick={() => handleDeleteMatch(m.id)}>
                  <Trash2 size={13} />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'seasons' && <SeasonsAdminTab />}
      {tab === 'finance' && features.finance && <FinanceAdminTab />}
      {tab === 'registrations' && <RegistrationAdminTab />}

      {tab === 'linebot' && (
        <div className="slp-card p-3 p-md-4">
          <h5 className="fw-bold mb-2">🤖 ตั้งค่า AI LINE Bot แยกร้าน</h5>
          {!features.lineBot ? (
            <Alert variant="secondary" className="mb-0 small">
              🔒 ฟีเจอร์ AI LINE Bot พร้อมใช้งานในแพ็กเกจ <strong>Pro</strong> และ <strong>Advance</strong>
            </Alert>
          ) : (
            <Form onSubmit={handleSaveBot} className="d-flex flex-column gap-3">
              <div className="slp-card-alt p-3 small">
                <div className="fw-bold mb-1">Webhook URL เฉพาะลีคนี้ (แยกขาดจากร้านอื่น 100%):</div>
                <code className="slp-primary-text">/api/webhook?league={league.slug}</code>
              </div>
              <Row className="g-2 align-items-end">
                <Col xs={12} sm={8}>
                  <Form.Label className="small fw-semibold">ชื่อบอทประจำโต๊ะ</Form.Label>
                  <Form.Control className="slp-input" value={botName} onChange={(e) => setBotName(e.target.value)} disabled={locked} placeholder="เช่น น้องสยาม AI Bot" />
                </Col>
                <Col xs={12} sm={4}>
                  <Button type="submit" className="slp-btn-primary w-100" disabled={locked}>บันทึกการตั้งค่าบอท</Button>
                </Col>
              </Row>
            </Form>
          )}
        </div>
      )}

      {tab === 'coins' && features.coins && (
        <div className="slp-card p-3 p-md-4 d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <h5 className="fw-bold mb-1">🪙 จัดการระบบคอยน์ &amp; แมตช์พิเศษ</h5>
            <p className="small slp-muted mb-0">
              ปรับ/แจก/แลกคอยน์รายคนได้ที่ปุ่ม <strong>± คอยน์</strong> ในแท็บ <strong>นักกีฬา</strong> หรือสร้างแมตช์พิเศษที่เมนู <strong>แมตช์พิเศษ</strong> ด้านบนครับ
            </p>
          </div>
          <Button size="sm" className="slp-btn-primary d-inline-flex align-items-center gap-1" onClick={() => setShowCoinLedger(true)}>
            <History size={14} /> ดู Coin Ledger ทั้งหมด
          </Button>
        </div>
      )}

      {/* Real-Time Handicap Analyzer Modal (Pro+) */}
      {features.handicapAnalyzer && (
        <HandicapAnalyzerModal
          show={showHandicapAnalyzer}
          onHide={() => setShowHandicapAnalyzer(false)}
        />
      )}

      {/* Pull Alumni / Comeback Players Modal */}
      <Modal show={showAlumniModal} onHide={() => setShowAlumniModal(false)} centered scrollable>
        <Modal.Header closeButton style={{ background: 'var(--slp-surface)', color: 'var(--slp-text)', borderColor: 'var(--slp-border)' }}>
          <Modal.Title className="fs-6 fw-bold">🌟 ดึงนักกีฬาเก่าเข้า {currentSeasonName}</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ background: 'var(--slp-bg)', color: 'var(--slp-text)' }} className="d-flex flex-column gap-2">
          <div className="small slp-muted">
            เลือกนักกีฬาที่เคยแข่งในซีซั่นก่อนๆ เพื่อดึงเข้า <strong>{currentSeasonName}</strong> โดยประวัติเดิมและรูปโปรไฟล์จะเชื่อมเป็นคนเดิมอัตโนมัติ
          </div>
          <Form.Control
            size="sm"
            className="slp-input"
            placeholder="🔍 ค้นหาชื่อนักกีฬาเก่า..."
            value={alumniPickSearch}
            onChange={(e) => setAlumniPickSearch(e.target.value)}
          />
          <div className="d-flex flex-column gap-1 mt-1" style={{ maxHeight: 320, overflowY: 'auto' }}>
            {alumniPlayers
              .filter((p) => {
                const q = alumniPickSearch.trim().toLowerCase()
                return !q || (p.name || '').toLowerCase().includes(q)
              })
              .map((p) => {
                const checked = Boolean(selectedAlumniIds[p.id])
                return (
                  <div
                    key={p.id}
                    className="p-2 rounded d-flex justify-content-between align-items-center"
                    style={{
                      background: checked ? 'rgba(250, 204, 21, 0.12)' : 'var(--slp-surface-alt)',
                      border: `1px solid ${checked ? 'rgba(250, 204, 21, 0.45)' : 'var(--slp-border)'}`
                    }}
                  >
                    <Form.Check
                      type="checkbox"
                      id={`pull-alumni-${p.id}`}
                      checked={checked}
                      onChange={(e) => setSelectedAlumniIds((prev) => ({ ...prev, [p.id]: e.target.checked }))}
                      label={
                        <span className="small">
                          <strong>{p.name}</strong>{' '}
                          <Badge bg="secondary" style={{ fontSize: '0.68rem' }}>สาย {p.group_name}</Badge>{' '}
                          <span className="slp-muted" style={{ fontSize: '0.72rem' }}>แต้มต่อ {p.handicap || '0'}</span>
                        </span>
                      }
                    />
                  </div>
                )
              })}
          </div>
        </Modal.Body>
        <Modal.Footer style={{ background: 'var(--slp-surface)', borderColor: 'var(--slp-border)' }}>
          <Button variant="outline-secondary" onClick={() => setShowAlumniModal(false)}>ยกเลิก</Button>
          <Button className="slp-btn-primary" onClick={handleConfirmPullAlumni}>
            + ดึงเข้า {currentSeasonName} ({Object.values(selectedAlumniIds).filter(Boolean).length} คน)
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Player Modal (Admin) */}
      <Modal show={Boolean(editingPlayer)} onHide={() => setEditingPlayer(null)} centered>
        <Modal.Header closeButton style={{ background: 'var(--slp-surface)', color: 'var(--slp-text)', borderColor: 'var(--slp-border)' }}>
          <Modal.Title className="fs-6 fw-bold">✏️ แก้ไขข้อมูลนักกีฬา</Modal.Title>
        </Modal.Header>
        {editingPlayer && (
          <Form onSubmit={handleSaveEditPlayer}>
            <Modal.Body style={{ background: 'var(--slp-bg)', color: 'var(--slp-text)' }} className="d-flex flex-column gap-3">
              {/* Player Profile Photo Upload (Pro+ or Add-on) */}
              <div className="slp-card-alt p-2 px-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2">
                  <PlayerAvatar avatarUrl={editingPlayer.avatarUrl} name={editingPlayer.name} size={46} showPhoto={features.playerAvatar} />
                  <div>
                    <div className="small fw-bold">📸 รูปโปรไฟล์นักกีฬา</div>
                    <div style={{ fontSize: '0.72rem' }} className="slp-muted">
                      {features.playerAvatar ? 'แสดงที่ตารางคะแนน, หน้าประวัติ และการ์ดนักกีฬา PNG' : '🔒 เริ่มต้นแพ็กเกจ Pro ขึ้นไป (หรือซื้อ Add-on)'}
                    </div>
                  </div>
                </div>
                {features.playerAvatar ? (
                  <div className="d-flex gap-1">
                    <label className="btn btn-sm slp-btn-primary mb-0 py-1 px-2" style={{ cursor: 'pointer', fontSize: '0.76rem' }}>
                      <Upload size={12} className="me-1" /> {editingPlayer.avatarUrl ? 'เปลี่ยนรูป' : 'อัปโหลดรูป'}
                      <input type="file" accept="image/*" hidden onChange={handlePlayerAvatarUpload} />
                    </label>
                    {editingPlayer.avatarUrl && (
                      <Button
                        size="sm"
                        variant="outline-danger"
                        className="py-1 px-2"
                        onClick={() => setEditingPlayer({ ...editingPlayer, avatarUrl: '' })}
                      >
                        <Trash2 size={12} />
                      </Button>
                    )}
                  </div>
                ) : (
                  <Badge bg="secondary"><Lock size={11} className="me-1" /> Pro+</Badge>
                )}
              </div>

              <Row className="g-2">
                <Col xs={8}>
                  <Form.Label className="small fw-semibold">ชื่อนักกีฬา</Form.Label>
                  <Form.Control
                    className="slp-input"
                    value={editingPlayer.name || ''}
                    onChange={(e) => setEditingPlayer({ ...editingPlayer, name: e.target.value })}
                    required
                  />
                </Col>
                <Col xs={4}>
                  <Form.Label className="small fw-semibold">รหัสย่อ</Form.Label>
                  <Form.Control
                    className="slp-input"
                    maxLength={4}
                    value={editingPlayer.short_code || ''}
                    onChange={(e) => setEditingPlayer({ ...editingPlayer, short_code: e.target.value })}
                  />
                </Col>
                <Col xs={4}>
                  <Form.Label className="small fw-semibold">สาย</Form.Label>
                  <Form.Select
                    className="slp-select"
                    value={editingPlayer.group_name || 'รอจับสาย'}
                    onChange={(e) => setEditingPlayer({ ...editingPlayer, group_name: e.target.value })}
                  >
                    <option value="รอจับสาย">รอจับสาย</option>
                    <option value="A">สาย A</option>
                    <option value="B">สาย B</option>
                    <option value="C">สาย C</option>
                    <option value="D">สาย D</option>
                  </Form.Select>
                </Col>
                <Col xs={4}>
                  <Form.Label className="small fw-semibold">🎯 แต้มต่อ</Form.Label>
                  <Form.Control
                    className="slp-input"
                    placeholder="0, +7, +14"
                    value={editingPlayer.handicap || '0'}
                    onChange={(e) => setEditingPlayer({ ...editingPlayer, handicap: e.target.value })}
                  />
                </Col>
                <Col xs={4}>
                  <Form.Label className="small fw-semibold">High Break</Form.Label>
                  <Form.Control
                    type="number"
                    min="0"
                    className="slp-input"
                    value={editingPlayer.highBreak ?? 0}
                    onChange={(e) => setEditingPlayer({ ...editingPlayer, highBreak: e.target.value })}
                  />
                </Col>
              </Row>

              <Form.Group>
                <Form.Label className="small fw-semibold">🏅 ฉายานักกีฬา (Title)</Form.Label>
                <Form.Control
                  className="slp-input mb-2"
                  placeholder="พิมพ์ฉายาเอง หรือเลือกด้านล่าง..."
                  value={editingPlayer.title || ''}
                  onChange={(e) => setEditingPlayer({ ...editingPlayer, title: e.target.value })}
                />
                <div className="d-flex flex-wrap gap-1">
                  {TITLE_PRESETS.map((tPreset) => (
                    <button
                      key={tPreset || 'none'}
                      type="button"
                      className={`slp-tab-pill py-0 px-2 ${(editingPlayer.title || '') === tPreset ? 'active' : ''}`}
                      style={{ fontSize: '0.72rem' }}
                      onClick={() => setEditingPlayer({ ...editingPlayer, title: tPreset })}
                    >
                      {tPreset || 'ไม่มีฉายา'}
                    </button>
                  ))}
                </div>
              </Form.Group>
            </Modal.Body>
            <Modal.Footer style={{ background: 'var(--slp-surface)', borderColor: 'var(--slp-border)' }}>
              <Button variant="secondary" size="sm" onClick={() => setEditingPlayer(null)}>ยกเลิก</Button>
              <Button type="submit" size="sm" className="slp-btn-primary px-4">บันทึกข้อมูล</Button>
            </Modal.Footer>
          </Form>
        )}
      </Modal>

      {/* Manual Coin Adjust Modal (Admin) */}
      <Modal show={Boolean(coinTarget)} onHide={() => setCoinTarget(null)} centered>
        <Modal.Header closeButton style={{ background: 'var(--slp-surface)', color: 'var(--slp-text)', borderColor: 'var(--slp-border)' }}>
          <Modal.Title className="fs-6 fw-bold">🪙 ปรับยอดคอยน์: {coinTarget?.name}</Modal.Title>
        </Modal.Header>
        {coinTarget && (
          <Form onSubmit={handleManualCoinAdjust}>
            <Modal.Body style={{ background: 'var(--slp-bg)', color: 'var(--slp-text)' }} className="d-flex flex-column gap-3">
              <div className="slp-card-alt p-2 px-3 d-flex justify-content-between align-items-center small">
                <span>คอยน์ปัจจุบัน: <strong className="slp-accent-text">🪙 {coinTarget.coins || 0}</strong></span>
                <span>
                  ยอดใหม่:{' '}
                  <strong className={coinMode === 'add' ? 'text-success' : 'text-danger'}>
                    🪙 {Math.max(0, Number(coinTarget.coins || 0) + (coinMode === 'add' ? Number(coinDeltaAmt || 0) : -Number(coinDeltaAmt || 0)))}
                  </strong>
                </span>
              </div>

              <div className="d-flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={coinMode === 'add' ? 'success' : 'outline-secondary'}
                  className="flex-fill fw-bold"
                  onClick={() => {
                    setCoinMode('add')
                    setCoinReason('โบนัสเข้าซ้อม')
                  }}
                >
                  ➕ แจก / บวกคอยน์
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={coinMode === 'deduct' ? 'danger' : 'outline-secondary'}
                  className="flex-fill fw-bold"
                  onClick={() => {
                    setCoinMode('deduct')
                    setCoinReason('แลกชั่วโมงโต๊ะ')
                  }}
                >
                  ➖ หัก / แลกคอยน์
                </Button>
              </div>

              <Form.Group>
                <Form.Label className="small fw-semibold">จำนวนคอยน์</Form.Label>
                <Form.Control
                  type="number"
                  min="1"
                  className="slp-input"
                  value={coinDeltaAmt}
                  onChange={(e) => setCoinDeltaAmt(e.target.value)}
                  required
                />
              </Form.Group>

              <Form.Group>
                <Form.Label className="small fw-semibold">เหตุผล (บันทึกลง Coin Ledger อัตโนมัติ)</Form.Label>
                <Form.Control
                  className="slp-input mb-2"
                  value={coinReason}
                  onChange={(e) => setCoinReason(e.target.value)}
                  required
                />
                <div className="d-flex flex-wrap gap-1">
                  {COIN_REASON_PRESETS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      className={`slp-tab-pill py-0 px-2 ${coinReason === r ? 'active' : ''}`}
                      style={{ fontSize: '0.72rem' }}
                      onClick={() => setCoinReason(r)}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </Form.Group>
            </Modal.Body>
            <Modal.Footer style={{ background: 'var(--slp-surface)', borderColor: 'var(--slp-border)' }}>
              <Button variant="secondary" size="sm" onClick={() => setCoinTarget(null)}>ยกเลิก</Button>
              <Button type="submit" size="sm" className="slp-btn-primary px-3">ยืนยันปรับยอดคอยน์</Button>
            </Modal.Footer>
          </Form>
        )}
      </Modal>

      {features.coins && (
        <CoinHistoryModal show={showCoinLedger} onHide={() => setShowCoinLedger(false)} />
      )}
    </div>
  )
}
