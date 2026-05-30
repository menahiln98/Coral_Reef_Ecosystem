import { useState, useEffect } from 'react'
import axios from 'axios'

const HERO = 'https://i.pinimg.com/736x/34/01/1b/34011b5da1a03ce028e2071117185770.jpg'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get('http://127.0.0.1:5000/api/dashboard-stats')
      .then(r => { setStats(r.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const riskColors = { Stable: '#00C9A7', Low_Risk: '#00D4E0', At_Risk: '#FF8E53', Critical: '#FF6B6B' }

  return (
    <div style={{ background: 'var(--ocean-deep)', minHeight: '100vh', paddingTop: 70 }}>
      <div className="page-hero">
        <img src={HERO} alt="dashboard" style={{ objectPosition: 'center 33%' }} />
        <div className="page-hero-overlay" style={{ opacity: 0.2 }} />
        <div className="page-hero-content">
          <h1>📊 Global Reef Dashboard</h1>
          <p>Real-time insights from 26,749 reef sites across 70+ countries</p>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '60px 40px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--aqua)' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔄</div>
            <p>Loading dashboard data...</p>
          </div>
        ) : stats ? (
          <>
            {/* Key metrics */}
            <p className="section-title" style={{ fontSize: '2rem' }}>Key Metrics</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 20, marginBottom: 60 }}>
              {[
                { icon: '🌍', num: stats.total_sites?.toLocaleString(), label: 'Reef Sites' },
                { icon: '⚠️', num: `${stats.pct_bleached}%`, label: 'Sites Bleached' },
                { icon: '🆘', num: `${stats.pct_critical}%`, label: 'Critical Sites' },
                { icon: '✨', num: stats.hotspots, label: 'Resilience Hotspots' },
                { icon: '🗺️', num: stats.countries_monitored, label: 'Countries' },
                { icon: '🪸', num: `${stats.coral_model_accuracy}%`, label: 'Coral AI Accuracy' },
                { icon: '🐠', num: `${stats.fish_model_accuracy}%`, label: 'Fish AI Accuracy' },
                { icon: '🔬', num: stats.total_rules, label: 'Association Rules' },
              ].map((s, i) => (
                <div key={i} className="stat-card">
                  <div style={{ fontSize: 30, marginBottom: 10 }}>{s.icon}</div>
                  <div className="stat-number">{s.num}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Risk distribution */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, marginBottom: 40 }}>
              <div className="glass-card" style={{ padding: 32 }}>
                <h3 style={{ marginBottom: 24, color: 'var(--aqua)' }}>🗂️ Risk Distribution</h3>
                {stats.risk_distribution && Object.entries(stats.risk_distribution).map(([label, count]) => {
                  const total = Object.values(stats.risk_distribution).reduce((a, b) => a + b, 0)
                  const pct = ((count / total) * 100).toFixed(1)
                  return (
                    <div key={label} style={{ marginBottom: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: 14, color: riskColors[label] || 'white' }}>{label.replace('_', ' ')}</span>
                        <span style={{ fontSize: 14, fontWeight: 600 }}>{count?.toLocaleString()} ({pct}%)</span>
                      </div>
                      <div className="confidence-bar-track">
                        <div className="confidence-bar-fill" style={{
                          width: `${pct}%`,
                          background: riskColors[label] || 'var(--aqua)'
                        }} />
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="glass-card" style={{ padding: 32 }}>
                <h3 style={{ marginBottom: 24, color: 'var(--aqua)' }}>🌊 Ocean Coverage</h3>
                {stats.ocean_distribution && Object.entries(stats.ocean_distribution).map(([ocean, count]) => {
                  const total = Object.values(stats.ocean_distribution).reduce((a, b) => a + b, 0)
                  const pct = ((count / total) * 100).toFixed(1)
                  return (
                    <div key={ocean} style={{ marginBottom: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: 14 }}>{ocean}</span>
                        <span style={{ fontSize: 14, fontWeight: 600 }}>{count?.toLocaleString()} ({pct}%)</span>
                      </div>
                      <div className="confidence-bar-track">
                        <div className="confidence-bar-fill" style={{ width: `${pct}%`, background: 'linear-gradient(90deg, var(--aqua), var(--teal))' }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Model performance */}
            <div className="glass-card" style={{ padding: 32 }}>
              <h3 style={{ marginBottom: 24, color: 'var(--aqua)' }}>🤖 AI Model Performance</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px,1fr))', gap: 20 }}>
                {[
                  { name: 'ResNet50 — Coral Classifier', accuracy: stats.coral_model_accuracy, classes: '3 classes: Healthy, Bleached, Dead', samples: '10,669 images' },
                  { name: 'VGG16 — Fish Identifier', accuracy: stats.fish_model_accuracy, classes: '13 reef fish species', samples: '26,903 images' },
                ].map((m, i) => (
                  <div key={i} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 12, padding: 24, border: '1px solid rgba(255,255,255,0.08)' }}>
                    <h4 style={{ marginBottom: 16, fontSize: '1rem', color: 'var(--white)' }}>{m.name}</h4>
                    <div style={{ fontSize: '2.5rem', fontWeight: 700, background: 'linear-gradient(135deg, #00D4E0, #00C9A7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 8 }}>
                      {m.accuracy}%
                    </div>
                    <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13 }}>{m.classes}</div>
                    <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, marginTop: 4 }}>Trained on {m.samples}</div>
                    <div className="confidence-bar-track" style={{ marginTop: 12 }}>
                      <div className="confidence-bar-fill" style={{ width: `${m.accuracy}%`, background: 'linear-gradient(90deg, #00D4E0, #00C9A7)' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: 60, color: '#FF6B6B' }}>
            <p>Could not load dashboard data. Make sure Flask backend is running.</p>
          </div>
        )}
      </div>
    </div>
  )
}