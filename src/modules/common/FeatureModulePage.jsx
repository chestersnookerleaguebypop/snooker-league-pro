import { Badge } from 'react-bootstrap'
import { Lock } from 'lucide-react'
import { useLeague } from '../../core/leagueContext'

export default function FeatureModulePage({ title, subtitle, featureKey, phaseNote = 'เฟส 2' }) {
  const { league, features } = useLeague()
  if (!league) return null

  const enabled = !featureKey || Boolean(features[featureKey])

  return (
    <div className="slp-card p-4 text-center">
      {!enabled ? (
        <>
          <Lock size={34} className="slp-muted mb-2" />
          <h5 className="fw-bold mb-1">ฟังก์ชันนี้ไม่ได้เปิดใช้งานในลีคนี้</h5>
          <p className="small slp-muted mb-0">
            แอดมินหรือเจ้าของระบบสามารถเปิดใช้งานหรืออัปเกรดแพ็กเกจได้ทันที
          </p>
        </>
      ) : (
        <>
          <Badge bg="info" text="dark" className="mb-2">Module Ready • {phaseNote}</Badge>
          <h4 className="fw-bold mb-2">{title}</h4>
          <p className="small slp-muted mb-0">{subtitle}</p>
        </>
      )}
    </div>
  )
}
