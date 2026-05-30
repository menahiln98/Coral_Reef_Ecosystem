import { useState, useRef } from 'react'
import axios from 'axios'

const HERO = 'https://i.pinimg.com/736x/81/9a/80/819a80b75255fd0977fce28915c726d9.jpg'

export default function FishIdentifier() {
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
      const res = await axios.post('http://127.0.0.1:5000/api/identify-fish', form)
      setResult(res.data)
    } catch {
      setError('Failed to connect to API. Make sure Flask is running.')
    } finally {
      setLoading(false)
    }
  }

  const COLORS = ['#00D4E0', '#00C9A7', '#7B8CDE']

  return (
    <div style={{ background: 'var(--ocean-deep)', minHeight: '100vh', paddingTop: 70 }}>
      <div className="page-hero">
        <img src={HERO} alt="fish" style={{ objectPosition: 'center 47%' }} />
        <div className="page-hero-overlay" style={{ opacity: 0.2 }} />
        <div className="page-hero-content">
          <h1>🐠 Reef Fish Identifier</h1>
          <p>Upload a reef image — our VGG16 AI identifies the fish species present</p>
        </div>
      </div>
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '60px 40px' }}>
        <div className="glass-card" style={{ padding: '16px 24px', marginBottom: 32, display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 20 }}>🎯</span>
          <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14 }}>
            <strong style={{ color: 'var(--aqua)' }}>VGG16</strong> with ImageNet transfer learning + fine-tuning · Trained on 26,903 fish images · <strong style={{ color: 'var(--teal)' }}>98.76% accuracy</strong>
          </span>
        </div>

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
            <img src={preview} alt="preview" style={{ maxHeight: 320, maxWidth: '100%', borderRadius: 12, objectFit: 'contain' }} />
          ) : (
            <>
              <div style={{ fontSize: 56, marginBottom: 16 }}>🐠</div>
              <p style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 8 }}>Drop your reef image here</p>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14 }}>or click to browse · JPG, PNG supported</p>
            </>
          )}
        </div>

        {preview && (
          <div style={{ display: 'flex', gap: 12, marginTop: 20, justifyContent: 'center' }}>
            <button className="aqua-btn" onClick={handleSubmit} disabled={loading}>
              {loading ? '🔄 Identifying...' : '🔬 Identify Fish Species'}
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

        {result && (
          <div style={{ marginTop: 40 }}>
            <div className="glass-card" style={{ padding: 32 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h2 style={{ fontSize: '1.6rem', marginBottom: 6 }}>Species Identified</h2>
                  <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14 }}>VGG16 · Transfer Learning + Fine-tuning</p>
                </div>
                <div style={{ background: 'rgba(0,212,224,0.1)', border: '1px solid rgba(0,212,224,0.3)', borderRadius: 12, padding: '10px 20px', textAlign: 'center' }}>
                  <div style={{ color: 'var(--aqua)', fontWeight: 700, fontSize: '1.1rem' }}>{result.primary_confidence}%</div>
                  <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>Top Confidence</div>
                </div>
              </div>

              <div style={{ marginBottom: 28 }}>
                <div style={{ background: 'linear-gradient(135deg, rgba(0,212,224,0.1), rgba(0,201,167,0.1))', border: '1px solid rgba(0,212,224,0.2)', borderRadius: 12, padding: 20, marginBottom: 16 }}>
                  <div style={{ fontSize: 13, color: 'var(--aqua)', marginBottom: 4, fontWeight: 500 }}>PRIMARY DETECTION</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>🐠 {result.primary_species}</div>
                  <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, marginTop: 4 }}>
                    {result.top_species[0]?.species?.replace(/^\d+_/, '').replace(/_/g, ' ')}
                  </div>
                </div>
              </div>

              <h4 style={{ marginBottom: 16, color: 'rgba(255,255,255,0.8)' }}>Top 3 Species Matches</h4>
              {result.top_species.map((sp, i) => (
                <div key={i} style={{ marginBottom: 16, padding: '16px', background: 'rgba(255,255,255,0.04)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.08)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <div>
                      <span style={{ color: COLORS[i], fontWeight: 600, fontSize: 15 }}>#{sp.rank} {sp.common_name}</span>
                      <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, marginTop: 2 }}>
                        {sp.species.replace(/^\d+_/, '').replace(/_/g, ' ')}
                      </div>
                    </div>
                    <span style={{ color: COLORS[i], fontWeight: 700, fontSize: '1.1rem' }}>{sp.confidence}%</span>
                  </div>
                  <div className="confidence-bar-track">
                    <div className="confidence-bar-fill" style={{ width: `${sp.confidence}%`, background: `linear-gradient(90deg, ${COLORS[i]}, ${COLORS[i]}88)` }} />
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