import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Container, Row, Col, Badge } from 'react-bootstrap'
import { Shield, ArrowRight, CheckCircle2, Smartphone, Palette, Coins, Database } from 'lucide-react'
import { listLeagues, getLeagueData, isCloudMode, fetchCloudLeaguesList } from '../../core/dataAdapter'
import { PACKAGES, resolveEffectiveFeatures } from '../../core/featureFlags'
import { APP_NAME, APP_VERSION } from '../../core/version'
import ClubLogo from '../branding/ClubLogo'

export default function ShowcaseHub() {
  const [leagues, setLeagues] = useState(() => listLeagues())

  useEffect(() => {
    if (isCloudMode()) {
      fetchCloudLeaguesList().then((cloudList) => {
        if (cloudList && cloudList.length > 0) setLeagues(cloudList)
      }).catch(() => {})
    }
  }, [])

  return (
    <div className="slp-shell py-4" style={{ background: '#0b1120', color: '#f8fafc' }}>
      <Container style={{ maxWidth: 1080 }}>
        {/* Hero */}
        <div className="text-center mb-4">
          <Badge bg="info" text="dark" className="mb-2 px-3 py-2">
            🎱 {APP_NAME} • v{APP_VERSION} (Demo Mode)
          </Badge>
          <h2 className="fw-bold mb-2">แพลตฟอร์มบริหารลีคสนุกเกอร์แบบแยกทุกลีค (Multi-League SaaS)</h2>
          <p className="text-secondary mx-auto" style={{ maxWidth: 680 }}>
            เลือกเปิดดูลีคตัวอย่างด้านล่างเพื่อทดสอบระบบจริง — ข้อมูลแต่ละลีคแยกขาด 100%
            พร้อมปุ่ม <strong>🎛️ Demo สด</strong> มุมขวาล่างสำหรับสลับแพ็กเกจ เปิด/ปิด Coin และเปลี่ยนสีหน้าตาให้ลูกค้าดูแบบ Real-time
          </p>
          <div className="d-flex justify-content-center gap-2 flex-wrap mt-3">
            <Link to="/super-admin" className="btn btn-warning fw-bold d-inline-flex align-items-center gap-2 px-4">
              <Shield size={16} /> เปิดหน้า Super Admin (เจ้าของซอฟต์แวร์)
            </Link>
          </div>
        </div>

        {/* Highlights */}
        <Row className="g-2 g-md-3 mb-4">
          {[
            { icon: <Database size={18} className="text-info" />, title: 'แยกข้อมูล 100%', desc: 'ทุกลีคแยกฐานข้อมูล โลโก้ และ LINE Bot ไม่ปนกัน' },
            { icon: <Palette size={18} className="text-warning" />, title: 'White-Label ครบจุด', desc: 'เปลี่ยนโลโก้ + 5 ธีม + 3 หน้าตา + ปรับสีเองโดย Admin' },
            { icon: <Coins size={18} className="text-success" />, title: 'สวิตช์เปิด-ปิด Coin', desc: 'เลือกแพ็กเกจ Standard / Pro / Advance ได้อิสระ' },
            { icon: <Smartphone size={18} className="text-primary" />, title: 'Mobile-First 100%', desc: 'ออกแบบให้ใช้งานลื่นไหลบนมือถือทุกหน้า' }
          ].map((h, i) => (
            <Col key={i} xs={6} md={3}>
              <div className="slp-card p-3 h-100">
                <div className="mb-2">{h.icon}</div>
                <div className="fw-bold small">{h.title}</div>
                <div style={{ fontSize: '0.75rem' }} className="text-secondary mt-1">{h.desc}</div>
              </div>
            </Col>
          ))}
        </Row>

        {/* 3 Isolated Demo Leagues */}
        <h5 className="fw-bold mb-3">🏢 ลีคตัวอย่างพร้อม Demo ({leagues.length} ลีค — แยกข้อมูลอิสระ)</h5>
        <Row className="g-3 mb-4">
          {leagues.map((l) => {
            const data = getLeagueData(l.id)
            const pkg = PACKAGES[l.packageId] || PACKAGES.standard
            const eff = resolveEffectiveFeatures(l.packageId, l.featureOverrides)
            const isBlank = (data.players?.length || 0) === 0
            return (
              <Col key={l.id} xs={12} md={4}>
                <div className="slp-card p-3 h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                      <div className="d-flex align-items-center gap-2">
                        <ClubLogo logoUrl={l.branding?.logoUrl} clubName={l.name} variant="card" />
                        <div>
                          <div className="fw-bold">{l.name}</div>
                          <div className="small text-info font-monospace">/{l.slug}</div>
                        </div>
                      </div>
                      <Badge style={{ backgroundColor: pkg.color, color: '#09090b' }}>{pkg.name}</Badge>
                    </div>
                    <p className="small text-secondary mb-2">{l.subtitle}</p>
                    <div className="d-flex flex-wrap gap-1 mb-3">
                      <Badge bg={isBlank ? 'secondary' : 'success'}>
                        {isBlank ? 'ลีคเปล่า (สาธิตตั้งค่าใหม่)' : `นักกีฬา ${data.players.length} • แมตช์ ${data.matches.length}`}
                      </Badge>
                      <Badge bg={eff.coins ? 'warning' : 'dark'} text={eff.coins ? 'dark' : 'light'}>
                        {eff.coins ? '🪙 Coin เปิด' : 'Coin ปิด'}
                      </Badge>
                      <Badge bg="dark">Layout: {l.branding?.layoutStyle || 'classic'}</Badge>
                    </div>
                  </div>

                  <div className="d-flex gap-2">
                    <Link to={`/${l.slug}`} className="btn btn-sm slp-btn-primary flex-fill d-inline-flex align-items-center justify-content-center gap-1">
                      เปิดหน้าเว็บลีค <ArrowRight size={14} />
                    </Link>
                    <Link to={`/${l.slug}/login`} className="btn btn-sm slp-btn-outline">
                      Admin
                    </Link>
                  </div>
                </div>
              </Col>
            )
          })}
        </Row>

        {/* Package Overview */}
        <h5 className="fw-bold mb-3">📦 แพ็กเกจสำหรับนำเสนอขาย (Free / Standard / Pro / Advance)</h5>
        <Row className="g-3">
          {Object.values(PACKAGES).map((pkg) => (
            <Col key={pkg.id} xs={12} sm={6} lg={3}>
              <div className="slp-card p-3 h-100">
                <div className="fw-bold fs-5 mb-1" style={{ color: pkg.color }}>{pkg.badgeTh}</div>
                <p className="small text-secondary mb-2">{pkg.descTh}</p>
                <div className="small d-flex flex-column gap-1">
                  {pkg.id === 'free' ? (
                    <>
                      <div className="d-flex align-items-center gap-1"><CheckCircle2 size={13} className="text-info" /> ผู้เล่นสูงสุด 10 คน • 1 สาย (สาย A)</div>
                      <div className="d-flex align-items-center gap-1"><CheckCircle2 size={13} className="text-info" /> ตารางคะแนน + ตารางแข่ง + สรุปรายวัน + นัดหมาย</div>
                      <div className="d-flex align-items-center gap-1"><CheckCircle2 size={13} className="text-warning" /> แชร์โปสเตอร์ติดลายน้ำ Snooker League Pro</div>
                    </>
                  ) : (
                    <>
                      <div className="d-flex align-items-center gap-1"><CheckCircle2 size={13} className="text-success" /> ไม่จำกัดคน / 4 สาย + โลโก้ร้าน + 5 ธีม 3 หน้าตา + การเงิน + Backup ZIP</div>
                      {pkg.defaults.coins && <div className="d-flex align-items-center gap-1"><CheckCircle2 size={13} className="text-warning" /> ระบบ Coin + การ์ดนักกีฬา PNG + วงล้อจับฉลากสด</div>}
                      {pkg.defaults.lineBot && <div className="d-flex align-items-center gap-1"><CheckCircle2 size={13} className="text-info" /> AI LINE Bot แยกร้าน + รับสมัคร/สลิป</div>}
                      {pkg.defaults.aiOcr && <div className="d-flex align-items-center gap-1"><CheckCircle2 size={13} className="text-warning" /> AI OCR + AI วิเคราะห์ + Security + โดเมนส่วนตัว</div>}
                    </>
                  )}
                </div>
              </div>
            </Col>
          ))}
        </Row>
      </Container>
    </div>
  )
}
