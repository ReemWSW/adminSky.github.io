'use client'
import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import Topbar from '@/components/layout/Topbar'
import Drawer from '@/components/ui/Drawer'
import ZonePill from '@/components/ui/ZonePill'
import { WalkStatusBadge } from '@/components/ui/StatusBadge'
import UploadZone from '@/components/ui/UploadZone'
import { useAuthStore } from '@/store/authStore'
import { ZONE_LABELS, STATUS_LABELS } from '@/types'
import type { DetailWalk, Zone, RecordStatus } from '@/types'

const ZONES = Object.keys(ZONE_LABELS) as Zone[]
const STATUSES = Object.keys(STATUS_LABELS) as RecordStatus[]

const emptyForm = {
  zone: '' as Zone | '',
  date: new Date().toISOString().split('T')[0],
  issue: '',
  pictures: [] as string[],
  status: 'pending' as RecordStatus,
  note: '',
}

export default function DetailWalkPage() {
  const profile = useAuthStore(s => s.profile)
  const [records, setRecords] = useState<DetailWalk[]>([])
  const [loading, setLoading] = useState(true)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<DetailWalk | null>(null)
  const [form, setForm] = useState({ ...emptyForm })
  const [saving, setSaving] = useState(false)
  const [filterZone, setFilterZone] = useState<Zone | 'all'>('all')
  const [filterStatus, setFilterStatus] = useState<RecordStatus | 'all'>('all')

  const load = useCallback(async () => {
    const supabase = createClient()
    let q = supabase.from('detail_walks').select('*, creator:profiles!created_by(display_name), fixer:profiles!fixed_by(display_name)').order('date', { ascending: false })
    if (filterZone !== 'all') q = q.eq('zone', filterZone)
    if (filterStatus !== 'all') q = q.eq('status', filterStatus)
    const { data } = await q
    setRecords((data as DetailWalk[]) ?? [])
    setLoading(false)
  }, [filterZone, filterStatus])

  useEffect(() => { load() }, [load])

  function openCreate() {
    setEditing(null)
    setForm({ ...emptyForm })
    setDrawerOpen(true)
  }
  function openEdit(r: DetailWalk) {
    setEditing(r)
    setForm({ zone: r.zone, date: r.date, issue: r.issue, pictures: r.pictures ?? [], status: r.status, note: r.note ?? '' })
    setDrawerOpen(true)
  }

  async function handleSave() {
    if (!form.zone || !form.issue) return
    setSaving(true)
    const supabase = createClient()
    const now = new Date().toISOString()
    const payload = {
      zone: form.zone,
      date: form.date,
      issue: form.issue,
      pictures: form.pictures,
      status: form.status,
      note: form.note || null,
      updated_at: now,
      ...(form.status === 'done' && !editing?.fixed_at
        ? { fixed_at: now, fixed_by: profile?.id }
        : {}),
    }
    if (editing) {
      await supabase.from('detail_walks').update(payload).eq('id', editing.id)
    } else {
      await supabase.from('detail_walks').insert({ ...payload, created_by: profile?.id, created_at: now })
    }
    setSaving(false)
    setDrawerOpen(false)
    load()
  }

  async function handleDelete(id: string) {
    if (!confirm('ยืนยันการลบรายการนี้?')) return
    const supabase = createClient()
    await supabase.from('detail_walks').delete().eq('id', id)
    load()
  }

  const canEdit = profile && ['admin', 'supervisor', 'officer'].includes(profile.role)

  return (
    <>
      <Topbar
        title="Detail Walk"
        subtitle={`${records.length} รายการ`}
        actions={
          canEdit ? (
            <button className="btn btn-primary btn-sm" onClick={openCreate}>
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              เพิ่มรายการ
            </button>
          ) : undefined
        }
      />
      <div className="page-body">
        {/* Filters */}
        <div className="filter-bar">
          <span style={{ fontSize: 12, color: 'var(--ink-500)', fontWeight: 500 }}>โซน:</span>
          <button className={`chip ${filterZone === 'all' ? 'active' : ''}`} onClick={() => setFilterZone('all')}>ทั้งหมด</button>
          {ZONES.map(z => (
            <button key={z} className={`chip ${filterZone === z ? 'active' : ''}`} onClick={() => setFilterZone(z)}>
              {ZONE_LABELS[z]}
            </button>
          ))}
          <div style={{ width: 1, height: 20, background: 'var(--line)', margin: '0 4px' }} />
          <select className="select" style={{ width: 'auto', padding: '5px 28px 5px 10px' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value as RecordStatus | 'all')}>
            <option value="all">สถานะทั้งหมด</option>
            {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select>
        </div>

        {/* Table */}
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>วันที่</th>
                <th>โซน</th>
                <th>ปัญหา</th>
                <th>สถานะ</th>
                <th>ผู้บันทึก</th>
                <th>แก้ไขเมื่อ</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--ink-400)' }}>กำลังโหลด...</td></tr>
              ) : records.length === 0 ? (
                <tr><td colSpan={7}>
                  <div className="empty">
                    <div className="empty-icon">
                      <svg width="24" height="24" fill="none" stroke="var(--ink-400)" strokeWidth="1.5" viewBox="0 0 24 24"><circle cx="12" cy="4" r="1"/><path d="m7 21 3-6 2 2 2-4 3 8"/></svg>
                    </div>
                    <div className="empty-title">ยังไม่มีรายการ Detail Walk</div>
                    <div className="empty-desc">กดปุ่ม &ldquo;เพิ่มรายการ&rdquo; เพื่อเริ่มบันทึก</div>
                  </div>
                </td></tr>
              ) : records.map(r => (
                <tr key={r.id}>
                  <td className="cell-mono">{r.date}</td>
                  <td><ZonePill zone={r.zone} /></td>
                  <td style={{ maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.issue}</td>
                  <td><WalkStatusBadge status={r.status} /></td>
                  <td style={{ fontSize: 12, color: 'var(--ink-500)' }}>{r.creator?.display_name ?? '-'}</td>
                  <td style={{ fontSize: 12, color: 'var(--ink-500)' }}>{r.fixed_at ? r.fixed_at.split('T')[0] : '-'}</td>
                  <td>
                    <div className="row-actions">
                      {canEdit && (
                        <button className="icon-btn btn-sm" onClick={() => openEdit(r)} title="แก้ไข">
                          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        </button>
                      )}
                      {profile?.role === 'admin' && (
                        <button className="icon-btn btn-sm" onClick={() => handleDelete(r.id)} title="ลบ" style={{ color: 'var(--danger)' }}>
                          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? 'แก้ไข Detail Walk' : 'เพิ่ม Detail Walk'}
        subtitle={editing ? `รายการ: ${editing.id.slice(0, 8)}` : 'บันทึกปัญหาที่พบในสนาม'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setDrawerOpen(false)}>ยกเลิก</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving || !form.zone || !form.issue}>
              {saving ? 'กำลังบันทึก...' : editing ? 'บันทึกการแก้ไข' : 'เพิ่มรายการ'}
            </button>
          </>
        }
      >
        <div className="form-grid">
          <div className="field">
            <label className="field-label">วันที่ <span style={{ color: 'var(--danger)' }}>*</span></label>
            <input className="input" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
          </div>
          <div className="field">
            <label className="field-label">โซน <span style={{ color: 'var(--danger)' }}>*</span></label>
            <select className="select" value={form.zone} onChange={e => setForm(f => ({ ...f, zone: e.target.value as Zone }))}>
              <option value="">-- เลือกโซน --</option>
              {ZONES.map(z => <option key={z} value={z}>{ZONE_LABELS[z]}</option>)}
            </select>
          </div>
        </div>

        <div className="field">
          <label className="field-label">รายละเอียดปัญหา <span style={{ color: 'var(--danger)' }}>*</span></label>
          <textarea className="textarea" placeholder="อธิบายปัญหาที่พบ..." value={form.issue} onChange={e => setForm(f => ({ ...f, issue: e.target.value }))} rows={3} />
        </div>

        <div className="field">
          <label className="field-label">สถานะ</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {STATUSES.map(s => (
              <button key={s} onClick={() => setForm(f => ({ ...f, status: s }))}
                className={`chip ${form.status === s ? 'active' : ''}`}>
                {STATUS_LABELS[s]}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label className="field-label">หมายเหตุ</label>
          <textarea className="textarea" placeholder="หมายเหตุเพิ่มเติม (ถ้ามี)" value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} rows={2} />
        </div>

        <div className="field">
          <label className="field-label">รูปภาพ</label>
          <UploadZone
            bucket="photos"
            folder="detail-walk"
            value={form.pictures}
            onChange={pics => setForm(f => ({ ...f, pictures: pics }))}
          />
        </div>
      </Drawer>
    </>
  )
}
