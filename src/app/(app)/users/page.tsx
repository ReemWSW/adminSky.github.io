'use client'
import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import Topbar from '@/components/layout/Topbar'
import Drawer from '@/components/ui/Drawer'
import { useAuthStore } from '@/store/authStore'
import { ROLE_LABELS } from '@/types'
import type { Profile, Role } from '@/types'

const ROLES: Role[] = ['admin', 'supervisor', 'officer', 'viewer']
const ROLE_COLORS: Record<Role, string> = { admin: 'badge-danger', supervisor: 'badge-violet', officer: 'badge-info', viewer: 'badge-neutral' }
const ROLE_DESC: Record<Role, string> = {
  admin: 'จัดการระบบและผู้ใช้ทั้งหมด',
  supervisor: 'ดูข้อมูลทั้งหมด ยืนยัน/ปิดเคส',
  officer: 'บันทึกข้อมูลประจำวัน',
  viewer: 'ดูข้อมูลอย่างเดียว',
}

export default function UsersPage() {
  const profile = useAuthStore(s => s.profile)
  const [users, setUsers] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<Profile | null>(null)
  const [form, setForm] = useState({ email: '', display_name: '', role: 'officer' as Role, active: true })
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    const supabase = createClient()
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false })
    setUsers((data as Profile[]) ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  if (profile?.role !== 'admin') {
    return (
      <>
        <Topbar title="ผู้ใช้งาน" />
        <div className="page-body">
          <div className="empty">
            <div className="empty-title">ไม่มีสิทธิ์เข้าถึง</div>
            <div className="empty-desc">เฉพาะ Admin เท่านั้น</div>
          </div>
        </div>
      </>
    )
  }

  function openCreate() {
    setEditing(null)
    setForm({ email: '', display_name: '', role: 'officer', active: true })
    setDrawerOpen(true)
  }
  function openEdit(u: Profile) {
    setEditing(u)
    setForm({ email: u.email, display_name: u.display_name, role: u.role, active: u.active })
    setDrawerOpen(true)
  }

  async function handleSave() {
    if (!form.display_name || !form.role) return
    setSaving(true)
    const supabase = createClient()
    if (editing) {
      await supabase.from('profiles').update({ display_name: form.display_name, role: form.role, active: form.active }).eq('id', editing.id)
    } else {
      // Create via API route (needs admin to create auth user)
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email, display_name: form.display_name, role: form.role }),
      })
      if (!res.ok) {
        alert('เกิดข้อผิดพลาดในการสร้างผู้ใช้')
        setSaving(false)
        return
      }
    }
    setSaving(false)
    setDrawerOpen(false)
    load()
  }

  const roleCounts = ROLES.reduce((acc, r) => { acc[r] = users.filter(u => u.role === r).length; return acc }, {} as Record<Role, number>)

  return (
    <>
      <Topbar
        title="ผู้ใช้งาน"
        subtitle={`${users.length} คน`}
        actions={
          <button className="btn btn-primary btn-sm" onClick={openCreate}>
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            เพิ่มผู้ใช้
          </button>
        }
      />
      <div className="page-body">
        {/* Role cards */}
        <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
          {ROLES.map(r => (
            <div key={r} className="stat">
              <div className="stat-value" style={{ fontSize: 24 }}>{roleCounts[r]}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                <span className={`badge ${ROLE_COLORS[r]}`}>{ROLE_LABELS[r]}</span>
              </div>
              <div className="stat-meta">{ROLE_DESC[r]}</div>
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>ชื่อ</th>
                <th>อีเมล</th>
                <th>Role</th>
                <th>สถานะ</th>
                <th>สร้างเมื่อ</th>
                <th>เข้าใช้ล่าสุด</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--ink-400)' }}>กำลังโหลด...</td></tr>
              ) : users.map(u => (
                <tr key={u.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="avatar avatar-sm">{u.display_name?.slice(0, 2).toUpperCase() ?? '?'}</div>
                      <span style={{ fontSize: 13, fontWeight: 500 }}>{u.display_name}</span>
                    </div>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--ink-500)' }}>{u.email}</td>
                  <td><span className={`badge ${ROLE_COLORS[u.role]}`}>{ROLE_LABELS[u.role]}</span></td>
                  <td>
                    <span className={`badge ${u.active ? 'badge-success' : 'badge-neutral'}`}>
                      <span className="badge-dot" />
                      {u.active ? 'ใช้งาน' : 'ระงับ'}
                    </span>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--ink-500)' }}>{u.created_at?.split('T')[0] ?? '-'}</td>
                  <td style={{ fontSize: 12, color: 'var(--ink-500)' }}>{u.last_login_at?.split('T')[0] ?? '-'}</td>
                  <td>
                    <button className="icon-btn btn-sm" onClick={() => openEdit(u)}>
                      <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? 'แก้ไขผู้ใช้' : 'เพิ่มผู้ใช้ใหม่'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setDrawerOpen(false)}>ยกเลิก</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'กำลังบันทึก...' : 'บันทึก'}
            </button>
          </>
        }
      >
        {!editing && (
          <div className="field">
            <label className="field-label">อีเมล <span style={{ color: 'var(--danger)' }}>*</span></label>
            <input className="input" type="email" placeholder="name@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          </div>
        )}
        <div className="field">
          <label className="field-label">ชื่อ-นามสกุล <span style={{ color: 'var(--danger)' }}>*</span></label>
          <input className="input" value={form.display_name} onChange={e => setForm(f => ({ ...f, display_name: e.target.value }))} />
        </div>
        <div className="field">
          <label className="field-label">Role</label>
          <select className="select" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value as Role }))}>
            {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]} — {ROLE_DESC[r]}</option>)}
          </select>
        </div>
        {editing && (
          <div className="field">
            <label className="field-label">สถานะบัญชี</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className={`chip ${form.active ? 'active' : ''}`} onClick={() => setForm(f => ({ ...f, active: true }))}>ใช้งาน</button>
              <button className={`chip ${!form.active ? 'active' : ''}`} onClick={() => setForm(f => ({ ...f, active: false }))}>ระงับ</button>
            </div>
          </div>
        )}
        {!editing && (
          <div className="alert-banner alert-banner-warning" style={{ marginTop: 8 }}>
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            รหัสผ่านเริ่มต้นจะถูกส่งไปยังอีเมลของผู้ใช้
          </div>
        )}
      </Drawer>
    </>
  )
}
