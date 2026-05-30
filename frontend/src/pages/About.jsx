const ABOUT_HERO = 'https://i.pinimg.com/1200x/27/d6/6c/27d66cc71738fe0671738c55f8fa6300.jpg'

export default function About() {
  return (
    <div style={{ background: 'var(--ocean-deep)', minHeight: '100vh', paddingTop: 70 }}>
      <div className="page-hero">
        <img src={ABOUT_HERO} alt="reef" style={{ objectPosition: 'center 55%' }} />
        <div className="page-hero-overlay" style={{ opacity: 0.3 }} />
        <div className="page-hero-content">
          <h1>About This Project</h1>
          <p>AI-powered coral reef ecosystem health assessment</p>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 40px' }}>
        <p className="section-title">Why Coral Reefs?</p>
        <p className="section-sub">The ocean's rainforests are disappearing — AI can help</p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, marginBottom: 80 }}>
          {[
            { icon: '🍽️', title: 'Food Security', desc: 'Over 1 billion people worldwide depend on coral reef fish as their primary source of protein. When reefs die, fish populations collapse, threatening food supply chains for coastal communities.' },
            { icon: '💊', title: 'Medicine', desc: 'Several cancer treatments, HIV antivirals, and painkillers are derived from coral reef organisms. Reefs cover less than 1% of the ocean but contain 25% of all marine species.' },
            { icon: '🌊', title: 'Coastal Protection', desc: 'Coral reefs absorb up to 97% of wave energy before it hits the shore. Without them, coastal cities face direct storm surges, erosion, and infrastructure destruction.' },
            { icon: '💰', title: 'Economy', desc: 'Reef tourism generates over $36 billion annually worldwide. The Great Barrier Reef alone contributes $6 billion per year to Australia\'s economy through diving and ecotourism.' },
            { icon: '⏱️', title: 'Why AI Monitoring?', desc: 'Traditional reef monitoring requires trained divers, months of analysis, and enormous costs. Our AI processes thousands of images instantly, enabling real-time global monitoring.' },
            { icon: '🔬', title: 'The Science', desc: 'Fish species and coral health are directly correlated. When bleaching starts, specific fish disappear first. Our system detects these early warning signals automatically.' },
          ].map((c, i) => (
            <div key={i} className="glass-card" style={{ padding: 28 }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
              style={{ padding: 28, transition: 'transform 0.3s ease', cursor: 'default' }}>
              <div style={{ fontSize: 36, marginBottom: 14 }}>{c.icon}</div>
              <h3 style={{ marginBottom: 10, color: 'var(--aqua)', fontSize: '1.1rem' }}>{c.title}</h3>
              <p style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.7, fontSize: 14 }}>{c.desc}</p>
            </div>
          ))}
        </div>

        <p className="section-title">Technology Stack</p>
        <p className="section-sub">Built with production-grade AI and modern web technologies</p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
          {[
            { label: 'Deep Learning', items: ['TensorFlow / Keras', 'ResNet50 (Coral)', 'VGG16 (Fish)', 'Transfer Learning'] },
            { label: 'Data Mining', items: ['Apriori Algorithm', 'K-Means Clustering', 'DBSCAN Outliers', 'Random Forest'] },
            { label: 'Backend', items: ['Python Flask', 'REST API', 'Pillow Imaging', 'Pandas / NumPy'] },
            { label: 'Frontend', items: ['React + Vite', 'React Router', 'Chart.js', 'Axios'] },
          ].map((s, i) => (
            <div key={i} className="glass-card" style={{ padding: 24 }}>
              <h4 style={{ color: 'var(--aqua)', marginBottom: 16, fontSize: '1rem' }}>{s.label}</h4>
              {s.items.map((item, j) => (
                <div key={j} style={{
                  padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.06)',
                  color: 'rgba(255,255,255,0.8)', fontSize: 14,
                  display: 'flex', alignItems: 'center', gap: 8
                }}>
                  <span style={{ color: 'var(--teal)' }}>▸</span> {item}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}