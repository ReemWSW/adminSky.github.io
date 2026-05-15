'use client'
import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import Topbar from '@/components/layout/Topbar'
import Drawer from '@/components/ui/Drawer'
import { PartsStatusBadge } from '@/components/ui/StatusBadge'
import { useAuthStore } from '@/store/authStore'
import { ISSUE_CATEGORY_LABELS, REPAIR_TYPE_LABELS, PARTS_STATUS_LABELS } from '@/types'
import type { PartsReplacement, IssueCategory, RepairType, PartsStatus } from '@/types'

const CATEGORIES = Object.keys(ISSUE_CATEGORY_LABELS) as IssueCategory[]
const REPAIR_TYPES = Object.keys(REPAIR_TYPE_LABELS) as RepairType[]
const STATUSES = Object.keys(PARTS_STATUS_LABELS) as PartsStatus[]

const emptyForm = {
  bike_code: '',
  date: new Date().toISOString().split('T')[0],
  issue_category: '' as IssueCategory | '',
  problem_detail: '',
  repair_type: 'general' as RepairType,
  sent_for_repair_at: '',
  status: 'pending' as PartsStatus,
  note: '',
}

const CATEGORY_COLORS: Record<IssueCategory, string> = {
  handle: '#6D5BE3', tire: '#3B82F6', brake: '#EF4444', chain: '#F59E0B',
  seat: '#10B981', pedal: '#06B6D4', frame: '#8B5CF6', other: '#9295B5',
}

export default function PartsPage() {
  const profile = useAuthStore(s => s.profile)
  const [records, setRecords] = useState<PartsReplacement[]>([])
  const [loading, setLoading] = useState(true)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<PartsReplacement | null>(null)
  const [form, setForm] = useState({ ...emptyForm })
  const [saving, setSaving] = useState(false)
  const [filterStatus, setFilterStatus] = useState<PartsStatus | 'all'>('all')
  const [filterCategory, setFilterCategory] = useState<IssueCategory | 'all'>('all')
  const [activeTab, setActiveTab] = useState<'list' | 'bikes'>('list')
  const [search, setSearch] = useState('')

  const load = useCallback(async () => {
    const supabase = createClient()
    let q = supabase.from('parts_replacements').select('*, creator:profiles!created_by(display_name)').order('date', { ascending: false })
    if (filterStatus !== 'all') q = q.eq('status', filterStatus)
    if (filterCategory !== 'all') q = q.eq('issue_category', filterCategory)
    if (search) q = q.ilike('bike_code', `%${search}%`)
    const { data } = await q
    setRecords((data as PartsReplacement[]) ?? [])
    setLoading(false)
  }, [filterStatus, filterCategory, search])

  useEffect(() => { load() }, [load])

  function openCreate() {
    setEditing(null)
    setForm({ ...emptyForm })
    setDrawerOpen(true)
  }
  function openEdit(r: PartsReplacement) {
    setEditing(r)
    setForm({ bike_code: r.bike_code, date: r.date, issue_category: r.issue_category, problem_detail: r.problem_detail, repair_type: r.repair_type, sent_for_repair_at: r.sent_for_repair_at ?? '', status: r.status, note: r.note ?? '' })
    setDrawerOpen(true)
  }

  async function handleSave() {
    if (!form.bike_code || !form.issue_category || !form.problem_detail) return
    setSaving(true)
    const supabase = createClient()
    const now = new Date().toISOString()
    const payload = { bike_code: form.bike_code.toUpperCase(), date: form.date, issue_category: form.issue_category, problem_detail: form.problem_detail, repair_type: form.repair_type, sent_for_repair_at: form.sent_for_repair_at || null, status: form.status, note: form.note || null, updated_at: now }
    if (editing) {
      await supabase.from('parts_replacements').update(payload).eq('id', editing.id)
    } else {
      await supabase.from('parts_replacements').insert({ ...payload, created_by: profile?.id, created_at: now })
    }
    setSaving(false)
    setDrawerOpen(false)
    load()
  }

  async function handleDelete(id: string) {
    if (!confirm('ยืนยันการลบ?')) return
    await createClient().from('parts_replacements').delete().eq('id', id)
    load()
  }

  // Group by bike code for Bikes tab
  const bikeGroups = records.reduce((acc, r) => {
    if (!acc[r.bike_code]) acc[r.bike_code] = []
    acc[r.bike_code].push(r)
    return acc
  }, {} as Record<string, PartsReplacement[]>)

  const canEdit = profile && ['admin', 'supervisor', 'officer'].includes(profile.role)

  return (
    <>
      <Topbar
        title="อะไหล่ & ซ่อมบำรุง"
        subtitle={`${records.length} รายการ`}
        actions={
          canEdit ? (
            <button className="btn btn-primary btn-sm" onClick={openCreate}>
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              บันทึกการซ่อม
            </button>
          ) : undefined
        }
      />
      <div className="page-body">
        <div className="tabs">
          <button className={`tab ${activeTab === 'list' ? 'active' : ''}`} onClick={() => setActiveTab('list')}>รายการทั้งหมด <span className="tab-count">{records.length}</span></button>
          <button className={`tab ${activeTab === 'bikes' ? 'active' : ''}`} onClick={() => setActiveTab('bikes')}>ตามรหัสจักรยาน <span className="tab-count">{Object.keys(bikeGroups).length}</span></button>
        </div>

        {/* Filters */}
        <div className="filter-bar">
          <input className="input" style={{ width: 180 }} placeholder="ค้นหารหัสจักรยาน..." value={search} onChange={e => setSearch(e.target.value)} />
          <select className="select" style={{ width: 'auto', padding: '5px 28px 5px 10px' }} value={filterCategory} onChange={e => setFilterCategory(e.target.value as IssueCategory | 'all')}>
            <option value="all">ทุกประเภทปัญหา</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{ISSUE_CATEGORY_LABELS[c]}</option>)}
          </select>
          <select className="select" style={{ width: 'auto', padding: '5px 28px 5px 10px' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value as PartsStatus | 'all')}>
            <option value="all">ทุกสถานะ</option>
            {STATUSES.map(s => <option key={s} value={s}>{PARTS_STATUS_LABELS[s]}</option>)}
          </select>
        </div>

        {activeTab === 'list' && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>รหัสจักรยาน</th>
                  <th>วันที่</th>
                  <th>ประเภทปัญหา</th>
                  <th>รายละเอียด</th>
                  <th>ประเภทซ่อม</th>
                  <th>สถานะ</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--ink-400)' }}>กำลังโหลด...</td></tr>
                ) : records.length === 0 ? (
                  <tr><td colSpan={7}>
                    <div className="empty">
                      <div className="empty-title">ยังไม่มีรายการซ่อม</div>
                    </div>
                  </td></tr>
                ) : records.map(r => (
                  <tr key={r.id}>
                    <td><span className="cell-mono">{r.bike_code}</span></td>
                    <td className="cell-mono">{r.date}</td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12 }}>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: CATEGORY_COLORS[r.issue_category], flexShrink: 0 }} />
                        {ISSUE_CATEGORY_LABELS[r.issue_category]}
                      </span>
                    </td>
                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12 }}>{r.problem_detail}</td>
                    <td><span className="badge badge-neutral">{REPAIR_TYPE_LABELS[r.repair_type]}</span></td>
                    <td><PartsStatusBadge status={r.status} /></td>
                    <td>
                      <div className="row-actions">
                        {canEdit && (
                          <button className="icon-btn btn-sm" onClick={() => openEdit(r)}>
                            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                          </button>
                        )}
                        {profile?.role === 'admin' && (
                          <button className="icon-btn btn-sm" onClick={() => handleDelete(r.id)} style={{ color: 'var(--danger)' }}>
                            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'bikes' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {Object.entries(bikeGroups).map(([code, items]) => (
              <div key={code} className="card">
                <div className="card-header">
                  <span className="cell-mono" style={{ fontSize: 14 }}>{code}</span>
                  <span className="badge badge-neutral" style={{ marginLeft: 8 }}>{items.length} รายการ</span>
                  <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--ink-500)' }}>
                    รอซ่อม: {items.filter(i => i.status !== 'done').length}
                  </span>
                </div>
                <div className="card-body" style={{ padding: '12px 20px' }}>
                  {items.slice(0, 3).map(i => (
                    <div key={i.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '6px 0', borderBottom: '1px solid var(--ink-50)' }}>
                      <span className="cell-mono" style={{ width: 90, flexShrink: 0 }}>{i.date}</span>
                      <span style={{ fontSize: 12, color: 'var(--ink-600)', flex: 1 }}>{ISSUE_CATEGORY_LABELS[i.issue_category]} — {i.problem_detail}</span>
                      <PartsStatusBadge status={i.status} />
                    </div>
                  ))}
                  {items.length > 3 && <div style={{ fontSize: 12, color: 'var(--ink-400)', marginTop: 8 }}>และอีก {items.length - 3} รายการ...</div>}
                </div>
              </div>
            ))}
            {Object.keys(bikeGroups).length === 0 && (
              <div className="empty"><div className="empty-title">ยังไม่มีข้อมูลจักรยาน</div></div>
            )}
          </div>
        )}
      </div>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? 'แก้ไขการซ่อม' : 'บันทึกการซ่อม'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setDrawerOpen(false)}>ยกเลิก</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving || !form.bike_code || !form.issue_category || !form.problem_detail}>
              {saving ? 'กำลังบันทึก...' : 'บันทึก'}
            </button>
          </>
        }
      >
        <div className="form-grid">
          <div className="field">
            <label className="field-label">รหัสจักรยาน <span style={{ color: 'var(--danger)' }}>*</span></label>
            <input className="input" placeholder="เช่น SG003" value={form.bike_code} onChange={e => setForm(f => ({ ...f, bike_code: e.target.value }))} />
          </div>
          <div className="field">
            <label className="field-label">วันที่ <span style={{ color: 'var(--danger)' }}>*</span></label>
            <input className="input" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
          </div>
          <div className="field">
            <label className="field-label">ประเภทปัญหา <span style={{ color: 'var(--danger)' }}>*</span></label>
            <select className="select" value={form.issue_category} onChange={e => setForm(f => ({ ...f, issue_category: e.target.value as IssueCategory }))}>
              <option value="">-- เลือก --</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{ISSUE_CATEGORY_LABELS[c]}</option>)}
            </select>
          </div>
          <div className="field">
            <label className="field-label">ประเภทการซ่อม</label>
            <select className="select" value={form.repair_type} onChange={e => setForm(f => ({ ...f, repair_type: e.target.value as RepairType }))}>
              {REPAIR_TYPES.map(t => <option key={t} value={t}>{REPAIR_TYPE_LABELS[t]}</option>)}
            </select>
          </div>
        </div>
        <div className="field">
          <label className="field-label">รายละเอียดปัญหา <span style={{ color: 'var(--danger)' }}>*</span></label>
          <textarea className="textarea" rows={3} value={form.problem_detail} onChange={e => setForm(f => ({ ...f, problem_detail: e.target.value }))} />
        </div>
        <div className="form-grid">
          <div className="field">
            <label className="field-label">วันที่ส่งซ่อม</label>
            <input className="input" type="date" value={form.sent_for_repair_at} onChange={e => setForm(f => ({ ...f, sent_for_repair_at: e.target.value }))} />
          </div>
          <div className="field">
            <label className="field-label">สถานะ</label>
            <select className="select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as PartsStatus }))}>
              {STATUSES.map(s => <option key={s} value={s}>{PARTS_STATUS_LABELS[s]}</option>)}
            </select>
          </div>
        </div>
        <div className="field">
          <label className="field-label">หมายเหตุ</label>
          <textarea className="textarea" rows={2} value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} />
        </div>
      </Drawer>
    </>
  )
}
