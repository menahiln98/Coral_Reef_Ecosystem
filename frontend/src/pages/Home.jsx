import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const HERO_IMG = 'https://i.pinimg.com/1200x/af/c5/a6/afc5a6267e945e4fff33b44118737f6a.jpg'
const CORAL_IMG = 'https://i.pinimg.com/1200x/53/d9/82/53d982936c2a57f435448699b7175801.jpg'
const FISH_IMG = 'https://i.pinimg.com/736x/81/9a/80/819a80b75255fd0977fce28915c726d9.jpg'
const REEF_IMG = ' https://i.pinimg.com/736x/b6/75/df/b675df536dc484fb6a2be4e14ca9a95f.jpg'

export default function Home() {
  const navigate = useNavigate()
  const heroRef = useRef(null)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [stats, setStats] = useState(null)

  useEffect(() => {
    fetch('http://127.0.0.1:5000/api/dashboard-stats')
      .then(r => r.json())
      .then(d => setStats(d))
      .catch(() => {})
  }, [])

  useEffect(() => {
    const handleMouse = (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 30
      const y = (e.clientY / window.innerHeight - 0.5) * 30
      setMousePos({ x, y })
    }
    window.addEventListener('mousemove', handleMouse)
    return () => window.removeEventListener('mousemove', handleMouse)
  }, [])

  return (
    <div style={{ background: 'var(--ocean-deep)', minHeight: '100vh' }}>

      {/* ── HERO ── */}
      <section ref={heroRef} style={{
        height: '100vh', position: 'relative', overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: '80px'
      }}>
        <img src={HERO_IMG} alt="coral reef" style={{
          position: 'absolute', inset: 0, width: '100%', height: '100%',
          objectFit: 'cover',
          transform: `translate(${mousePos.x}px, ${mousePos.y}px) scale(1.08)`,
          transition: 'transform 0.1s ease-out'
        }} />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to bottom, rgba(2,11,24,0.3) 0%, rgba(2,11,24,0.7) 70%, rgba(2,11,24,1) 100%)'
        }} />

        {/* floating bubbles */}
        {[...Array(8)].map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            width: `${8 + i * 6}px`, height: `${8 + i * 6}px`,
            borderRadius: '50%',
            background: 'rgba(0,212,224,0.15)',
            border: '1px solid rgba(0,212,224,0.3)',
            left: `${10 + i * 12}%`,
            bottom: `${15 + (i % 3) * 20}%`,
            animation: `float ${3 + i * 0.5}s ease-in-out infinite`,
            animationDelay: `${i * 0.3}s`
          }} />
        ))}

        <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '0 20px' }}>
          <div style={{
            display: 'inline-block', background: 'rgba(0,212,224,0.1)',
            border: '1px solid rgba(0,212,224,0.3)', borderRadius: 50,
            padding: '7px 20px', marginBottom: 24,
            fontSize: 13, color: 'var(--aqua)', fontWeight: 500, letterSpacing: 2
          }}>🌊 AI-POWERED REEF MONITORING</div>

          <h1 style={{
            fontSize: 'clamp(2.5rem, 6vw, 5rem)',
            fontFamily: 'Poppins', fontWeight: 800, lineHeight: 1.1,
            marginBottom: 24
          }}>
            Protecting Our <br />
            <span style={{
              background: 'linear-gradient(135deg, #00D4E0, #00C9A7)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
            }}>Coral Reefs</span>
            <br /> With AI
          </h1>

          <p style={{
            fontSize: '1.2rem', color: 'rgba(255,255,255,0.75)',
            maxWidth: 580, margin: '0 auto 40px', lineHeight: 1.7
          }}>
            Advanced deep learning system that classifies coral health,
            identifies reef fish species, and mines ecosystem patterns
            across 26,000+ global reef sites.
          </p>

          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="aqua-btn" onClick={() => navigate('/coral-classifier')}>
              🪸 Classify Coral
            </button>
            <button className="outline-btn" onClick={() => navigate('/fish-identifier')}>
              🐠 Identify Fish
            </button>
          </div>

          {/* scroll indicator */}
          <div style={{ marginTop: 60, animation: 'float 2s ease-in-out infinite' }}>
            <div style={{
              width: 28, height: 48, border: '2px solid rgba(0,212,224,0.5)',
              borderRadius: 14, margin: '0 auto', display: 'flex',
              alignItems: 'flex-start', justifyContent: 'center', paddingTop: 6
            }}>
              <div style={{
                width: 4, height: 10, background: 'var(--aqua)',
                borderRadius: 2, animation: 'scrollDot 2s ease-in-out infinite'
              }} />
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section style={{ padding: '80px 60px', maxWidth: 1200, margin: '0 auto' }}>
        <p className="section-title">Reef Ecosystem Intelligence</p>
        <p className="section-sub">Real insights from global reef monitoring data</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 20 }}>
          {[
            { num: stats ? `${stats.total_sites?.toLocaleString()}` : '26,749', label: 'Reef Sites Analyzed', icon: '🌍' },
            { num: stats ? `${stats.pct_bleached}%` : '43.8%', label: 'Sites Bleached', icon: '⚠️' },
            { num: stats ? `${stats.coral_model_accuracy}%` : '97.56%', label: 'Coral AI Accuracy', icon: '🎯' },
            { num: stats ? `${stats.fish_model_accuracy}%` : '98.76%', label: 'Fish AI Accuracy', icon: '🐠' },
            { num: stats ? `${stats.countries_monitored}` : '70+', label: 'Countries Covered', icon: '🗺️' },
            { num: stats ? `${stats.total_rules}` : '130', label: 'Ecosystem Rules Mined', icon: '🔬' },
          ].map((s, i) => (
            <div key={i} className="stat-card">
              <div style={{ fontSize: 32, marginBottom: 10 }}>{s.icon}</div>
              <div className="stat-number">{s.num}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section style={{ padding: '60px 60px 100px', maxWidth: 1200, margin: '0 auto' }}>
        <p className="section-title">Three Modules, One Vision</p>
        <p className="section-sub">A complete ecosystem health assessment pipeline</p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 28 }}>
          {[
            {
              img: CORAL_IMG,
              icon: '🪸', title: 'Coral Health Classifier',
              desc: 'Upload an underwater coral image and our ResNet50 model instantly classifies it as Healthy, Bleached, or Dead with 97.56% accuracy. Transfer learning + fine-tuning on 10,000+ coral images.',
              btn: 'Try Coral Classifier', path: '/coral-classifier',
              tag: 'Module 1 — Deep Learning'
            },
            {
              img: FISH_IMG,
              icon: '🐠', title: 'Reef Fish Identifier',
              desc: 'Identify 13 reef fish species from a single image using our VGG16 model trained on 27,000+ underwater images with 98.76% accuracy. Fish presence is a key coral health indicator.',
              btn: 'Try Fish Identifier', path: '/fish-identifier',
              tag: 'Module 2 — Deep Learning'
            },
            {
              img: REEF_IMG,
              icon: '🔬', title: 'Ecosystem Data Mining',
              desc: 'Explore 130+ association rules, K-means reef clusters, and DBSCAN outlier detection across 40 years of global reef data. Discover which environmental factors drive coral collapse.',
              btn: 'Explore Analysis', path: '/reef-analysis',
              tag: 'Module 3 — Data Mining'
            }
          ].map((f, i) => (
            <div key={i} className="glass-card" style={{ overflow: 'hidden', transition: 'transform 0.3s ease' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-8px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={{ height: 220, overflow: 'hidden', position: 'relative' }}>
                <img src={f.img} alt={f.title} style={{
                  width: '100%', height: '100%', objectFit: 'cover',
                  transition: 'transform 0.5s ease'
                }}
                  onMouseEnter={e => e.target.style.transform = 'scale(1.08)'}
                  onMouseLeave={e => e.target.style.transform = 'scale(1)'}
                />
                <div style={{
                  position: 'absolute', top: 14, left: 14,
                  background: 'rgba(0,212,224,0.15)',
                  border: '1px solid rgba(0,212,224,0.4)',
                  borderRadius: 20, padding: '4px 12px',
                  fontSize: 12, color: 'var(--aqua)', fontWeight: 500
                }}>{f.tag}</div>
              </div>
              <div style={{ padding: '28px' }}>
                <h3 style={{ fontSize: '1.3rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
                  {f.icon} {f.title}
                </h3>
                <p style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.7, marginBottom: 24, fontSize: 14 }}>{f.desc}</p>
                <button className="aqua-btn" style={{ width: '100%', fontSize: 14 }}
                  onClick={() => navigate(f.path)}>{f.btn}</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-12px); }
        }
        @keyframes scrollDot {
          0% { opacity: 1; transform: translateY(0); }
          100% { opacity: 0; transform: translateY(16px); }
        }
      `}</style>
    </div>
  )
}