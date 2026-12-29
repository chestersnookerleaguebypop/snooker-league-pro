/**
 * Reusable PlayerAvatar component
 * Displays uploaded player photo ONLY when showPhoto (features.playerAvatar, Pro+) is true.
 */
export default function PlayerAvatar({ avatarUrl, name = 'P', size = 32, showPhoto = true }) {
  const initial = (name || 'P').trim().charAt(0).toUpperCase()

  if (showPhoto && avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        loading="lazy"
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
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
        width: size,
        height: size,
        borderRadius: '50%',
        background: 'var(--slp-surface-alt)',
        border: '1px solid var(--slp-border)',
        color: 'var(--slp-primary)',
        fontWeight: 800,
        fontSize: Math.max(11, Math.round(size * 0.42)),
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
