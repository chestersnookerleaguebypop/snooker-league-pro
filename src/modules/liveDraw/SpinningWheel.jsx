const SLICE_PALETTE = [
  '#10b981', '#0ea5e9', '#f59e0b', '#ef4444',
  '#8b5cf6', '#ec4899', '#14b8a6', '#f97316',
  '#3b82f6', '#84cc16', '#eab308', '#06b6d4'
]

function polarToCartesian(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad)
  }
}

function describeSlice(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle)
  const end = polarToCartesian(cx, cy, r, startAngle)
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1'
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`
}

/**
 * Interactive SVG Spinning Wheel
 * Slice i spans [i * sliceDeg, (i+1) * sliceDeg] clockwise starting from 12 o'clock (0 deg).
 * Pointer sits fixed at 12 o'clock.
 */
export default function SpinningWheel({ items = [], rotation = 0, spinning = false, onSpinClick, disabled = false }) {
  const size = 320
  const cx = size / 2
  const cy = size / 2
  const radius = 146
  const count = items.length

  return (
    <div className="d-flex flex-column align-items-center position-relative select-none" style={{ maxWidth: 340, margin: '0 auto' }}>
      {/* Fixed Golden Top Pointer (12 o'clock) */}
      <div
        style={{
          width: 0,
          height: 0,
          borderLeft: '14px solid transparent',
          borderRight: '14px solid transparent',
          borderTop: '24px solid #facc15',
          filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.6))',
          marginBottom: '-10px',
          zIndex: 5
        }}
      />

      {/* Wheel SVG */}
      <div
        style={{
          width: '100%',
          maxWidth: size,
          aspectRatio: '1 / 1',
          borderRadius: '50%',
          boxShadow: spinning
            ? '0 0 32px rgba(250, 204, 21, 0.45), 0 12px 32px rgba(0,0,0,0.5)'
            : '0 10px 28px rgba(0,0,0,0.45)',
          position: 'relative'
        }}
      >
        <svg
          viewBox={`0 0 ${size} ${size}`}
          style={{
            width: '100%',
            height: '100%',
            transform: `rotate(${rotation}deg)`,
            transition: spinning ? 'transform 3.6s cubic-bezier(0.12, 0.86, 0.18, 1)' : 'none'
          }}
        >
          {/* Outer Rim */}
          <circle cx={cx} cy={cy} r={radius + 10} fill="#1e293b" stroke="#facc15" strokeWidth="4" />

          {count === 0 ? (
            <g>
              <circle cx={cx} cy={cy} r={radius} fill="#334155" />
              <text x={cx} y={cy} textAnchor="middle" fill="#cbd5e1" fontSize="14" fontWeight="700">
                จับครบทุกคนแล้ว!
              </text>
            </g>
          ) : count === 1 ? (
            <g>
              <circle cx={cx} cy={cy} r={radius} fill={SLICE_PALETTE[0]} stroke="#0f172a" strokeWidth="2" />
              <text x={cx} y={cy - 45} textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="800">
                {items[0].name.slice(0, 16)}
              </text>
            </g>
          ) : (
            items.map((item, idx) => {
              const sliceDeg = 360 / count
              const startDeg = idx * sliceDeg
              const endDeg = (idx + 1) * sliceDeg
              const midDeg = startDeg + sliceDeg / 2
              const color = SLICE_PALETTE[idx % SLICE_PALETTE.length]
              const fontSize = count > 20 ? 8 : count > 12 ? 10 : count > 8 ? 11.5 : 13
              const labelText = item.name.length > 13 ? item.name.slice(0, 12) + '…' : item.name
              const textPos = polarToCartesian(cx, cy, radius * 0.64, midDeg)

              return (
                <g key={item.id}>
                  <path d={describeSlice(cx, cy, radius, startDeg, endDeg)} fill={color} stroke="#0f172a" strokeWidth="1.5" />
                  <text
                    x={textPos.x}
                    y={textPos.y}
                    fill="#ffffff"
                    fontSize={fontSize}
                    fontWeight="800"
                    textAnchor="middle"
                    dominantBaseline="central"
                    transform={`rotate(${midDeg - 90}, ${textPos.x}, ${textPos.y})`}
                    style={{ textShadow: '0 1px 3px rgba(0,0,0,0.85)' }}
                  >
                    {labelText}
                  </text>
                </g>
              )
            })
          )}
        </svg>

        {/* Center Spin Hub Button */}
        <button
          type="button"
          disabled={disabled || spinning || count === 0}
          onClick={onSpinClick}
          title="กดเพื่อหมุนวงล้อ"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 66,
            height: 66,
            borderRadius: '50%',
            border: '4px solid #facc15',
            background: 'linear-gradient(135deg, #0f172a, #1e293b)',
            color: '#facc15',
            fontWeight: 900,
            fontSize: '0.82rem',
            cursor: disabled || spinning || count === 0 ? 'not-allowed' : 'pointer',
            boxShadow: '0 4px 16px rgba(0,0,0,0.65)',
            zIndex: 6
          }}
        >
          {spinning ? '⚡' : 'SPIN'}
        </button>
      </div>
    </div>
  )
}
