import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Badge, Form } from 'react-bootstrap'
import { Sliders, X, Coins, Sparkles, Palette, Shield, RotateCcw, Building2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { useLeague } from '../../core/leagueContext'
import { PACKAGES } from '../../core/featureFlags'
import { THEME_PRESETS, LAYOUT_STYLES } from '../../core/themeEngine'
import { listLeagues, resetAllDemoData } from '../../core/dataAdapter'

const DEMO_ENABLED = import.meta.env.VITE_DEMO_MODE !== 'false'

export default function DemoToolbar() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const { league, features, updateLeague } = useLeague()

  if (!DEMO_ENABLED || !league) return null

  const allLeagues = listLeagues()

  const handleSwitchPackage = (pkgId) => {
    updateLeague((prev) => ({
      ...prev,
      packageId: pkgId,
      featureOverrides: {}
    }))
    toast.success(`สลับ Demo เป็นแพ็กเกจ ${PACKAGES[pkgId].name} แบบ Real-time!`)
  }

  const handleToggleFeature = (key, label) => {
    const nextVal = !features[key]
    updateLeague((prev) => ({
      ...prev,
      featureOverrides: {
        ...(prev.featureOverrides || {}),
        [key]: nextVal
      }
    }))
    toast.success(`${label}: ${nextVal ? 'เปิดใช้งาน ✅' : 'ปิดซ่อน ⛔'}`)
  }

  const handleQuickTheme = (presetId) => {
    const preset = THEME_PRESETS[presetId]
    updateLeague((prev) => ({
      ...prev,
      branding: {
        ...prev.branding,
        themePreset: presetId,
        layoutStyle: preset.defaultLayout,
        useCustomColors: false
      }
    }))
  }

  const handleQuickLayout = (layoutId) => {
    updateLeague((prev) => ({
      ...prev,
      branding: { ...prev.branding, layoutStyle: layoutId }
    }))
  }

  const handleToggleExpirySim = () => {
    const isCurrentlyExpired = league.expiresAt && new Date(league.expiresAt) < new Date()
    const nextDate = isCurrentlyExpired
      ? new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10)
      : '2025-01-01'
    updateLeague((prev) => ({ ...prev, expiresAt: nextDate }))
    toast(
      isCurrentlyExpired
        ? 'จำลองต่ออายุซอฟต์แวร์แล้ว (+60 วัน)'
        : 'จำลองซอฟต์แวร์หมดอายุ! (ผู้เล่นไม่เห็น — ลองเข้าหน้า Admin ดูแจ้งเตือน)',
      { duration: 4500 }
    )
  }

  return (
    <>
      <div className="slp-demo-fab">
        <Button
          onClick={() => setOpen((v) => !v)}
          className="slp-btn-primary shadow-lg d-flex align-items-center gap-2 px-3 py-2"
          style={{ borderRadius: '999px' }}
        >
          {open ? <X size={16} /> : <Sliders size={16} />}
          <span className="small fw-bold">{open ? 'ปิด Demo' : '🎛️ Demo สด'}</span>
        </Button>
      </div>

      {open && (
        <div className="slp-card slp-demo-drawer p-3">
          <div className="d-flex justify-content-between align-items-center mb-2 pb-2" style={{ borderBottom: '1px solid var(--slp-border)' }}>
            <div>
              <div className="fw-bold small d-flex align-items-center gap-1">
                <Sparkles size={15} className="slp-accent-text" /> โหมดพรีเซนต์ลูกค้า (Real-time)
              </div>
              <div style={{ fontSize: '0.72rem' }} className="slp-muted">
                เฉพาะโหมด Demo — ระบบจริงลูกค้าจะไม่เห็นแถบนี้
              </div>
            </div>
            <Badge bg="warning" text="dark">DEMO</Badge>
          </div>

          {/* 1. Switch Package */}
          <div className="mb-3">
            <div className="small fw-bold mb-1">1. เปรียบเทียบแพ็กเกจ (กดเปลี่ยนสด)</div>
            <div className="d-flex gap-1">
              {Object.values(PACKAGES).map((pkg) => (
                <Button
                  key={pkg.id}
                  size="sm"
                  className={league.packageId === pkg.id ? 'slp-btn-primary flex-fill' : 'slp-btn-outline flex-fill'}
                  onClick={() => handleSwitchPackage(pkg.id)}
                >
                  {pkg.name}
                </Button>
              ))}
            </div>
          </div>

          {/* 2. Real-time Feature Toggles */}
          <div className="mb-3">
            <div className="small fw-bold mb-1">2. เปิด/ปิดฟังก์ชันให้ลูกค้าดูสดๆ</div>
            <div className="slp-card-alt p-2 d-flex flex-column gap-1">
              {[
                { key: 'finance', label: '💰 ระบบการเงิน (Standard)' },
                { key: 'coins', label: '🪙 ระบบ Coin & แมตช์พิเศษ (Pro+)' },
                { key: 'playerAvatar', label: '📸 รูปโปรไฟล์นักกีฬา (Pro+)' },
                { key: 'playerCard', label: '🃏 การ์ดโปรไฟล์นักกีฬา PNG (Pro+)' },
                { key: 'liveDraw', label: '🎲 สุ่มจับฉลากสดขึ้นจอ (Pro+)' },
                { key: 'lineBot', label: '🤖 AI LINE Bot แยกร้าน' },
                { key: 'registration', label: '📝 รับสมัคร & เงินประกัน' },
                { key: 'aiOcr', label: '📷 AI สแกนกระดาน (OCR)' },
                { key: 'security', label: '🛡️ Security & Auto-Block' }
              ].map((f) => (
                <Form.Check
                  key={f.key}
                  type="switch"
                  id={`demo-sw-${f.key}`}
                  label={<span className="small">{f.label}</span>}
                  checked={Boolean(features[f.key])}
                  onChange={() => handleToggleFeature(f.key, f.label)}
                />
              ))}
            </div>
          </div>

          {/* 3. Quick Theme & Layout */}
          <div className="mb-3">
            <div className="small fw-bold mb-1 d-flex align-items-center gap-1">
              <Palette size={13} /> 3. สลับธีมสี &amp; หน้าตา
            </div>
            <div className="d-flex flex-wrap gap-1 mb-2">
              {Object.values(THEME_PRESETS).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleQuickTheme(t.id)}
                  className="btn btn-sm py-0 px-2"
                  style={{
                    fontSize: '0.74rem',
                    background: t.colors.surface,
                    color: t.colors.text,
                    border: league.branding?.themePreset === t.id ? `2px solid ${t.colors.primary}` : `1px solid ${t.colors.border}`,
                    borderRadius: '8px'
                  }}
                >
                  {t.nameTh}
                </button>
              ))}
            </div>
            <div className="d-flex gap-1">
              {Object.values(LAYOUT_STYLES).map((lay) => (
                <Button
                  key={lay.id}
                  size="sm"
                  style={{ fontSize: '0.73rem' }}
                  className={league.branding?.layoutStyle === lay.id ? 'slp-btn-primary flex-fill py-1' : 'slp-btn-outline flex-fill py-1'}
                  onClick={() => handleQuickLayout(lay.id)}
                >
                  {lay.nameTh}
                </Button>
              ))}
            </div>
          </div>

          {/* 4. Switch Demo League & Expiry Simulation */}
          <div className="mb-2">
            <div className="small fw-bold mb-1 d-flex align-items-center gap-1">
              <Building2 size={13} /> 4. สลับลีคตัวอย่าง (ข้อมูลแยก 100%)
            </div>
            <div className="d-flex flex-wrap gap-1">
              {allLeagues.map((l) => (
                <Button
                  key={l.id}
                  size="sm"
                  style={{ fontSize: '0.74rem' }}
                  className={l.slug === league.slug ? 'slp-btn-primary py-1' : 'slp-btn-outline py-1'}
                  onClick={() => {
                    navigate(`/${l.slug}`)
                    setOpen(false)
                  }}
                >
                  {l.name}
                </Button>
              ))}
            </div>
          </div>

          <div className="d-flex flex-wrap gap-1 pt-2 mt-2" style={{ borderTop: '1px solid var(--slp-border)' }}>
            <Button size="sm" variant="outline-warning" className="flex-fill" style={{ fontSize: '0.74rem' }} onClick={handleToggleExpirySim}>
              ⏱️ จำลองหมดอายุ
            </Button>
            <Button
              size="sm"
              variant="outline-info"
              className="flex-fill"
              style={{ fontSize: '0.74rem' }}
              onClick={() => {
                setOpen(false)
                navigate('/super-admin')
              }}
            >
              <Shield size={12} className="me-1" /> Super Admin
            </Button>
            <Button
              size="sm"
              variant="outline-secondary"
              style={{ fontSize: '0.74rem' }}
              title="รีเซ็ตข้อมูล Demo กลับค่าเริ่มต้น"
              onClick={() => {
                if (window.confirm('รีเซ็ตข้อมูลลีคตัวอย่างทั้งหมดกลับค่าเริ่มต้น?')) {
                  resetAllDemoData()
                  window.location.reload()
                }
              }}
            >
              <RotateCcw size={12} />
            </Button>
          </div>
        </div>
      )}
    </>
  )
}
