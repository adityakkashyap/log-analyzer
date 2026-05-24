import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import {
  PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
} from 'recharts'
import { getAnalytics, getUploads } from '../services/api'

const LEVEL_COLORS = {
  INFO:     '#6366f1',
  DEBUG:    '#94a3b8',
  WARNING:  '#f59e0b',
  WARN:     '#f59e0b',
  ERROR:    '#ef4444',
  CRITICAL: '#991b1b',
  UNKNOWN:  '#e5e7eb',
}

export default function DashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [uploads, setUploads] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(false)
  const [selectedUpload, setSelectedUpload] = useState(searchParams.get('upload_id') || '')

  useEffect(() => {
    getUploads().then((r) => {
      setUploads(r.data)
      if (!selectedUpload && r.data.length > 0) {
        setSelectedUpload(r.data[0].upload_id)
      }
    }).catch(() => {})
  }, []) // Empty - Run once (on load)

  useEffect(() => {
    if (!selectedUpload) return
    setLoading(true)
    getAnalytics(selectedUpload)
      .then((r) => setAnalytics(r.data))
      .catch(() => setAnalytics(null))
      .finally(() => setLoading(false))
  }, [selectedUpload]) // Run when selectedUpload changes

  const handleSelect = (e) => {
    setSelectedUpload(e.target.value)
    setSearchParams({ upload_id: e.target.value })
  }

  const currentUpload = uploads.find((u) => u.upload_id === selectedUpload)

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        <div style={styles.pageHeader}>
          <div>
            <h1 style={styles.pageTitle}>Dashboard</h1>
            <p style={styles.pageSubtitle}>Analytics for the selected upload</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <select value={selectedUpload} onChange={handleSelect} style={styles.select}>
              {uploads.map((u) => (
                <option key={u.upload_id} value={u.upload_id}>{u.filename}</option>
              ))}
            </select>
            {selectedUpload && (
              <Link to={`/logs?upload_id=${selectedUpload}`} style={styles.link}>View logs &rarr;</Link>
            )}
          </div>
        </div>

        {loading && <p style={{ fontSize: '13px', color: '#9ca3af' }}>Loading...</p>}

        {!loading && analytics && (
          <>
            <div style={styles.statGrid}>
              <StatCard label="Total Entries" value={analytics.total_entries} large />
              <StatCard label="File" value={currentUpload?.filename || '—'} mono />
              <StatCard label="Uploaded" value={currentUpload?.created_at ? new Date(currentUpload.created_at).toLocaleString() : '—'} />
            </div>

            <div style={styles.chartGrid}>
              <ChartCard title="Entries by Level">
                {analytics.by_level.length > 0 ? (
                  <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                      <Pie data={analytics.by_level} dataKey="count" nameKey="level" cx="50%" cy="50%" outerRadius={85} innerRadius={40}>
                        {analytics.by_level.map((entry) => (
                          <Cell key={entry.level} fill={LEVEL_COLORS[entry.level] || '#e5e7eb'} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ fontSize: 12 }} />
                      <Legend iconSize={10} wrapperStyle={{ fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : <Empty />}
              </ChartCard>

              <ChartCard title="Top Sources">
                {analytics.top_sources.length > 0 ? (
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={analytics.top_sources} layout="vertical" margin={{ left: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                      <XAxis type="number" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis dataKey="source" type="category" width={90} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ fontSize: 12 }} />
                      <Bar dataKey="count" fill="#4f46e5" radius={[0, 3, 3, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : <Empty />}
              </ChartCard>
            </div>

            <ChartCard title="Entries Over Time (hourly)">
              {analytics.timeline.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={analytics.timeline}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                    <XAxis dataKey="bucket" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ fontSize: 12 }} />
                    <Bar dataKey="count" fill="#4f46e5" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <Empty message="No timestamped entries available." />}
            </ChartCard>
          </>
        )}

        {!loading && !analytics && (
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '48px', textAlign: 'center' }}>
            <p style={{ fontSize: '13px', color: '#9ca3af' }}>No data available. <Link to="/" style={{ color: '#4f46e5' }}>Upload a log file</Link> first.</p>
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ label, value, large, mono }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '16px 20px' }}>
      <p style={{ fontSize: '11px', fontWeight: '500', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '6px' }}>{label}</p>
      <p style={{ fontSize: large ? '28px' : '13px', fontWeight: '600', color: '#111827', fontFamily: mono ? 'monospace' : 'inherit', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value}</p>
    </div>
  )
}

function ChartCard({ title, children }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '20px', marginBottom: '16px' }}>
      <p style={{ fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '16px' }}>{title}</p>
      {children}
    </div>
  )
}

function Empty({ message = 'No data available.' }) {
  return <p style={{ fontSize: '12px', color: '#9ca3af', textAlign: 'center', padding: '40px 0' }}>{message}</p>
}

const styles = {
  page: { background: '#f9fafb', minHeight: 'calc(100vh - 56px)', padding: '32px 40px' },
  container: { maxWidth: '1100px', margin: '0 auto' },
  pageHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' },
  pageTitle: { fontSize: '16px', fontWeight: '600', color: '#111827', marginBottom: '2px' },
  pageSubtitle: { fontSize: '12px', color: '#9ca3af' },
  link: { fontSize: '13px', color: '#4f46e5', textDecoration: 'none', fontWeight: '500' },
  select: { border: '1px solid #e5e7eb', borderRadius: '6px', padding: '6px 10px', fontSize: '13px', color: '#374151', background: '#fff', outline: 'none' },
  statGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '16px' },
  chartGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '0' },
}
