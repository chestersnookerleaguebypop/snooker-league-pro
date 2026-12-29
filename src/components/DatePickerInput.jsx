import { useState } from 'react'
import { Modal, Button } from 'react-bootstrap'
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react'

const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
]

const WEEKDAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส']

function parseIso(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const now = new Date()
    return { y: now.getFullYear(), m: now.getMonth(), d: now.getDate() }
  }
  const [y, m, d] = iso.split('-').map(Number)
  return { y, m: m - 1, d }
}

function toIso(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

function formatThaiDisplay(iso) {
  if (!iso) return 'เลือกวันที่...'
  const { y, m, d } = parseIso(iso)
  return `${d} ${THAI_MONTHS[m]} ${y + 543}`
}

/**
 * Custom Mobile-First Calendar DatePicker
 * Opens a clean interactive Thai Calendar modal on click — works reliably on iOS, Android & Desktop.
 */
export default function DatePickerInput({ value, onChange, disabled = false, size = 'md', placeholder = 'เลือกวันที่' }) {
  const [open, setOpen] = useState(false)
  const initial = parseIso(value)
  const [viewYear, setViewYear] = useState(initial.y)
  const [viewMonth, setViewMonth] = useState(initial.m)

  const handleOpen = () => {
    if (disabled) return
    const p = parseIso(value)
    setViewYear(p.y)
    setViewMonth(p.m)
    setOpen(true)
  }

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11)
      setViewYear((y) => y - 1)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0)
      setViewYear((y) => y + 1)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay()
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const todayIso = new Date().toISOString().slice(0, 10)

  const cells = []
  for (let i = 0; i < firstDayOfMonth; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  const handleSelectDay = (day) => {
    const iso = toIso(viewYear, viewMonth, day)
    onChange?.(iso)
    setOpen(false)
  }

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={handleOpen}
        className={`slp-input w-100 d-flex align-items-center justify-content-between gap-2 text-start ${
          size === 'sm' ? 'py-1 px-2 small' : 'py-2 px-3'
        }`}
        style={{
          cursor: disabled ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.6 : 1,
          minHeight: size === 'sm' ? 32 : 38
        }}
      >
        <span className="text-truncate">{value ? formatThaiDisplay(value) : placeholder}</span>
        <CalendarIcon size={size === 'sm' ? 14 : 16} className="slp-primary-text flex-shrink-0" />
      </button>

      <Modal show={open} onHide={() => setOpen(false)} centered size="sm">
        <Modal.Header
          closeButton
          className="py-2 px-3"
          style={{ background: 'var(--slp-surface)', color: 'var(--slp-text)', borderColor: 'var(--slp-border)' }}
        >
          <Modal.Title className="fs-6 fw-bold d-flex align-items-center gap-2">
            <CalendarIcon size={16} className="slp-primary-text" /> เลือกวันที่
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-3" style={{ background: 'var(--slp-bg)', color: 'var(--slp-text)' }}>
          {/* Month / Year Navigation */}
          <div className="d-flex justify-content-between align-items-center mb-3">
            <Button size="sm" className="slp-btn-outline p-1" onClick={prevMonth}>
              <ChevronLeft size={16} />
            </Button>
            <div className="fw-bold">
              {THAI_MONTHS[viewMonth]} {viewYear + 543}
            </div>
            <Button size="sm" className="slp-btn-outline p-1" onClick={nextMonth}>
              <ChevronRight size={16} />
            </Button>
          </div>

          {/* Weekday Headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, textAlign: 'center' }} className="mb-1">
            {WEEKDAYS.map((w) => (
              <div key={w} className="small fw-bold slp-muted" style={{ fontSize: '0.75rem' }}>
                {w}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
            {cells.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} />
              const iso = toIso(viewYear, viewMonth, day)
              const isSelected = iso === value
              const isToday = iso === todayIso
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => handleSelectDay(day)}
                  style={{
                    height: 36,
                    borderRadius: 8,
                    border: isToday && !isSelected ? '1px solid var(--slp-accent)' : '1px solid transparent',
                    background: isSelected ? 'var(--slp-primary)' : 'var(--slp-surface)',
                    color: isSelected ? '#09090b' : 'var(--slp-text)',
                    fontWeight: isSelected || isToday ? 800 : 500,
                    fontSize: '0.85rem',
                    cursor: 'pointer'
                  }}
                >
                  {day}
                </button>
              )
            })}
          </div>

          <div className="d-flex justify-content-between mt-3 pt-2" style={{ borderTop: '1px solid var(--slp-border)' }}>
            <Button
              size="sm"
              className="slp-btn-outline py-1 px-2 small"
              onClick={() => {
                onChange?.(todayIso)
                setOpen(false)
              }}
            >
              วันนี้
            </Button>
            <Button size="sm" variant="secondary" className="py-1 px-2 small" onClick={() => setOpen(false)}>
              ปิด
            </Button>
          </div>
        </Modal.Body>
      </Modal>
    </>
  )
}
