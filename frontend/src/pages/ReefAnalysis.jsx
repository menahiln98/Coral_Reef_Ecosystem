import { useState, useEffect } from 'react'
import axios from 'axios'

const HERO = 'https://i.pinimg.com/736x/b6/75/df/b675df536dc484fb6a2be4e14ca9a95f.jpg'

export default function ReefAnalysis() {
  const [rules, setRules] = useState([])
  const [clusters, setClusters] = useState([])
  const [clusterSummary, setClusterSummary] = useState([])
  const [activeTab, setActiveTab] = useState('rules')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      axios.get('http://127.0.0.1:5000/api/associations'),
      axios.get('http://127.0.0.1:5000/api/clusters')
    ]).then(([r1, r2]) => {
      setRules(r1.data.rules || [])
      setClusters(r2.data.sites || [])
      setClusterSummary(r2.data.cluster_summary || [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const riskColors = { Stable: '#00C9A7', Low_Risk: '#00D4E0', At_Risk: '#FF8E53', Critical: '#FF6B6B' }
  const tabs = ['rules', 'clusters', 'summary']

  return (
    <div style={{ background: 'var(--ocean-deep)', minHeight: '100vh', paddingTop: 70 }}>
      <div className="page-hero">
        <img src={HERO} alt="reef analysis" style={{ objectPosition: 'center 45%' }} />
        <div className="page-hero-overlay" style={{ opacity: 0.1 }} />
        <div className="page-hero-content">
          <h1>🔬 Reef Ecosystem Analysis</h1>
          <p>Data mining results — association rules, clusters, and outlier detection</p>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '60px 40px' }}>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 40, background: 'rgba(255,255,255,0.04)', borderRadius: 50, padding: 6, width: 'fit-content' }}>
          {[
            { key: 'rules', label: '📋 Association Rules' },
            { key: 'clusters', label: '🗂️ Reef Clusters' },
            { key: 'summary', label: '📊 Cluster Summary' }
          ].map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
              padding: '10px 24px', borderRadius: 50, border: 'none', cursor: 'pointer',
              fontSize: 14, fontWeight: 500, transition: 'all 0.2s ease',
              background: activeTab === tab.key ? 'linear-gradient(135deg, #00D4E0, #00C9A7)' : 'transparent',
              color: activeTab === tab.key ? '#020B18' : 'rgba(255,255,255,0.7)'
            }}>{tab.label}</button>
          ))}
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--aqua)' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔄</div>
            <p>Loading data mining results...</p>
          </div>
        )}

        {/* Association Rules */}
        {!loading && activeTab === 'rules' && (
          <div>
            <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: 24, fontSize: 14 }}>
              {rules.length} rules found using Apriori algorithm (min_support=0.1, min_confidence=0.6) · Sorted by lift
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {rules.map((rule, i) => (
                <div key={i} className="glass-card" style={{ padding: '20px 24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
                    <span style={{ background: 'rgba(0,212,224,0.1)', border: '1px solid rgba(0,212,224,0.3)', borderRadius: 8, padding: '4px 12px', fontSize: 13, color: 'var(--aqua)', fontFamily: 'monospace' }}>
                      {rule.antecedents}
                    </span>
                    <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 18 }}>→</span>
                    <span style={{ background: 'rgba(0,201,167,0.1)', border: '1px solid rgba(0,201,167,0.3)', borderRadius: 8, padding: '4px 12px', fontSize: 13, color: 'var(--teal)', fontFamily: 'monospace' }}>
                      {rule.consequents}
                    </span>
                    <span style={{
                      marginLeft: 'auto',
                      background: rule.lift > 1.5 ? 'rgba(0,201,167,0.15)' : 'rgba(255,142,83,0.15)',
                      border: `1px solid ${rule.lift > 1.5 ? '#00C9A7' : '#FF8E53'}`,
                      color: rule.lift > 1.5 ? '#00C9A7' : '#FF8E53',
                      borderRadius: 20, padding: '2px 12px', fontSize: 12, fontWeight: 600
                    }}>
                      {rule.lift > 1.5 ? 'Strong' : 'Moderate'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 24 }}>
                    {[
                      { label: 'Support', value: (rule.support * 100).toFixed(1) + '%' },
                      { label: 'Confidence', value: (rule.confidence * 100).toFixed(1) + '%' },
                      { label: 'Lift', value: rule.lift.toFixed(3) },
                    ].map((m, j) => (
                      <div key={j}>
                        <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, marginBottom: 2 }}>{m.label}</div>
                        <div style={{ color: 'var(--aqua)', fontWeight: 600, fontSize: 15 }}>{m.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Clusters */}
        {!loading && activeTab === 'clusters' && (
          <div>
            <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
              {Object.entries(riskColors).map(([label, color]) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 12, height: 12, borderRadius: '50%', background: color }} />
                  <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>{label.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
              {clusters.slice(0, 60).map((site, i) => (
                <div key={i} className="glass-card" style={{ padding: '16px 20px', borderLeft: `3px solid ${riskColors[site.Risk_Label] || '#00D4E0'}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{site.Country_Name}</span>
                    <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20, background: `${riskColors[site.Risk_Label]}22`, color: riskColors[site.Risk_Label], border: `1px solid ${riskColors[site.Risk_Label]}` }}>
                      {site.Risk_Label?.replace('_', ' ')}
                    </span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                    {[
                      { label: 'Bleaching', value: `${Number(site.Percent_Bleaching).toFixed(1)}%` },
                      { label: 'Ocean', value: site.Ocean_Name },
                    ].map((m, j) => (
                      <div key={j}>
                        <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 10 }}>{m.label}</div>
                        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)' }}>{m.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Summary */}
        {!loading && activeTab === 'summary' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24 }}>
            {clusterSummary.map((c, i) => (
              <div key={i} className="glass-card" style={{ padding: 28, borderTop: `3px solid ${riskColors[c.risk_label] || '#00D4E0'}` }}>
                <h3 style={{ color: riskColors[c.risk_label], marginBottom: 20, fontSize: '1.2rem' }}>
                  {c.risk_label?.replace('_', ' ')}
                </h3>
                {[
                  { label: 'Sites in Cluster', value: c.count?.toLocaleString() },
                  { label: 'Avg Bleaching', value: `${Number(c.avg_bleaching).toFixed(2)}%` },
                  { label: 'Avg Temperature', value: `${Number(c.avg_temp).toFixed(2)} K` },
                  { label: 'Avg DHW', value: Number(c.avg_dhw).toFixed(4) },
                ].map((m, j) => (
                  <div key={j} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14 }}>{m.label}</span>
                    <span style={{ color: 'var(--white)', fontWeight: 600, fontSize: 14 }}>{m.value}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}