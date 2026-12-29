import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Form, Button, Alert } from 'react-bootstrap'
import { Lock } from 'lucide-react'
import toast from 'react-hot-toast'
import { useLeague } from '../../core/leagueContext'
import { appendSecurityLog } from '../../core/securityLogger'
import ClubLogo from '../branding/ClubLogo'

const DEMO_ENABLED = import.meta.env.VITE_DEMO_MODE !== 'false'

export default function LeagueLoginPage() {
  const { league, loginAdmin } = useLeague()
  const navigate = useNavigate()
  const [email, setEmail] = useState(DEMO_ENABLED ? league?.adminEmail || '' : '')
  const [password, setPassword] = useState(DEMO_ENABLED ? league?.adminPass || '1234' : '')
  const [error, setError] = useState('')

  if (!league) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    const res = loginAdmin(email, password)
    if (res.ok) {
      appendSecurityLog({
        leagueSlug: league.slug,
        verdict: 'admin',
        action: `Admin Login สำเร็จ (${email.trim()})`
      })
      toast.success(`เข้าสู่ระบบ Admin ของ ${league.name} สำเร็จ`)
      navigate(`/${league.slug}/admin`)
    } else {
      appendSecurityLog({
        leagueSlug: league.slug,
        verdict: 'bot',
        action: `⚠️ Admin Login ล้มเหลว (${email.trim()})`
      })
      setError(res.message)
    }
  }

  return (
    <div className="d-flex justify-content-center py-3 py-md-5">
      <div className="slp-card p-4 w-100" style={{ maxWidth: 420 }}>
        {/* Club Logo prominently shown on Login Page */}
        <div className="text-center mb-4">
          <div className="d-flex justify-content-center mb-3">
            <ClubLogo logoUrl={league.branding?.logoUrl} clubName={league.name} variant="login" />
          </div>
          <h4 className="fw-bold mb-1">{league.name}</h4>
          <div className="small slp-muted d-flex align-items-center justify-content-center gap-1">
            <Lock size={14} /> Admin Portal Login
          </div>
        </div>

        {error && <Alert variant="danger" className="py-2 small">{error}</Alert>}

        <Form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
          <Form.Group>
            <Form.Label className="small fw-semibold">อีเมลผู้ดูแลลีค (Admin Email)</Form.Label>
            <Form.Control
              type="email"
              className="slp-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Form.Group>
          <Form.Group>
            <Form.Label className="small fw-semibold">รหัสผ่าน</Form.Label>
            <Form.Control
              type="password"
              className="slp-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </Form.Group>
          <Button type="submit" className="slp-btn-primary py-2 w-100">
            เข้าสู่ระบบจัดการลีค
          </Button>
        </Form>

        {DEMO_ENABLED && (
          <div className="slp-card-alt p-2 mt-3 small slp-muted text-center">
            Demo Admin: <strong className="slp-primary-text">{league.adminEmail}</strong> / รหัส <strong>{league.adminPass || '1234'}</strong>
          </div>
        )}
      </div>
    </div>
  )
}
