import { useState, useRef } from 'react'
import axios from 'axios'

const HERO = 'https://i.pinimg.com/1200x/53/d9/82/53d982936c2a57f435448699b7175801.jpg'

export default function CoralClassifier() {
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState(null)
  const inputRef = useRef()

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return
    setImage(file)
    setPreview(URL.createObjectURL(file))
    setResult(null)
    setError(null)
  }

  const handleSubmit = async () => {
    if (!image) return
    setLoading(true)
    setError(null)
    const form = new FormData()
    form.append('image', image)
    try {
      const res = await axios.post('http://127.0.0.1:5000/api/classify-coral', form)
      setResult(res.data)
    } catch {
      setError('Failed to connect to API. Make sure Flask is running.')
    } finally {
      setLoading(false)
    }
  }

  const colorMap = { healthy: '#00C9A7', bleached: '#FF8E53', dead: '#FF6B6B' }
  const badgeClass = result ? `badge-${result.prediction}` : ''

  return (
    <div style={{ background: 'var(--ocean-deep)', minHeight: '100vh', paddingTop: 70 }}>
      <div className="page-hero">
        <img src={HERO} alt="coral" style={{ objectPosition: 'center 40%' }} />
        <div className="page-hero-overlay" style={{ opacity: 0.2 }} />
        <div className="page-hero-content">
          <h1>🪸 Coral Health Classifier</h1>
          <p>Upload an underwater coral image — our ResNet50 AI will diagnose its health instantly</p>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '60px 40px' }}>

        {/* Model info */}
        <div className="glass-card" style={{ padding: '16px 24px', marginBottom: 32, display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 20 }}>🎯</span>
          <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14 }}>
            <strong style={{ color: 'var(--aqua)' }}>ResNet50</strong> with ImageNet transfer learning + fine-tuning · Trained on 10,669 coral images · <strong style={{ color: 'var(--teal)' }}>97.56% accuracy</strong>
          </span>
        </div>

        {/* Upload zone */}
        <div
          className={`upload-zone ${dragging ? 'dragging' : ''}`}
          onClick={() => inputRef.current.click()}
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]) }}
        >
          <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }}
            onChange={e => handleFile(e.target.files[0])} />

          {preview ? (
            <img src={preview} alt="preview" style={{
              maxHeight: 320, maxWidth: '100%', borderRadius: 12, objectFit: 'contain'
            }} />
          ) : (
            <>
              <div style={{ fontSize: 56, marginBottom: 16 }}>🪸</div>
              <p style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 8 }}>Drop your coral image here</p>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14 }}>or click to browse · JPG, PNG supported</p>
            </>
          )}
        </div>

        {preview && (
          <div style={{ display: 'flex', gap: 12, marginTop: 20, justifyContent: 'center' }}>
            <button className="aqua-btn" onClick={handleSubmit} disabled={loading}>
              {loading ? '🔄 Analyzing...' : '🔬 Analyze Coral Health'}
            </button>
            <button className="outline-btn" onClick={() => { setImage(null); setPreview(null); setResult(null) }}>
              Clear
            </button>
          </div>
        )}

        {error && (
          <div style={{ marginTop: 24, padding: 16, background: 'rgba(255,107,107,0.1)', border: '1px solid rgba(255,107,107,0.3)', borderRadius: 12, color: '#FF6B6B', textAlign: 'center' }}>
            {error}
          </div>
        )}

        {/* Results */}
        {result && (
          <div style={{ marginTop: 40 }}>
            <div className="glass-card" style={{ padding: 32 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h2 style={{ fontSize: '1.6rem', marginBottom: 6 }}>Classification Result</h2>
                  <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14 }}>ResNet50 · Transfer Learning + Fine-tuning</p>
                </div>
                <span className={badgeClass} style={{ fontSize: 16, padding: '8px 24px' }}>
                  {result.prediction.charAt(0).toUpperCase() + result.prediction.slice(1)}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))', gap: 16, marginBottom: 32 }}>
                {[
                  { label: 'Confidence', value: `${result.confidence}%`, icon: '🎯' },
                  { label: 'Diagnosis', value: result.severity, icon: '🔬' },
                  { label: 'Status', value: result.prediction.toUpperCase(), icon: '📊' },
                ].map((m, i) => (
                  <div key={i} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 12, padding: '20px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <div style={{ fontSize: 28, marginBottom: 8 }}>{m.icon}</div>
                    <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--aqua)' }}>{m.value}</div>
                    <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, marginTop: 4 }}>{m.label}</div>
                  </div>
                ))}
              </div>

              <h4 style={{ marginBottom: 16, color: 'rgba(255,255,255,0.8)' }}>Class Probabilities</h4>
              {Object.entries(result.probabilities).map(([cls, pct]) => (
                <div key={cls} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ textTransform: 'capitalize', fontSize: 14 }}>{cls}</span>
                    <span style={{ color: colorMap[cls], fontWeight: 600 }}>{pct}%</span>
                  </div>
                  <div className="confidence-bar-track">
                    <div className="confidence-bar-fill" style={{
                      width: `${pct}%`,
                      background: `linear-gradient(90deg, ${colorMap[cls]}, ${colorMap[cls]}88)`
                    }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}