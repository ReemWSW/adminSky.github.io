'use client'
import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import Topbar from '@/components/layout/Topbar'
import Drawer from '@/components/ui/Drawer'
import { EmergencyStatusBadge } from '@/components/ui/StatusBadge'
import UploadZone from '@/components/ui/UploadZone'
import { useAuthStore } from '@/store/authStore'
import { CASE_TYPE_LABELS, EMERGENCY_STATUS_LABELS } from '@/types'
import type { EmergencyCase, CaseType, EmergencyStatus, Lane } from '@/types'

const CASE_TYPES = Object.keys(CASE_TYPE_LABELS) as CaseType[]
const LANES: { key: Lane; label: string }[] = [
  { key: 'normal_1', label: 'Normal 1' },
  { key: 'normal_2', label: 'Normal 2' },
  { key: 'normal_3', label: 'Normal 3' },
  { key: 'normal_4', label: 'Normal 4' },
  { key: 'fast_1', label: 'Fast 1' },
  { key: 'fast_2', label: 'Fast 2' },
]

const emptyForm = {
  case_type: '' as CaseType | '',
  date: new Date().toISOString().split('T')[0],
  status: 'open' as EmergencyStatus,
  remark: '',
  pictures: [] as string[],
  pole_no: '',
  lanes: [] as Lane[],
  inspector: '',
  fix_date: '',
  fix_details: '',
  arrival_time: '',
  rescue_duration_min: '',
  location_km: '',
  location_pump: '',
  location_other: '',
  injury_type: '',
  case_type_detail: '',
  operation: '',
  credit: '',
  victim_name: '',
  victim_age: '',
  victim_gender: '',
  victim_parent_name: '',
  victim_parent_phone: '',
  victim_id_card: '',
}

const CASE_TYPE_ICONS: Record<CaseType, string> = {
  crack_track: '🛤️',
  accident_main: '🚑',
  accident_kids: '👶',
}

export default function EmergencyPage() {
  const profile = useAuthStore(s => s.profile)
  const [records, setRecords] = useState<EmergencyCase[]>([])
  const [loading, setLoading] = useState(true)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<EmergencyCase | null>(null)
  const [form, setForm] = useState({ ...emptyForm })
  const [saving, setSaving] = useState(false)
  const [filterType, setFilterType] = useState<CaseType | 'all'>('all')
  const [filterStatus, setFilterStatus] = useState<EmergencyStatus | 'all'>('all')

  const load = useCallback(async () => {
    const supabase = createClient()
    let q = supabase.from('emergency_cases').select('*, creator:profiles!created_by(display_name)').order('date', { ascending: false })
    if (filterType !== 'all') q = q.eq('case_type', filterType)
    if (filterStatus !== 'all') q = q.eq('status', filterStatus)
    const { data } = await q
    setRecords((data as EmergencyCase[]) ?? [])
    setLoading(false)
  }, [filterType, filterStatus])

  useEffect(() => { load() }, [load])

  function openCreate(caseType: CaseType) {
    setPickerOpen(false)
    setEditing(null)
    setForm({ ...emptyForm, case_type: caseType })
    setDrawerOpen(true)
  }

  function openEdit(r: EmergencyCase) {
    setEditing(r)
    setForm({
      case_type: r.case_type,
      date: r.date,
      status: r.status,
      remark: r.remark ?? '',
      pictures: r.pictures ?? [],
      pole_no: r.pole_no ?? '',
      lanes: r.lanes ?? [],
      inspector: r.inspector ?? '',
      fix_date: r.fix_date ?? '',
      fix_details: r.fix_details ?? '',
      arrival_time: r.arrival_time ?? '',
      rescue_duration_min: String(r.rescue_duration_min ?? ''),
      location_km: r.location_km ?? '',
      location_pump: r.location_pump ?? '',
      location_other: r.location_other ?? '',
      injury_type: r.injury_type ?? '',
      case_type_detail: r.case_type_detail ?? '',
      operation: r.operation ?? '',
      credit: r.credit ?? '',
      victim_name: r.victim?.name ?? '',
      victim_age: String(r.victim?.age ?? ''),
      victim_gender: r.victim?.gender ?? '',
      victim_parent_name: r.victim?.parent_name ?? '',
      victim_parent_phone: r.victim?.parent_phone ?? '',
      victim_id_card: r.victim?.id_card ?? '',
    })
    setDrawerOpen(true)
  }

  async function handleSave() {
    if (!form.case_type) return
    setSaving(true)
    const supabase = createClient()

    // Auto case number
    let caseNo = editing?.case_no ?? ''
    if (!editing) {
      const prefix = form.case_type === 'crack_track' ? 'CT' : form.case_type === 'accident_main' ? 'AM' : 'AK'
      const year = new Date().getFullYear()
      const { count } = await supabase.from('emergency_cases').select('*', { count: 'exact', head: true }).eq('case_type', form.case_type)
      caseNo = `${prefix}-${year}-${String((count ?? 0) + 1).padStart(4, '0')}`
    }

    const now = new Date().toISOString()
    const payload = {
      case_type: form.case_type,
      date: form.date,
      status: form.status,
      remark: form.remark || null,
      pictures: form.pictures,
      pole_no: form.pole_no || null,
      lanes: form.lanes.length ? form.lanes : null,
      inspector: form.inspector || null,
      fix_date: form.fix_date || null,
      fix_details: form.fix_details || null,
      arrival_time: form.arrival_time || null,
      rescue_duration_min: form.rescue_duration_min ? Number(form.rescue_duration_min) : null,
      location_km: form.location_km || null,
      location_pump: form.location_pump || null,
      location_other: form.location_other || null,
      injury_type: form.injury_type || null,
      case_type_detail: form.case_type_detail || null,
      operation: form.operation || null,
      credit: form.credit || null,
      victim: (form.case_type !== 'crack_track' && form.victim_name) ? {
        name: form.victim_name,
        age: form.victim_age ? Number(form.victim_age) : null,
        gender: form.victim_gender || null,
        parent_name: form.victim_parent_name || null,
        parent_phone: form.victim_parent_phone || null,
        id_card: form.victim_id_card || null,
      } : null,
      updated_at: now,
    }

    if (editing) {
      await supabase.from('emergency_cases').update(payload).eq('id', editing.id)
    } else {
      await supabase.from('emergency_cases').insert({ ...payload, case_no: caseNo, created_by: profile?.id, created_at: now })
    }
    setSaving(false)
    setDrawerOpen(false)
    load()
  }

  async function handleDelete(id: string) {
    if (!confirm('ยืนยันการลบเคสนี้?')) return
    const supabase = createClient()
    await supabase.from('emergency_cases').delete().eq('id', id)
    load()
  }

  function toggleLane(lane: Lane) {
    setForm(f => ({
      ...f,
      lanes: f.lanes.includes(lane) ? f.lanes.filter(l => l !== lane) : [...f.lanes, lane],
    }))
  }

  const openCases = records.filter(r => r.status === 'open')
  const canEdit = profile && ['admin', 'supervisor', 'officer'].includes(profile.role)

  return (
    <>
      <Topbar
        title="Emergency"
        subtitle={`${records.length} เคสทั้งหมด`}
        actions={
          canEdit ? (
            <button className="btn btn-primary btn-sm" onClick={() => setPickerOpen(true)}>
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              เปิดเคสใหม่
            </button>
          ) : undefined
        }
      />
      <div className="page-body">
        {/* Alert banner */}
        {openCases.length > 0 && (
          <div className="alert-banner alert-banner-danger">
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            มีเคสเปิดอยู่ {openCases.length} เคส — รอการดำเนินการ
          </div>
        )}

        {/* Filters */}
        <div className="filter-bar">
          <button className={`chip ${filterType === 'all' ? 'active' : ''}`} onClick={() => setFilterType('all')}>ทั้งหมด</button>
          {CASE_TYPES.map(t => (
            <button key={t} className={`chip ${filterType === t ? 'active' : ''}`} onClick={() => setFilterType(t)}>
              {CASE_TYPE_ICONS[t]} {CASE_TYPE_LABELS[t]}
            </button>
          ))}
          <div style={{ width: 1, height: 20, background: 'var(--line)', margin: '0 4px' }} />
          <select className="select" style={{ width: 'auto', padding: '5px 28px 5px 10px' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value as EmergencyStatus | 'all')}>
            <option value="all">สถานะทั้งหมด</option>
            {(Object.keys(EMERGENCY_STATUS_LABELS) as EmergencyStatus[]).map(s => (
              <option key={s} value={s}>{EMERGENCY_STATUS_LABELS[s]}</option>
            ))}
          </select>
        </div>

        {/* Table */}
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>เลขเคส</th>
                <th>ประเภท</th>
                <th>วันที่</th>
                <th>สถานะ</th>
                <th>หมายเหตุ</th>
                <th>ผู้บันทึก</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--ink-400)' }}>กำลังโหลด...</td></tr>
              ) : records.length === 0 ? (
                <tr><td colSpan={7}>
                  <div className="empty">
                    <div className="empty-icon">🚑</div>
                    <div className="empty-title">ยังไม่มีเคส Emergency</div>
                    <div className="empty-desc">กดปุ่ม &ldquo;เปิดเคสใหม่&rdquo; เพื่อบันทึกเหตุการณ์</div>
                  </div>
                </td></tr>
              ) : records.map(r => (
                <tr key={r.id}>
                  <td className="cell-mono">{r.case_no}</td>
                  <td>
                    <span style={{ fontSize: 12 }}>{CASE_TYPE_ICONS[r.case_type]} {CASE_TYPE_LABELS[r.case_type]}</span>
                  </td>
                  <td className="cell-mono">{r.date}</td>
                  <td><EmergencyStatusBadge status={r.status} /></td>
                  <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12, color: 'var(--ink-500)' }}>{r.remark ?? '-'}</td>
                  <td style={{ fontSize: 12, color: 'var(--ink-500)' }}>{r.creator?.display_name ?? '-'}</td>
                  <td>
                    <div className="row-actions">
                      {canEdit && (
                        <button className="icon-btn btn-sm" onClick={() => openEdit(r)} title="แก้ไข">
                          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        </button>
                      )}
                      {profile?.role === 'admin' && (
                        <button className="icon-btn btn-sm" onClick={() => handleDelete(r.id)} style={{ color: 'var(--danger)' }}>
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

      {/* Type Picker Modal */}
      {pickerOpen && (
        <div className="modal-backdrop" onClick={() => setPickerOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="card-title">เลือกประเภทเคส</div>
              <div className="card-sub" style={{ marginTop: 4 }}>เลือกประเภทของเหตุการณ์ที่ต้องการบันทึก</div>
            </div>
            <div className="modal-body">
              <div className="type-picker">
                {CASE_TYPES.map(t => (
                  <div key={t} className="type-card" onClick={() => openCreate(t)}>
                    <div className="type-card-icon" style={{ fontSize: 28 }}>{CASE_TYPE_ICONS[t]}</div>
                    <div className="type-card-label">{CASE_TYPE_LABELS[t]}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setPickerOpen(false)}>ยกเลิก</button>
            </div>
          </div>
        </div>
      )}

      {/* Emergency Drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? `แก้ไขเคส ${editing.case_no}` : 'เปิดเคสใหม่'}
        subtitle={form.case_type ? CASE_TYPE_LABELS[form.case_type as CaseType] : ''}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setDrawerOpen(false)}>ยกเลิก</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'กำลังบันทึก...' : editing ? 'บันทึกการแก้ไข' : 'เปิดเคส'}
            </button>
          </>
        }
      >
        <div className="form-grid">
          <div className="field">
            <label className="field-label">วันที่</label>
            <input className="input" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
          </div>
          <div className="field">
            <label className="field-label">สถานะ</label>
            <select className="select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as EmergencyStatus }))}>
              {(Object.keys(EMERGENCY_STATUS_LABELS) as EmergencyStatus[]).map(s => (
                <option key={s} value={s}>{EMERGENCY_STATUS_LABELS[s]}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label className="field-label">หมายเลขเสา / ตำแหน่ง</label>
          <input className="input" placeholder="เช่น P-045" value={form.pole_no} onChange={e => setForm(f => ({ ...f, pole_no: e.target.value }))} />
        </div>

        {/* Crack Track specific */}
        {form.case_type === 'crack_track' && (
          <>
            <div className="field">
              <label className="field-label">เลน (เลือกได้หลายเลน)</label>
              <div className="lane-grid">
                {LANES.map(l => (
                  <label key={l.key} className="lane-check">
                    <input type="checkbox" checked={form.lanes.includes(l.key)} onChange={() => toggleLane(l.key)} />
                    {l.label}
                  </label>
                ))}
              </div>
            </div>
            <div className="form-grid">
              <div className="field">
                <label className="field-label">ผู้ตรวจสอบ</label>
                <input className="input" placeholder="ชื่อผู้ตรวจสอบ" value={form.inspector} onChange={e => setForm(f => ({ ...f, inspector: e.target.value }))} />
              </div>
              <div className="field">
                <label className="field-label">วันที่ซ่อมแซม</label>
                <input className="input" type="date" value={form.fix_date} onChange={e => setForm(f => ({ ...f, fix_date: e.target.value }))} />
              </div>
            </div>
            <div className="field">
              <label className="field-label">รายละเอียดการซ่อม</label>
              <textarea className="textarea" rows={2} value={form.fix_details} onChange={e => setForm(f => ({ ...f, fix_details: e.target.value }))} />
            </div>
          </>
        )}

        {/* Accident specific */}
        {(form.case_type === 'accident_main' || form.case_type === 'accident_kids') && (
          <>
            <div className="form-section-title">ข้อมูลเหตุการณ์</div>
            <div className="form-grid">
              <div className="field">
                <label className="field-label">เวลาถึงที่เกิดเหตุ</label>
                <input className="input" type="time" value={form.arrival_time} onChange={e => setForm(f => ({ ...f, arrival_time: e.target.value }))} />
              </div>
              <div className="field">
                <label className="field-label">ระยะเวลาช่วยเหลือ (นาที)</label>
                <input className="input" type="number" min="0" value={form.rescue_duration_min} onChange={e => setForm(f => ({ ...f, rescue_duration_min: e.target.value }))} />
              </div>
            </div>
            <div className="field">
              <label className="field-label">ประเภทการบาดเจ็บ</label>
              <input className="input" placeholder="เช่น ล้ม, กระดูกหัก" value={form.injury_type} onChange={e => setForm(f => ({ ...f, injury_type: e.target.value }))} />
            </div>
            <div className="field">
              <label className="field-label">รายละเอียดการดำเนินการ</label>
              <textarea className="textarea" rows={2} value={form.operation} onChange={e => setForm(f => ({ ...f, operation: e.target.value }))} />
            </div>

            <div className="form-section-title">ข้อมูลผู้บาดเจ็บ</div>
            <div className="form-grid">
              <div className="field">
                <label className="field-label">ชื่อ-นามสกุล</label>
                <input className="input" value={form.victim_name} onChange={e => setForm(f => ({ ...f, victim_name: e.target.value }))} />
              </div>
              <div className="field">
                <label className="field-label">อายุ</label>
                <input className="input" type="number" min="0" value={form.victim_age} onChange={e => setForm(f => ({ ...f, victim_age: e.target.value }))} />
              </div>
              <div className="field">
                <label className="field-label">เพศ</label>
                <select className="select" value={form.victim_gender} onChange={e => setForm(f => ({ ...f, victim_gender: e.target.value }))}>
                  <option value="">-- เลือก --</option>
                  <option value="male">ชาย</option>
                  <option value="female">หญิง</option>
                  <option value="other">อื่นๆ</option>
                </select>
              </div>
              <div className="field">
                <label className="field-label">เลขบัตรประชาชน</label>
                <input className="input" value={form.victim_id_card} onChange={e => setForm(f => ({ ...f, victim_id_card: e.target.value }))} />
              </div>
            </div>

            {form.case_type === 'accident_kids' && (
              <>
                <div className="form-section-title">ข้อมูลผู้ปกครอง</div>
                <div className="form-grid">
                  <div className="field">
                    <label className="field-label">ชื่อผู้ปกครอง</label>
                    <input className="input" value={form.victim_parent_name} onChange={e => setForm(f => ({ ...f, victim_parent_name: e.target.value }))} />
                  </div>
                  <div className="field">
                    <label className="field-label">เบอร์โทรผู้ปกครอง</label>
                    <input className="input" type="tel" value={form.victim_parent_phone} onChange={e => setForm(f => ({ ...f, victim_parent_phone: e.target.value }))} />
                  </div>
                </div>
              </>
            )}
          </>
        )}

        <div className="field">
          <label className="field-label">หมายเหตุ</label>
          <textarea className="textarea" rows={2} value={form.remark} onChange={e => setForm(f => ({ ...f, remark: e.target.value }))} />
        </div>

        <div className="field">
          <label className="field-label">รูปภาพ / เอกสาร</label>
          <UploadZone bucket="photos" folder="emergency" value={form.pictures} onChange={pics => setForm(f => ({ ...f, pictures: pics }))} />
        </div>
      </Drawer>
    </>
  )
}
