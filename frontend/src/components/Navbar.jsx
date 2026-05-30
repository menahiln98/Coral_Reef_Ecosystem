import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const links = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About' },
    { to: '/coral-classifier', label: 'Coral Classifier' },
    { to: '/fish-identifier', label: 'Fish Identifier' },
    { to: '/reef-analysis', label: 'Reef Analysis' },
    { to: '/dashboard', label: 'Dashboard' },
  ]

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      padding: '16px 60px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: scrolled ? 'rgba(2,11,24,0.95)' : 'transparent',
      backdropFilter: scrolled ? 'blur(20px)' : 'none',
      borderBottom: scrolled ? '1px solid rgba(0,212,224,0.15)' : 'none',
      transition: 'all 0.3s ease'
    }}>
      <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 26 }}>🪸</span>
        <span style={{
          fontFamily: 'Poppins', fontWeight: 700, fontSize: 20,
          background: 'linear-gradient(135deg, #00D4E0, #00C9A7)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
        }}>ReefWatch AI</span>
      </Link>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        {links.map(link => (
          <Link key={link.to} to={link.to} style={{
            textDecoration: 'none',
            padding: '8px 16px',
            borderRadius: 20,
            fontSize: 14,
            fontWeight: 500,
            color: location.pathname === link.to ? '#00D4E0' : 'rgba(255,255,255,0.8)',
            background: location.pathname === link.to ? 'rgba(0,212,224,0.1)' : 'transparent',
            border: location.pathname === link.to ? '1px solid rgba(0,212,224,0.3)' : '1px solid transparent',
            transition: 'all 0.2s ease'
          }}>{link.label}</Link>
        ))}
      </div>
    </nav>
  )
}