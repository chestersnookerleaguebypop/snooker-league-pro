import html2canvas from 'html2canvas'
import toast from 'react-hot-toast'

/**
 * Reliable plain-text clipboard copy (works on HTTPS, localhost, AND HTTP LAN mobile browsers).
 */
export async function copyTextReliable(text, successMsg = '📋 คัดลอกข้อความเรียบร้อย!') {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
    } else {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    toast.success(successMsg)
    return true
  } catch {
    toast.error('ไม่สามารถคัดลอกข้อความได้')
    return false
  }
}

/**
 * Copies a DOM poster element as a PNG image.
 * - On HTTPS / localhost: copies PNG directly to system clipboard (paste straight into LINE).
 * - On Mobile with Web Share API: opens native Share Sheet with PNG file attached (tap LINE directly).
 * - Fallback (HTTP LAN desktop/mobile where browser restricts image clipboard): downloads PNG automatically.
 */
export async function copyOrShareElementImage(element, fileName, backgroundColor) {
  if (!element) return
  const canvas = await html2canvas(element, {
    scale: 2,
    backgroundColor,
    useCORS: true
  })
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('ไม่สามารถสร้างรูปภาพได้')

  // 1) Direct Image Clipboard (works on https:// and http://localhost)
  if (window.isSecureContext && navigator.clipboard && typeof window.ClipboardItem !== 'undefined') {
    try {
      await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })])
      toast.success('🖼️ คัดลอกรูปภาพลงคลิปบอร์ดแล้ว! กดวาง (Paste) ใน LINE ได้เลย')
      return
    } catch {
      // fall through to share/download
    }
  }

  // 2) Mobile Native Share Sheet with image file (works on iOS/Android)
  try {
    const file = new File([blob], fileName, { type: 'image/png' })
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: fileName })
      toast.success('📤 เปิดหน้าต่างแชร์รูปภาพเรียบร้อย!')
      return
    }
  } catch {
    // user cancelled or unsupported -> fall back to download
  }

  // 3) Guaranteed Fallback: download PNG (HTTP LAN blocks programmatic image clipboard for security)
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.download = fileName
  a.href = url
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
  toast('ระบบเบราว์เซอร์บน HTTP LAN บล็อกการ Copy รูปตรงๆ — ดาวน์โหลดเป็นไฟล์ PNG ให้แทนแล้วครับ (บนเว็บจริง HTTPS จะกด Copy รูปได้ทันที!)', {
    duration: 4500
  })
}
