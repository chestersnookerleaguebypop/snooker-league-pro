/**
 * Subscription Expiry Guard
 * RULE: Expiry warnings & write-locks apply ONLY to Admin views.
 * Regular players / public visitors MUST NEVER know or see that the league subscription expired.
 */
export function getExpiryStatus(expiresAt) {
  if (!expiresAt) {
    return {
      isExpired: false,
      daysLeft: null,
      isExpiringSoon: false,
      statusBadge: 'Active (ไม่จำกัดวัน)'
    }
  }

  const now = new Date()
  const exp = new Date(expiresAt)
  const diffMs = exp.getTime() - now.getTime()
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
  const isExpired = diffMs < 0
  const isExpiringSoon = !isExpired && daysLeft <= 7

  return {
    isExpired,
    daysLeft,
    isExpiringSoon,
    expiresAt,
    statusBadge: isExpired
      ? `หมดอายุแล้ว (${Math.abs(daysLeft)} วัน)`
      : isExpiringSoon
      ? `ใกล้หมดอายุ (เหลือ ${daysLeft} วัน)`
      : `ใช้งานปกติ (เหลือ ${daysLeft} วัน)`
  }
}
