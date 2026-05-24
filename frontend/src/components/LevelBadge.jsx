const COLORS = {
  ERROR:    { background: '#fee2e2', color: '#b91c1c', border: '1px solid #fca5a5' },
  CRITICAL: { background: '#fecaca', color: '#7f1d1d', border: '1px solid #f87171' },
  WARNING:  { background: '#fef9c3', color: '#92400e', border: '1px solid #fde047' },
  WARN:     { background: '#fef9c3', color: '#92400e', border: '1px solid #fde047' },
  INFO:     { background: '#dbeafe', color: '#1d4ed8', border: '1px solid #93c5fd' },
  DEBUG:    { background: '#f3f4f6', color: '#4b5563', border: '1px solid #d1d5db' },
  UNKNOWN:  { background: '#f3f4f6', color: '#6b7280', border: '1px solid #e5e7eb' },
}

export default function LevelBadge({ level }) {
  const label = level || 'UNKNOWN'
  const color = COLORS[label.toUpperCase()] || COLORS.UNKNOWN
  return (
    <span style={{ ...color, display: 'inline-block', padding: '1px 7px', borderRadius: '4px', fontSize: '11px', fontWeight: '600' }}>
      {label}
    </span>
  )
}
