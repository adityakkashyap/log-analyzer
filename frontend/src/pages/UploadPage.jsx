import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { uploadLogFile } from '../services/api'

export default function UploadPage() {
  // State Setup (Rerender when value changes)
  const [dragging, setDragging] = useState(false)
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const inputRef = useRef()
  const navigate = useNavigate()

  // Handle file selection - User interaction
  const handleFile = (f) => {
    if (!f.name.endsWith('.log')) {
      setError('Only .log files are accepted.')
      setFile(null)
      return
    }
    setError(null)
    setFile(f)
  }

  // Handle file drop
  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }

  // Handle form submission
  const handleSubmit = async () => {
    if (!file) return
    setLoading(true)
    setError(null)
    try {
      const res = await uploadLogFile(file)
      navigate(`/logs?upload_id=${res.data.upload_id}`)
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Upload failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: 'calc(100vh - 56px)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f9fafb', padding: '24px' }}>
      <div style={{ width: '100%', maxWidth: '480px', background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '40px' }}>
        <h1 style={{ fontSize: '18px', fontWeight: '600', color: '#111827', marginBottom: '6px' }}>Upload a log file</h1>
        <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '24px' }}>
          Accepts <code style={{ fontFamily: 'monospace', background: '#f3f4f6', padding: '2px 6px', borderRadius: '4px', fontSize: '12px' }}>.log</code> files. Entries will be parsed and stored for analysis.
        </p>

        <div
          onClick={() => inputRef.current.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          style={{
            border: `2px dashed ${dragging ? '#6366f1' : '#d1d5db'}`,
            borderRadius: '8px',
            padding: '40px 24px',
            textAlign: 'center',
            cursor: 'pointer',
            background: dragging ? '#eef2ff' : '#fafafa',
            transition: 'all 0.15s',
          }}
        >
          <svg style={{ margin: '0 auto 12px', color: '#9ca3af', display: 'block' }} width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
          </svg>
          {file
            ? <p style={{ fontSize: '14px', fontWeight: '500', color: '#4f46e5' }}>{file.name}</p>
            : <>
                <p style={{ fontSize: '14px', color: '#374151' }}>Drag and drop your file here</p>
                <p style={{ fontSize: '13px', color: '#9ca3af', marginTop: '4px' }}>or <span style={{ color: '#4f46e5', cursor: 'pointer' }}>click to browse</span></p>
              </>
          }
          <input
            ref={inputRef}
            type="file"
            accept=".log"
            style={{ display: 'none' }}
            onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])}
          />
        </div>

        {error && <p style={{ marginTop: '10px', fontSize: '12px', color: '#ef4444' }}>{error}</p>}

        <button
          onClick={handleSubmit}
          disabled={!file || loading}
          style={{
            marginTop: '16px',
            width: '100%',
            background: !file || loading ? '#a5b4fc' : '#4f46e5',
            color: '#fff',
            fontSize: '14px',
            fontWeight: '500',
            padding: '10px',
            borderRadius: '8px',
            border: 'none',
            cursor: !file || loading ? 'not-allowed' : 'pointer',
            transition: 'background 0.15s',
          }}
        >
          {loading ? 'Uploading...' : 'Upload & Analyze'}
        </button>
      </div>
    </div>
  )
}
