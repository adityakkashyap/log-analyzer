import { NavLink } from 'react-router-dom'

const navStyle = {
  background: '#fff',
  borderBottom: '1px solid #e5e7eb',
  padding: '0 32px',
  height: '56px',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
}

const brandStyle = {
  fontSize: '14px',
  fontWeight: '600',
  color: '#111827',
  marginRight: '16px',
  letterSpacing: '-0.01em',
}

export default function Navbar() {
  const linkStyle = (isActive) => ({
    fontSize: '14px',
    fontWeight: '500',
    color: isActive ? '#4f46e5' : '#6b7280',
    textDecoration: 'none',
    padding: '4px 10px',
    borderRadius: '6px',
    background: isActive ? '#eef2ff' : 'transparent',
    transition: 'all 0.15s',
  })

  return (
    <nav style={navStyle}>
      <span style={brandStyle}>Log Analyzer</span>
      <NavLink to="/" style={({ isActive }) => linkStyle(isActive)} end>Upload</NavLink>
      <NavLink to="/logs" style={({ isActive }) => linkStyle(isActive)}>Logs</NavLink>
      <NavLink to="/dashboard" style={({ isActive }) => linkStyle(isActive)}>Dashboard</NavLink>
    </nav>
  )
}
