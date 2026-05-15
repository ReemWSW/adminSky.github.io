'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Topbar from '@/components/layout/Topbar'
import * as XLSX from 'xlsx'

type ReportType = 'detail-walk' | 'emergency' | 'parts'

export default function ReportsPage() {
  const [loading, setLoading] = useState<ReportType | null>(null)

  async function exportExcel(type: ReportType) {
    setLoading(type)
    const supabase = createClient()
    let data: Record<string, unknown>[] = []
    let filename = ''

    if (type === 'detail-walk') {
      const { data: rows } = await supabase.from('detail_walks').select('date, zone, issue, status, fixed_at, note').order('date', { ascending: false })
      data = (rows ?? []).map(r => ({
        วันที่: r.date, โซน: r.zone, ปัญหา: r.issue,
        สถานะ: r.status, วันที่แก้ไข: r.fixed_at ?? '', หมายเหตุ: r.note ?? '',
      }))
      filename = 'detail-walk-report.xlsx'
    } else if (type === 'emergency') {
      const { data: rows } = await supabase.from('emergency_cases').select('case_no, case_type, date, status, pole_no, remark').order('date', { ascending: false })
      data = (rows ?? []).map(r => ({
        เลขเคส: r.case_no, ประเภท: r.case_type, วันที่: r.date,
        สถานะ: r.status, ตำแหน่ง: r.pole_no ?? '', หมายเหตุ: r.remark ?? '',
      }))
      filename = 'emergency-report.xlsx'
    } else {
      const { data: rows } = await supabase.from('parts_replacements').select('bike_code, date, issue_category, problem_detail, repair_type, status').order('date', { ascending: false })
      data = (rows ?? []).map(r => ({
        รหัสจักรยาน: r.bike_code, วันที่: r.date, ประเภทปัญหา: r.issue_category,
        รายละเอียด: r.problem_detail, ประเภทซ่อม: r.repair_type, สถานะ: r.status,
      }))
      filename = 'parts-report.xlsx'
    }

    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Report')
    XLSX.writeFile(wb, filename)
    setLoading(null)
  }

  const cards = [
    { type: 'detail-walk' as ReportType, title: 'Detail Walk', desc: 'รายงานการตรวจเดินสำรวจสนาม', icon: '🚶', color: 'var(--brand-violet-50)', iconColor: 'var(--brand-violet)' },
    { type: 'emergency' as ReportType, title: 'Emergency Cases', desc: 'รายงานเหตุฉุกเฉินและอุบัติเหตุ', icon: '🚑', color: 'var(--danger-bg)', iconColor: 'var(--danger)' },
    { type: 'parts' as ReportType, title: 'Parts & Repair', desc: 'รายงานการซ่อมบำรุงและอะไหล่', icon: '🔧', color: 'var(--warning-bg)', iconColor: 'var(--warning)' },
  ]

  return (
    <>
      <Topbar title="รายงาน & Export" subtitle="ดาวน์โหลดข้อมูลในรูปแบบ Excel" />
      <div className="page-body">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {cards.map(c => (
            <div key={c.type} className="card">
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
                <div style={{ width: 48, height: 48, borderRadius: 'var(--radius)', background: c.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
                  {c.icon}
                </div>
                <div>
                  <div className="card-title">{c.title}</div>
                  <div className="card-sub">{c.desc}</div>
                </div>
                <button
                  className="btn btn-secondary btn-sm"
                  style={{ marginTop: 'auto' }}
                  onClick={() => exportExcel(c.type)}
                  disabled={loading === c.type}
                >
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                  </svg>
                  {loading === c.type ? 'กำลังดาวน์โหลด...' : 'Export Excel'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
