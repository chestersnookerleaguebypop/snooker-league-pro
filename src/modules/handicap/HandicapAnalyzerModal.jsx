import { useMemo, useRef, useState } from 'react'
import { Modal, Button, Badge, Form, Row, Col } from 'react-bootstrap'
import { SlidersHorizontal, FileText, Share2, Copy, Download, CheckCircle2, FileSpreadsheet } from 'lucide-react'
import html2canvas from 'html2canvas'
import toast from 'react-hot-toast'
import { useLeague } from '../../core/leagueContext'
import { computeStandings } from '../../core/rule15'
import { copyTextReliable, copyOrShareElementImage } from '../../utils/sharePosterHelper'
import ClubLogo from '../branding/ClubLogo'
import HandicapRulesModal from './HandicapRulesModal'
import {
  DEFAULT_HANDICAP_CONFIG,
  HANDICAP_STEP_PRESETS,
  evaluateLeagueHandicaps,
  formatHandicapStr
} from './handicapEngine'

export default function HandicapAnalyzerModal({ show, onHide }) {
  const {
    league,
    leagueData,
    theme,
    expiry,
    seasonPlayers,
    seasonMatches,
    activeSeasonObj,
    selectedSeason,
    updateLeagueData
  } = useLeague()

  const savedCfg = leagueData?.handicapConfig || DEFAULT_HANDICAP_CONFIG
  const [minPct, setMinPct] = useState(String(savedCfg.minPct ?? 80))
  const [presetId, setPresetId] = useState(() => {
    const found = HANDICAP_STEP_PRESETS.find((p) => p.step1 === savedCfg.step1 && p.step2 === savedCfg.step2)
    return found ? found.id : '2_4'
  })
  const [previewMode, setPreviewMode] = useState('realtime') // 'realtime' | 'official'
  const [showRulesModal, setShowRulesModal] = useState(false)
  const [exporting, setExporting] = useState(false)
  const posterRef = useRef(null)

  const currentCfg = useMemo(() => {
    const preset = HANDICAP_STEP_PRESETS.find((p) => p.id === presetId) || HANDICAP_STEP_PRESETS[0]
    return {
      ...DEFAULT_HANDICAP_CONFIG,
      minPct: Math.max(10, Math.min(100, Number(minPct || 80))),
      step1: preset.step1,
      step2: preset.step2
    }
  }, [minPct, presetId])

  const evaluated = useMemo(() => {
    const standings = computeStandings(seasonPlayers || [], seasonMatches || [], 'ALL', {
      scoringMode: activeSeasonObj?.scoringMode || 'win3',
      maxFrames: activeSeasonObj?.maxFrames || 3
    })
    return evaluateLeagueHandicaps(standings, currentCfg)
  }, [seasonPlayers, seasonMatches, activeSeasonObj?.scoringMode, activeSeasonObj?.maxFrames, currentCfg])

  if (!league) return null
  const locked = expiry.isExpired
  const seasonLabel = selectedSeason || activeSeasonObj?.name || 'Season 1'

  const getRowAdj = (row) => (previewMode === 'realtime' ? row.projectedAdj : row.officialAdj)
  const getRowNewHc = (row) => (previewMode === 'realtime' ? row.projectedNewHc : row.officialNewHc)
  const getRowLabel = (row) => (previewMode === 'realtime' ? row.projectedLabel : row.officialLabel)

  const changedCount = evaluated.filter((r) => getRowAdj(r) !== 0).length
  const qualifiedCount = evaluated.filter((r) => r.meetsThreshold).length

  const handleSaveConfig = () => {
    if (locked) return
    updateLeagueData((prev) => ({ ...prev, handicapConfig: currentCfg }))
    toast.success(`บันทึกกติกาปรับแต้มต่อ (เกณฑ์ ${currentCfg.minPct}% • ±${currentCfg.step1}/±${currentCfg.step2}) เรียบร้อย!`)
  }

  const handleApplyHandicaps = () => {
    if (locked) return toast.error('ซอฟต์แวร์หมดอายุ กรุณาต่ออายุก่อนแก้ไข')
    const toUpdate = evaluated.filter((r) => getRowAdj(r) !== 0)
    if (toUpdate.length === 0) {
      return toast.error(
        previewMode === 'official'
          ? `ยังไม่มีนักกีฬาที่แข่งครบเกณฑ์ ${currentCfg.minPct}% และต้องปรับแต้มต่อ`
          : 'ยังไม่มีรายการที่ต้องปรับแต้มต่อ'
      )
    }
    const modeDesc = previewMode === 'realtime' ? 'คาดการณ์สด (Real-Time)' : `ผ่านเกณฑ์ ${currentCfg.minPct}%`
    if (!window.confirm(`ยืนยันปรับแต้มต่อให้นักกีฬาจำนวน ${toUpdate.length} คน (โหมด: ${modeDesc}) ลงระบบใช่หรือไม่?`)) return

    const newHcMap = {}
    toUpdate.forEach((r) => {
      newHcMap[r.id] = formatHandicapStr(getRowNewHc(r))
    })

    updateLeagueData((prev) => ({
      ...prev,
      handicapConfig: currentCfg,
      players: (prev.players || []).map((p) =>
        newHcMap[p.id] !== undefined ? { ...p, handicap: newHcMap[p.id] } : p
      ),
      seasons: (prev.seasons || []).map((s) =>
        s.name === seasonLabel && Array.isArray(s.roster)
          ? {
              ...s,
              roster: s.roster.map((entry) =>
                newHcMap[entry.playerId] !== undefined
                  ? { ...entry, handicap: newHcMap[entry.playerId] }
                  : entry
              )
            }
          : s
      )
    }))
    toast.success(`🎉 ปรับแต้มต่อใหม่สำเร็จ ${toUpdate.length} คนเรียบร้อย!`)
    onHide()
  }

  const buildShareText = () => {
    const modeTitle =
      previewMode === 'realtime'
        ? `คาดการณ์สด Real-Time (ขั้น ±${currentCfg.step1}/±${currentCfg.step2})`
        : `เกณฑ์ทางการ ≥${currentCfg.minPct}% (ขั้น ±${currentCfg.step1}/±${currentCfg.step2})`
    const lines = [
      `📊 สรุปวิเคราะห์ปรับแต้มต่อ ${league.name} (${seasonLabel})`,
      `🔮 โหมด: ${modeTitle}`,
      '---------------------------',
      ...evaluated.map((r, idx) => {
        const adj = getRowAdj(r)
        const newHc = getRowNewHc(r)
        const arrow = adj > 0 ? `🟢 +${adj}` : adj < 0 ? `🔴 ${adj}` : '⚪ 0'
        const statusMark = r.meetsThreshold ? '✅' : `⏳${r.completionPct}%`
        return `${idx + 1}. ${r.name} | เฉลี่ย ${r.avg.toFixed(2)} | เดิม ${r.oldHc} → ใหม่ ${newHc} (${arrow}) [${statusMark}]`
      })
    ]
    return lines.join('\n')
  }

  const handleCopyText = () => {
    copyTextReliable(buildShareText(), '📋 คัดลอกสรุปการปรับแต้มต่อแล้ว! วางในกลุ่ม LINE ได้เลย')
  }

  const handleShareLine = () => {
    const text = buildShareText()
    window.open(`https://line.me/R/msg/text/?${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
  }

  const handleCopyOrShareImage = async () => {
    if (!posterRef.current) return
    setExporting(true)
    try {
      await copyOrShareElementImage(posterRef.current, `${league.slug}_handicap_${seasonLabel}.png`, theme.colors.bg)
    } catch {
      toast.error('คัดลอกรูปไม่ได้ (กรุณากดปุ่มดาวน์โหลด PNG)')
    } finally {
      setExporting(false)
    }
  }

  const handleDownloadPng = async () => {
    if (!posterRef.current) return
    setExporting(true)
    try {
      const canvas = await html2canvas(posterRef.current, {
        scale: 2,
        backgroundColor: theme.colors.bg,
        useCORS: true
      })
      const fileName = `${league.slug}_handicap_${seasonLabel.replace(/\s+/g, '_')}.png`
      const a = document.createElement('a')
      a.download = fileName
      a.href = canvas.toDataURL('image/png')
      a.click()
      toast.success(`⬇️ ดาวน์โหลดรูป "${fileName}" เรียบร้อย!`)
    } catch {
      toast.error('สร้างรูปไม่สำเร็จ')
    } finally {
      setExporting(false)
    }
  }

  const handleExportCsv = () => {
    const header = ['ลำดับ', 'ชื่อนักกีฬา', 'สาย', 'แข่งแล้ว', '% แข่ง', 'แต้มเฉลี่ย', 'แต้มต่อเดิม', 'ปรับ', 'แต้มต่อใหม่', 'สถานะ']
    const rows = evaluated.map((r, idx) => [
      idx + 1,
      `"${String(r.name || '').replace(/"/g, '""')}"`,
      r.group_name || '-',
      r.played,
      `${r.completionPct}%`,
      r.avg.toFixed(2),
      r.oldHc,
      getRowAdj(r),
      getRowNewHc(r),
      r.meetsThreshold ? `ผ่านเกณฑ์ ${currentCfg.minPct}%` : `ยังไม่ครบ ${currentCfg.minPct}%`
    ])
    const csv = '\uFEFF' + [header.join(','), ...rows.map((line) => line.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${league.slug}_handicap_${seasonLabel.replace(/\s+/g, '_')}.csv`
    a.click()
    toast.success('📥 ดาวน์โหลดไฟล์ CSV เรียบร้อย!')
  }

  return (
    <>
    <Modal show={show} onHide={onHide} size="xl" centered scrollable>
      <Modal.Header closeButton style={{ background: 'var(--slp-surface)', color: 'var(--slp-text)', borderColor: 'var(--slp-border)' }}>
        <Modal.Title className="fs-6 fw-bold d-flex align-items-center gap-2">
          <SlidersHorizontal size={17} className="slp-primary-text" /> วิเคราะห์ &amp; ปรับแต้มต่ออัตโนมัติ (Real-Time Handicap Analyzer — {seasonLabel})
        </Modal.Title>
      </Modal.Header>

      <Modal.Body style={{ background: 'var(--slp-bg)', color: 'var(--slp-text)', maxHeight: '74vh', overflowY: 'auto' }} className="d-flex flex-column gap-3">
        {/* Controls & Rule Settings */}
        <div className="slp-card-alt p-3">
          <Row className="g-2 align-items-end">
            <Col xs={12} md={4}>
              <Form.Label className="small fw-semibold mb-1">โหมดแสดงผล</Form.Label>
              <div className="d-flex gap-1">
                <button
                  type="button"
                  className={`slp-tab-pill py-1 px-2 flex-fill ${previewMode === 'realtime' ? 'active' : ''}`}
                  style={{ fontSize: '0.76rem' }}
                  onClick={() => setPreviewMode('realtime')}
                >
                  🔮 คาดการณ์สด (ทุกคน)
                </button>
                <button
                  type="button"
                  className={`slp-tab-pill py-1 px-2 flex-fill ${previewMode === 'official' ? 'active' : ''}`}
                  style={{ fontSize: '0.76rem' }}
                  onClick={() => setPreviewMode('official')}
                >
                  ✅ ครบเกณฑ์ {currentCfg.minPct}% ({qualifiedCount})
                </button>
              </div>
            </Col>
            <Col xs={5} md={2}>
              <Form.Label className="small fw-semibold mb-1">เกณฑ์ขั้นต่ำ (%)</Form.Label>
              <Form.Control
                size="sm"
                type="number"
                min="10"
                max="100"
                className="slp-input"
                value={minPct}
                onChange={(e) => setMinPct(e.target.value)}
                disabled={locked}
              />
            </Col>
            <Col xs={7} md={4}>
              <Form.Label className="small fw-semibold mb-1">ขนาดขั้นการปรับแต้มต่อ</Form.Label>
              <Form.Select size="sm" className="slp-select" value={presetId} onChange={(e) => setPresetId(e.target.value)} disabled={locked}>
                {HANDICAP_STEP_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </Form.Select>
            </Col>
            <Col xs={12} md={2}>
              <Button size="sm" className="slp-btn-outline w-100" disabled={locked} onClick={handleSaveConfig}>
                บันทึกกติกา
              </Button>
            </Col>
          </Row>
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-2">
            <div className="small slp-muted">
              กติกา: เฉลี่ย &lt;1.50 = <strong>+{currentCfg.step2}</strong> • 1.50–1.99 = <strong>+{currentCfg.step1}</strong> • 2.00–3.00 = <strong>0</strong> • 3.01–3.50 = <strong>-{currentCfg.step1}</strong> • &gt;3.50 = <strong>-{currentCfg.step2}</strong>
            </div>
            <Button
              size="sm"
              variant="outline-info"
              className="py-0 px-2"
              style={{ fontSize: '0.74rem' }}
              onClick={() => setShowRulesModal(true)}
            >
              📖 อ่านกติกาเต็ม
            </Button>
          </div>
        </div>

        {/* Shareable Poster Table */}
        <div
          ref={posterRef}
          className="p-3"
          style={{
            background: theme.colors.bg,
            color: theme.colors.text,
            border: `2px solid ${theme.colors.primary}`,
            borderRadius: 14
          }}
        >
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 pb-2 mb-3" style={{ borderBottom: `1px solid ${theme.colors.border}` }}>
            <div className="d-flex align-items-center gap-2">
              <ClubLogo logoUrl={league.branding?.logoUrl} clubName={league.name} variant="poster" />
              <div>
                <div className="fw-bold" style={{ color: theme.colors.primary, fontSize: '1rem' }}>
                  📊 สรุปวิเคราะห์การปรับแต้มต่อ — {league.name}
                </div>
                <div style={{ fontSize: '0.74rem', color: theme.colors.textMuted }}>
                  {seasonLabel} • {previewMode === 'realtime' ? 'คาดการณ์สด (Real-Time Preview)' : `ปรับจริงเฉพาะผู้เล่นที่แข่งครบ ${currentCfg.minPct}%`}
                </div>
              </div>
            </div>
            <Badge bg="info" text="dark">
              ปรับเปลี่ยน {changedCount} / {evaluated.length} คน
            </Badge>
          </div>

          <div className="table-responsive">
            <table className="slp-table" style={{ fontSize: '0.82rem' }}>
              <thead>
                <tr>
                  <th style={{ width: 38 }}>#</th>
                  <th>นักกีฬา</th>
                  <th className="text-center">แข่ง (%)</th>
                  <th className="text-center">เฉลี่ย</th>
                  <th className="text-center">เดิม</th>
                  <th className="text-center">การปรับ</th>
                  <th className="text-center">ใหม่</th>
                </tr>
              </thead>
              <tbody>
                {evaluated.map((r, idx) => {
                  const adj = getRowAdj(r)
                  const newHc = getRowNewHc(r)
                  const lbl = getRowLabel(r)
                  return (
                    <tr key={r.id}>
                      <td>{idx + 1}</td>
                      <td>
                        <strong>{r.name}</strong>{' '}
                        <span style={{ fontSize: '0.7rem', color: theme.colors.textMuted }}>({r.group_name})</span>
                      </td>
                      <td className="text-center text-nowrap">
                        {r.played}{' '}
                        <Badge bg={r.meetsThreshold ? 'success' : 'secondary'} style={{ fontSize: '0.66rem' }}>
                          {r.completionPct}%
                        </Badge>
                      </td>
                      <td className="text-center fw-semibold">{r.avg.toFixed(2)}</td>
                      <td className="text-center">{r.oldHc}</td>
                      <td className="text-center">
                        <span
                          className="fw-bold"
                          style={{
                            color: adj > 0 ? '#10b981' : adj < 0 ? '#ef4444' : theme.colors.textMuted,
                            fontSize: '0.76rem'
                          }}
                        >
                          {lbl}
                        </span>
                      </td>
                      <td className="text-center fw-bold" style={{ color: theme.colors.accent, fontSize: '0.9rem' }}>
                        {newHc}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </Modal.Body>

      <Modal.Footer style={{ background: 'var(--slp-surface)', borderColor: 'var(--slp-border)' }} className="d-flex justify-content-between flex-wrap gap-2">
        <div className="d-flex flex-wrap gap-1">
          <Button size="sm" className="slp-btn-outline d-inline-flex align-items-center gap-1" onClick={handleCopyText}>
            <FileText size={14} /> คัดลอกข้อความ
          </Button>
          <Button size="sm" variant="success" className="d-inline-flex align-items-center gap-1 fw-bold" onClick={handleShareLine}>
            <Share2 size={14} /> ส่งไป LINE
          </Button>
          <Button size="sm" className="slp-btn-outline d-inline-flex align-items-center gap-1" disabled={exporting} onClick={handleCopyOrShareImage}>
            <Copy size={14} /> คัดลอก / แชร์รูป
          </Button>
          <Button size="sm" className="slp-btn-outline d-inline-flex align-items-center gap-1" disabled={exporting} onClick={handleDownloadPng}>
            <Download size={14} /> PNG
          </Button>
          <Button size="sm" className="slp-btn-outline d-inline-flex align-items-center gap-1" onClick={handleExportCsv}>
            <FileSpreadsheet size={14} /> CSV
          </Button>
        </div>

        <div className="d-flex gap-2">
          <Button variant="secondary" size="sm" onClick={onHide}>ปิด</Button>
          <Button
            size="sm"
            className="slp-btn-primary d-inline-flex align-items-center gap-1"
            disabled={locked || changedCount === 0}
            onClick={handleApplyHandicaps}
          >
            <CheckCircle2 size={14} /> ปรับใช้แต้มต่อใหม่ ({changedCount} คน)
          </Button>
        </div>
      </Modal.Footer>
    </Modal>

    <HandicapRulesModal
      show={showRulesModal}
      onHide={() => setShowRulesModal(false)}
      config={currentCfg}
    />
    </>
  )
}
