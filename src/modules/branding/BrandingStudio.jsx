import { useState } from 'react'
import { Row, Col, Form, Button, Badge, Alert } from 'react-bootstrap'
import { Palette, Upload, Trash2, Lock, Check, LayoutGrid } from 'lucide-react'
import toast from 'react-hot-toast'
import { useLeague } from '../../core/leagueContext'
import { THEME_PRESETS, LAYOUT_STYLES } from '../../core/themeEngine'
import ClubLogo from './ClubLogo'

export default function BrandingStudio() {
  const { league, features, expiry, updateLeague } = useLeague()
  const [name, setName] = useState(league?.name || '')
  const [subtitle, setSubtitle] = useState(league?.subtitle || '')

  if (!league) return null
  const branding = league.branding || {}
  const locked = expiry.isExpired
  const brandLocked = locked || !features.customBranding

  const handleLogoUpload = (e) => {
    if (locked) return toast.error('ซอฟต์แวร์หมดอายุ กรุณาต่ออายุก่อนแก้ไข')
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 1024 * 1024 * 2) {
      return toast.error('ไฟล์โลโก้ต้องขนาดไม่เกิน 2 MB')
    }
    const reader = new FileReader()
    reader.onload = () => {
      updateLeague((prev) => ({
        ...prev,
        branding: { ...prev.branding, logoUrl: reader.result }
      }))
      toast.success('อัปโหลดโลโก้ร้านเรียบร้อย! แสดงผลครบทุกจุดแล้ว')
    }
    reader.readAsDataURL(file)
  }

  const handleRemoveLogo = () => {
    if (locked) return
    updateLeague((prev) => ({
      ...prev,
      branding: { ...prev.branding, logoUrl: '' }
    }))
    toast.success('ลบโลโก้เรียบร้อย')
  }

  const handleSaveText = (e) => {
    e.preventDefault()
    if (locked) return toast.error('ซอฟต์แวร์หมดอายุ กรุณาต่ออายุก่อนแก้ไข')
    updateLeague((prev) => ({
      ...prev,
      name: name.trim() || prev.name,
      subtitle: subtitle.trim()
    }))
    toast.success('บันทึกชื่อลีคเรียบร้อย!')
  }

  const handleSelectPreset = (presetId) => {
    if (locked) return toast.error('ซอฟต์แวร์หมดอายุ กรุณาต่ออายุก่อนแก้ไข')
    const preset = THEME_PRESETS[presetId]
    updateLeague((prev) => ({
      ...prev,
      branding: {
        ...prev.branding,
        themePreset: presetId,
        layoutStyle: preset.defaultLayout,
        useCustomColors: false,
        customColors: {
          bg: preset.colors.bg,
          surface: preset.colors.surface,
          primary: preset.colors.primary,
          accent: preset.colors.accent
        }
      }
    }))
    toast.success(`เปลี่ยนธีมเป็น ${preset.nameTh} แล้ว`)
  }

  const handleSelectLayout = (layoutId) => {
    if (locked) return toast.error('ซอฟต์แวร์หมดอายุ กรุณาต่ออายุก่อนแก้ไข')
    updateLeague((prev) => ({
      ...prev,
      branding: { ...prev.branding, layoutStyle: layoutId }
    }))
    toast.success(`เปลี่ยนสไตล์หน้าตาเป็น ${LAYOUT_STYLES[layoutId].nameTh}`)
  }

  const handleCustomColorChange = (key, value) => {
    if (locked) return
    updateLeague((prev) => ({
      ...prev,
      branding: {
        ...prev.branding,
        useCustomColors: true,
        customColors: {
          ...(prev.branding.customColors || {}),
          [key]: value
        }
      }
    }))
  }

  return (
    <div className="d-flex flex-column gap-3">
      {locked && (
        <Alert variant="danger" className="mb-0">
          <div className="fw-bold">🔒 โหมดอ่านอย่างเดียว (ซอฟต์แวร์หมดอายุ)</div>
          <div className="small">เฉพาะ Admin เท่านั้นที่เห็นข้อความนี้ — กรุณาต่ออายุกับผู้ให้บริการเพื่อปลดล็อกการแก้ไข</div>
        </Alert>
      )}

      {!features.customBranding && (
        <Alert variant="info" className="mb-0 small">
          🆓 <strong>แพ็กเกจ Free:</strong> แก้ไขชื่อโต๊ะ/คำโปรยได้ฟรี — อัปเกรดเป็น <strong>Standard</strong> ขึ้นไปเพื่อใส่โลโก้ร้าน, ลบลายน้ำบนรูปแชร์ และเลือก 5 ธีม 3 หน้าตาครับ
        </Alert>
      )}

      {/* 1. Club Name & Logo */}
      <div className="slp-card p-3 p-md-4">
        <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
          <Upload size={18} className="slp-primary-text" /> โลโก้ร้าน &amp; ชื่อลีค (Admin Only)
        </h5>
        <Row className="g-3 align-items-center">
          <Col xs={12} md={4} className="text-center">
            <div className="slp-card-alt p-3 d-flex flex-column align-items-center gap-2">
              <ClubLogo logoUrl={features.customBranding ? branding.logoUrl : ''} clubName={league.name} variant="login" />
              <div className="small slp-muted">
                {features.customBranding
                  ? 'แสดงที่: หัวเว็บ • หน้า Login • โปสเตอร์แชร์ • หน้าคะแนน (ขนาดกะทัดรัด)'
                  : '🔒 ใส่โลโก้ร้านได้ตั้งแต่แพ็กเกจ Standard ขึ้นไป'}
              </div>
              <div className="d-flex gap-2 flex-wrap justify-content-center">
                <label className={`btn btn-sm slp-btn-primary ${brandLocked ? 'disabled' : ''}`} style={{ cursor: brandLocked ? 'not-allowed' : 'pointer' }}>
                  <Upload size={14} className="me-1" /> อัปโหลดโลโก้
                  <input type="file" accept="image/*" hidden onChange={handleLogoUpload} disabled={brandLocked} />
                </label>
                {branding.logoUrl && features.customBranding && (
                  <Button size="sm" variant="outline-danger" onClick={handleRemoveLogo} disabled={brandLocked}>
                    <Trash2 size={14} />
                  </Button>
                )}
              </div>
            </div>
          </Col>
          <Col xs={12} md={8}>
            <Form onSubmit={handleSaveText} className="d-flex flex-column gap-3">
              <Form.Group>
                <Form.Label className="small fw-semibold">ชื่อโต๊ะ / ชื่อลีค</Form.Label>
                <Form.Control
                  className="slp-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={locked}
                />
              </Form.Group>
              <Form.Group>
                <Form.Label className="small fw-semibold">คำโปรย / ชื่อซีซั่น</Form.Label>
                <Form.Control
                  className="slp-input"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  disabled={locked}
                />
              </Form.Group>
              <div>
                <Button type="submit" className="slp-btn-primary px-4" disabled={locked}>
                  บันทึกข้อมูลแบรนด์
                </Button>
              </div>
            </Form>
          </Col>
        </Row>
      </div>

      {/* 2. Preset Themes (Color + Layout) */}
      <div className="slp-card p-3 p-md-4">
        <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
          <Palette size={18} className="slp-primary-text" /> ธีมสำเร็จรูป (สี + หน้าตา)
        </h5>
        <p className="small slp-muted mb-3">กดเลือกธีมได้ทันที ระบบจะปรับสีและสไตล์หน้าตาให้ทั้งเว็บแบบ Real-time</p>
        <Row className="g-2 g-md-3">
          {Object.values(THEME_PRESETS).map((preset) => {
            const active = branding.themePreset === preset.id && !branding.useCustomColors
            return (
              <Col key={preset.id} xs={6} md={4}>
                <button
                  type="button"
                  disabled={brandLocked}
                  onClick={() => handleSelectPreset(preset.id)}
                  className="w-100 text-start p-3"
                  style={{
                    background: preset.colors.surface,
                    color: preset.colors.text,
                    border: active ? `2px solid ${preset.colors.primary}` : `1px solid ${preset.colors.border}`,
                    borderRadius: '12px',
                    opacity: brandLocked ? 0.55 : 1,
                    cursor: brandLocked ? 'not-allowed' : 'pointer'
                  }}
                >
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <div className="d-flex gap-1">
                      <span style={{ width: 14, height: 14, borderRadius: 99, background: preset.colors.bg, border: '1px solid #888' }} />
                      <span style={{ width: 14, height: 14, borderRadius: 99, background: preset.colors.primary }} />
                      <span style={{ width: 14, height: 14, borderRadius: 99, background: preset.colors.accent }} />
                    </div>
                    {active && <Check size={16} color={preset.colors.primary} />}
                  </div>
                  <div className="fw-bold small">{preset.nameTh}</div>
                  <div style={{ fontSize: '0.72rem', opacity: 0.78 }}>{preset.badge}</div>
                </button>
              </Col>
            )
          })}
        </Row>
      </div>

      {/* 3. Layout Style Selector (mix & match) */}
      <div className="slp-card p-3 p-md-4">
        <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
          <LayoutGrid size={18} className="slp-primary-text" /> สไตล์หน้าตาการจัดวาง (Layout Style)
        </h5>
        <p className="small slp-muted mb-3">เลือกหน้าตาให้แตกต่างจากร้านอื่นได้อย่างอิสระ</p>
        <Row className="g-2 g-md-3">
          {Object.values(LAYOUT_STYLES).map((lay) => {
            const active = branding.layoutStyle === lay.id
            return (
              <Col key={lay.id} xs={12} md={4}>
                <div
                  onClick={() => !brandLocked && handleSelectLayout(lay.id)}
                  className="slp-card-alt p-3 h-100"
                  style={{
                    cursor: brandLocked ? 'not-allowed' : 'pointer',
                    opacity: brandLocked ? 0.55 : 1,
                    border: active ? '2px solid var(--slp-primary)' : '1px solid var(--slp-border)'
                  }}
                >
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="fw-bold">{lay.nameTh}</span>
                    {active && <Badge bg="info" text="dark">ใช้งานอยู่</Badge>}
                  </div>
                  <div className="small slp-muted">{lay.descTh}</div>
                </div>
              </Col>
            )
          })}
        </Row>
      </div>

      {/* 4. Custom Color Picker (Pro / Advance) */}
      <div className="slp-card p-3 p-md-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
          <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
            🎨 ปรับสีเองอิสระ (Custom Color Picker)
          </h5>
          {!features.customColors && (
            <Badge bg="secondary" className="d-inline-flex align-items-center gap-1">
              <Lock size={12} /> แพ็กเกจ Pro ขึ้นไป
            </Badge>
          )}
        </div>
        {!features.customColors ? (
          <div className="small slp-muted">
            แพ็กเกจปัจจุบัน (Standard) เลือกได้จากธีมสำเร็จรูป 5 แบบ — อัปเกรดเป็น Pro หรือ Advance เพื่อปรับสีเองอิสระตาม CI ร้าน
          </div>
        ) : (
          <Row className="g-3 mt-1">
            {[
              { key: 'primary', label: 'สีหลัก (Primary)' },
              { key: 'accent', label: 'สีรอง / ไฮไลต์ (Accent)' },
              { key: 'bg', label: 'สีพื้นหลังเว็บ (Background)' },
              { key: 'surface', label: 'สีพื้นการ์ด (Card Surface)' }
            ].map((item) => (
              <Col key={item.key} xs={6} md={3}>
                <Form.Label className="small fw-semibold d-block">{item.label}</Form.Label>
                <div className="d-flex align-items-center gap-2">
                  <Form.Control
                    type="color"
                    disabled={locked}
                    value={(branding.customColors && branding.customColors[item.key]) || '#38bdf8'}
                    onChange={(e) => handleCustomColorChange(item.key, e.target.value)}
                    style={{ width: 46, height: 38, padding: 2, cursor: 'pointer' }}
                  />
                  <span className="small font-monospace slp-muted">
                    {(branding.customColors && branding.customColors[item.key]) || '-'}
                  </span>
                </div>
              </Col>
            ))}
          </Row>
        )}
      </div>
    </div>
  )
}
