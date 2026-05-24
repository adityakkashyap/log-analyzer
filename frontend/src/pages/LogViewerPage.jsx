import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { getLogs, getUploads } from '../services/api'
import LevelBadge from '../components/LevelBadge'

const LEVELS = ['', 'DEBUG', 'INFO', 'WARNING', 'ERROR', 'CRITICAL']

export default function LogViewerPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [logs, setLogs] = useState([])
  const [uploads, setUploads] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const PAGE_SIZE = 20
  const [page, setPage] = useState(0)

  const [filters, setFilters] = useState({
    upload_id: searchParams.get('upload_id') || '',
    level: '',
    source: '',
    from_date: '',
    to_date: '',
  })

  // Fetch uploads on component mount
  useEffect(() => {
    getUploads().then((r) => setUploads(r.data)).catch(() => {})
  }, [])

  useEffect(() => {
    fetchLogs()
  }, [])

  // Fetch logs with current filters and page
  const fetchLogs = async (currentPage = page) => {
    setLoading(true)
    setError(null)
    try {
      const params = Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v !== '' && v !== null)
      )
      params.skip = currentPage * PAGE_SIZE
      params.limit = PAGE_SIZE
      const res = await getLogs(params)
      setLogs(res.data)
    } catch {
      setError('Failed to load logs.')
    } finally {
      setLoading(false)
    }
  }

  const handleFilter = (e) => {
    e.preventDefault()
    setSearchParams(filters.upload_id ? { upload_id: filters.upload_id } : {})
    setPage(0)
    fetchLogs(0)
  }

  const handleReset = () => {
    setFilters({ upload_id: '', level: '', source: '', from_date: '', to_date: '' })
    setPage(0)
  }

  const handlePrev = () => {
    const newPage = page - 1
    setPage(newPage)
    fetchLogs(newPage)
  }

  const handleNext = () => {
    const newPage = page + 1
    setPage(newPage)
    fetchLogs(newPage)
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        <div style={styles.pageHeader}>
          <div>
            <h1 style={styles.pageTitle}>Log Viewer</h1>
            <p style={styles.pageSubtitle}>Browse and filter parsed log entries</p>
          </div>
          {filters.upload_id && (
            <Link to={`/dashboard?upload_id=${filters.upload_id}`} style={styles.link}>
              View analytics &rarr;
            </Link>
          )}
        </div>

        <form onSubmit={handleFilter} style={styles.filterBar}>
          <Field label="Upload">
            <select value={filters.upload_id} onChange={(e) => setFilters({ ...filters, upload_id: e.target.value })} style={styles.input}>
              <option value="">All uploads</option>
              {uploads.map((u) => (
                <option key={u.upload_id} value={u.upload_id}>{u.filename} ({u.entry_count})</option>
              ))}
            </select>
          </Field>
          <Field label="Level">
            <select value={filters.level} onChange={(e) => setFilters({ ...filters, level: e.target.value })} style={styles.input}>
              {LEVELS.map((l) => <option key={l} value={l}>{l || 'All'}</option>)}
            </select>
          </Field>
          <Field label="Source">
            <input value={filters.source} onChange={(e) => setFilters({ ...filters, source: e.target.value })} placeholder="app.api" style={{ ...styles.input, width: '120px' }} />
          </Field>
          <Field label="From">
            <input type="datetime-local" value={filters.from_date} onChange={(e) => setFilters({ ...filters, from_date: e.target.value })} style={styles.input} />
          </Field>
          <Field label="To">
            <input type="datetime-local" value={filters.to_date} onChange={(e) => setFilters({ ...filters, to_date: e.target.value })} style={styles.input} />
          </Field>
          <div style={{ display: 'flex', gap: '8px', alignSelf: 'flex-end' }}>
            <button type="submit" style={styles.btnPrimary}>Apply</button>
            <button type="button" onClick={handleReset} style={styles.btnSecondary}>Reset</button>
          </div>
        </form>

        {error && <p style={{ fontSize: '12px', color: '#ef4444', marginBottom: '12px' }}>{error}</p>}

        <div style={styles.card}>
          <div style={styles.tableHeader}>
            <span style={{ fontSize: '12px', color: '#9ca3af' }}>
              {loading ? 'Loading...' : `${logs.length} entries (page ${page + 1})`}
            </span>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button onClick={handlePrev} disabled={page === 0} style={page === 0 ? styles.btnDisabled : styles.btnSecondary}>← Prev</button>
              <button onClick={handleNext} disabled={logs.length < PAGE_SIZE} style={logs.length < PAGE_SIZE ? styles.btnDisabled : styles.btnSecondary}>Next →</button>
            </div>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.thead}>
                  <th style={styles.th}>Timestamp</th>
                  <th style={styles.th}>Level</th>
                  <th style={styles.th}>Source</th>
                  <th style={styles.th}>Message</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} style={styles.tr}>
                    <td style={{ ...styles.td, color: '#9ca3af', fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
                      {log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}
                    </td>
                    <td style={styles.td}><LevelBadge level={log.level} /></td>
                    <td style={{ ...styles.td, fontFamily: 'monospace', color: '#6b7280' }}>{log.source || '—'}</td>
                    <td style={{ ...styles.td, fontFamily: 'monospace', maxWidth: '480px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{log.message}</td>
                  </tr>
                ))}
                {!loading && logs.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ padding: '48px', textAlign: 'center', color: '#9ca3af', fontSize: '13px' }}>No entries found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <label style={{ fontSize: '11px', fontWeight: '500', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</label>
      {children}
    </div>
  )
}

const styles = {
  page: { background: '#f9fafb', minHeight: 'calc(100vh - 56px)', padding: '32px 40px' },
  container: { maxWidth: '1280px', margin: '0 auto' },
  pageHeader: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px' },
  pageTitle: { fontSize: '16px', fontWeight: '600', color: '#111827', marginBottom: '2px' },
  pageSubtitle: { fontSize: '12px', color: '#9ca3af' },
  link: { fontSize: '13px', color: '#4f46e5', textDecoration: 'none', fontWeight: '500' },
  filterBar: { background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '16px', marginBottom: '16px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'flex-start' },
  input: { border: '1px solid #e5e7eb', borderRadius: '6px', padding: '6px 10px', fontSize: '13px', color: '#374151', background: '#fff', outline: 'none' },
  btnPrimary: { background: '#4f46e5', color: '#fff', fontSize: '13px', fontWeight: '500', padding: '7px 16px', borderRadius: '6px', border: 'none', cursor: 'pointer' },
  btnSecondary: { background: '#f9fafb', color: '#374151', fontSize: '13px', fontWeight: '500', padding: '7px 14px', borderRadius: '6px', border: '1px solid #e5e7eb', cursor: 'pointer' },
  card: { background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden' },
  tableHeader: { padding: '10px 16px', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  btnDisabled: { background: '#f3f4f6', color: '#d1d5db', fontSize: '12px', padding: '5px 10px', borderRadius: '6px', border: '1px solid #e5e7eb', cursor: 'not-allowed' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '12px' },
  thead: { background: '#f9fafb' },
  th: { padding: '8px 16px', textAlign: 'left', fontSize: '11px', fontWeight: '500', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.04em', borderBottom: '1px solid #f3f4f6' },
  tr: { borderBottom: '1px solid #f9fafb' },
  td: { padding: '10px 16px', color: '#374151', fontSize: '12px' },
}
