export const LAYOUT_STYLES = {
  classic: {
    id: 'classic',
    nameTh: 'Classic League',
    nameEn: 'Classic League',
    descTh: 'ตารางมาตรฐาน ครบเครื่อง อ่านง่าย ชัดเจนทั้งมือถือและจอคอม',
    descEn: 'Balanced classic leaderboard cards & clean table layout'
  },
  broadcast: {
    id: 'broadcast',
    nameTh: 'Pro Broadcast',
    nameEn: 'Pro Broadcast',
    descTh: 'สไตล์ถ่ายทอดสดสนุกเกอร์โลก กราฟิกคมเข้ม เน้นอันดับและแต้มเด่น',
    descEn: 'Bold TV broadcast scoreboard styling with sharp accent bars'
  },
  minimal: {
    id: 'minimal',
    nameTh: 'Minimal Clean',
    nameEn: 'Minimal Clean',
    descTh: 'สไตล์สโมสรพรีเมียม เรียบหรู โปร่ง สบายตา ใช้งานง่าย',
    descEn: 'Refined club aesthetic with generous spacing and crisp typography'
  }
}

export const THEME_PRESETS = {
  classic_snooker: {
    id: 'classic_snooker',
    nameTh: 'Classic Snooker',
    nameEn: 'Classic Snooker',
    badge: '🟢 เขียวสักหลาด + ทอง',
    defaultLayout: 'classic',
    isLight: false,
    colors: {
      bg: '#061a12',
      surface: '#0c291d',
      surfaceAlt: '#133a2a',
      primary: '#10b981',
      accent: '#facc15',
      text: '#f8fafc',
      textMuted: '#94b8a8',
      border: '#1f4e3a'
    }
  },
  midnight_neon: {
    id: 'midnight_neon',
    nameTh: 'Midnight Neon',
    nameEn: 'Midnight Neon',
    badge: '🔵 น้ำเงินเข้ม + ฟ้าไซเบอร์',
    defaultLayout: 'classic',
    isLight: false,
    colors: {
      bg: '#0b1120',
      surface: '#152036',
      surfaceAlt: '#1e2c48',
      primary: '#38bdf8',
      accent: '#f59e0b',
      text: '#f8fafc',
      textMuted: '#94a3b8',
      border: '#273857'
    }
  },
  royal_vip: {
    id: 'royal_vip',
    nameTh: 'Royal VIP',
    nameEn: 'Royal VIP',
    badge: '🟡 ดำหรู + ทองแชมป์เปี้ยน',
    defaultLayout: 'broadcast',
    isLight: false,
    colors: {
      bg: '#09090b',
      surface: '#16161a',
      surfaceAlt: '#222228',
      primary: '#eab308',
      accent: '#f97316',
      text: '#fafafa',
      textMuted: '#a1a1aa',
      border: '#322c1d'
    }
  },
  championship_red: {
    id: 'championship_red',
    nameTh: 'Championship Red',
    nameEn: 'Championship Red',
    badge: '🔴 ดำเข้ม + แดงดุดัน',
    defaultLayout: 'broadcast',
    isLight: false,
    colors: {
      bg: '#12080a',
      surface: '#1f1014',
      surfaceAlt: '#2d171d',
      primary: '#ef4444',
      accent: '#fbbf24',
      text: '#fff7f7',
      textMuted: '#bfa3a8',
      border: '#47212a'
    }
  },
  clean_light: {
    id: 'clean_light',
    nameTh: 'Clean Light Pro',
    nameEn: 'Clean Light Pro',
    badge: '⚪ ขาวสว่าง สะอาดตา',
    defaultLayout: 'minimal',
    isLight: true,
    colors: {
      bg: '#f1f5f9',
      surface: '#ffffff',
      surfaceAlt: '#f8fafc',
      primary: '#0f766e',
      accent: '#d97706',
      text: '#0f172a',
      textMuted: '#64748b',
      border: '#cbd5e1'
    }
  }
}

export function resolveTheme(branding = {}) {
  const presetKey = branding.themePreset && THEME_PRESETS[branding.themePreset]
    ? branding.themePreset
    : 'midnight_neon'
  const preset = THEME_PRESETS[presetKey]
  const layout = branding.layoutStyle && LAYOUT_STYLES[branding.layoutStyle]
    ? branding.layoutStyle
    : preset.defaultLayout

  const custom = branding.useCustomColors && branding.customColors ? branding.customColors : {}
  const colors = {
    ...preset.colors,
    ...(custom.bg ? { bg: custom.bg } : {}),
    ...(custom.surface ? { surface: custom.surface } : {}),
    ...(custom.primary ? { primary: custom.primary } : {}),
    ...(custom.accent ? { accent: custom.accent } : {})
  }

  // Auto-detect light/dark based on background luminance if custom bg is set
  const isLight = custom.bg ? isColorLight(colors.bg) : preset.isLight
  if (custom.bg) {
    colors.text = isLight ? '#0f172a' : '#f8fafc'
    colors.textMuted = isLight ? '#475569' : '#94a3b8'
    colors.border = isLight ? '#cbd5e1' : 'rgba(255,255,255,0.14)'
  }

  return {
    presetId: presetKey,
    layout,
    isLight,
    colors
  }
}

function isColorLight(hex) {
  if (!hex || typeof hex !== 'string' || !hex.startsWith('#') || hex.length < 7) return false
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.62
}

export function applyThemeToDocument(branding) {
  const resolved = resolveTheme(branding)
  const root = document.documentElement
  root.style.setProperty('--slp-bg', resolved.colors.bg)
  root.style.setProperty('--slp-surface', resolved.colors.surface)
  root.style.setProperty('--slp-surface-alt', resolved.colors.surfaceAlt)
  root.style.setProperty('--slp-primary', resolved.colors.primary)
  root.style.setProperty('--slp-accent', resolved.colors.accent)
  root.style.setProperty('--slp-text', resolved.colors.text)
  root.style.setProperty('--slp-text-muted', resolved.colors.textMuted)
  root.style.setProperty('--slp-border', resolved.colors.border)
  root.setAttribute('data-slp-layout', resolved.layout)
  root.setAttribute('data-slp-mode', resolved.isLight ? 'light' : 'dark')
  return resolved
}
