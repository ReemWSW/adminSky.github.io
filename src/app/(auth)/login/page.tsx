'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError('อีเมลหรือรหัสผ่านไม่ถูกต้อง')
      setLoading(false)
    } else {
      router.push('/dashboard')
      router.refresh()
    }
  }

  return (
    <div className="login-shell">
      {/* Form panel */}
      <div className="login-form-panel">
        <div style={{ marginBottom: 40 }}>
          <div className="sidebar-logo" style={{ marginBottom: 24 }}>
            <div className="logo-mark">S</div>
            <div>
              <div className="sidebar-title">Skylane Operations</div>
              <div className="sidebar-sub">ระบบบริหารสนามลู่ปั่นจักรยาน</div>
            </div>
          </div>
          <div className="login-title">เข้าสู่ระบบ</div>
          <div className="login-sub">กรุณาเข้าสู่ระบบด้วยบัญชีที่ได้รับมอบหมาย</div>
        </div>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="field">
            <label className="field-label">อีเมล</label>
            <input
              className="input"
              type="email"
              placeholder="name@hhbl.co.th"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div className="field">
            <label className="field-label">รหัสผ่าน</label>
            <input
              className="input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <div className="alert-banner alert-banner-danger" style={{ margin: 0 }}>
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              {error}
            </div>
          )}

          <button className="btn btn-primary btn-lg" type="submit" disabled={loading} style={{ marginTop: 8, width: '100%', justifyContent: 'center' }}>
            {loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
          </button>
        </form>

        <p style={{ marginTop: 24, fontSize: 12, color: 'var(--ink-400)', textAlign: 'center' }}>
          ติดต่อผู้ดูแลระบบหากลืมรหัสผ่าน
        </p>
      </div>

      {/* Hero panel */}
      <div className="login-hero-panel">
        {/* Decorative circles */}
        <div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.15)', top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }} />
        <div style={{ position: 'absolute', width: 600, height: 600, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.08)', top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }} />
        <div style={{ position: 'absolute', width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', top: '20%', left: '15%' }} />
        <div style={{ position: 'absolute', width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', bottom: '20%', right: '15%' }} />

        <div style={{ textAlign: 'center', color: '#fff', position: 'relative' }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>🚴</div>
          <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>HHBL Skylane</div>
          <div style={{ fontSize: 14, opacity: 0.75, lineHeight: 1.6 }}>
            ระบบบริหารจัดการสนามลู่ปั่นจักรยาน<br />
            บันทึก ติดตาม และรายงานแบบ Real-time
          </div>
        </div>
      </div>
    </div>
  )
}
