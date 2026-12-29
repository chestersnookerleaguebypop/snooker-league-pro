/**
 * ClubLogo — Reusable White-Label logo rendered across all 4 required surfaces:
 * - navbar      (34px)
 * - leaderboard (compact 28px — intentionally small so it never crowds the scores!)
 * - login       (68px)
 * - poster      (52px)
 */
const SIZE_MAP = {
  navbar: 34,
  leaderboard: 28,
  login: 68,
  poster: 52,
  card: 44
}

export default function ClubLogo({ logoUrl, clubName = 'Club', variant = 'navbar' }) {
  const px = SIZE_MAP[variant] || 34
  const initial = (clubName || 'S').trim().charAt(0).toUpperCase()

  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={clubName}
        style={{
          width: `${px}px`,
          height: `${px}px`,
          borderRadius: variant === 'login' ? '18px' : '10px',
          objectFit: 'cover',
          flexShrink: 0,
          border: '1.5px solid var(--slp-primary)',
          backgroundColor: 'var(--slp-surface-alt)'
        }}
      />
    )
  }

  return (
    <div
      style={{
        width: `${px}px`,
        height: `${px}px`,
        borderRadius: variant === 'login' ? '18px' : '10px',
        background: 'linear-gradient(135deg, var(--slp-primary), var(--slp-accent))',
        color: '#09090b',
        fontWeight: 800,
        fontSize: `${Math.max(13, Math.round(px * 0.44))}px`,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }}
    >
      {initial}
    </div>
  )
}
