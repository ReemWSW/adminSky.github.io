'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Topbar from '@/components/layout/Topbar'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

type Counts = { walk_pending: number; emergency_open: number; parts_pending: number; total_this_month: number }

const MONTH_LABELS = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.']

export default function DashboardPage() {
  const [counts, setCounts] = useState<Counts>({ walk_pending: 0, emergency_open: 0, parts_pending: 0, total_this_month: 0 })
  const [walkTrend, setWalkTrend] = useState<{ month: string; count: number }[]>([])
  const [emergencyTrend, setEmergencyTrend] = useState<{ month: string; count: number }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const now = new Date()
      const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

      const [
        { count: walkPending },
        { count: emergencyOpen },
        { count: partsPending },
        { count: totalMonth },
      ] = await Promise.all([
        supabase.from('detail_walks').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('emergency_cases').select('*', { count: 'exact', head: true }).eq('status', 'open'),
        supabase.from('parts_replacements').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('detail_walks').select('*', { count: 'exact', head: true }).gte('date', `${thisMonth}-01`),
      ])

      setCounts({
        walk_pending: walkPending ?? 0,
        emergency_open: emergencyOpen ?? 0,
        parts_pending: partsPending ?? 0,
        total_this_month: totalMonth ?? 0,
      })

      // Trend last 6 months
      const months = Array.from({ length: 6 }, (_, i) => {
        const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1)
        return { year: d.getFullYear(), month: d.getMonth() + 1, label: MONTH_LABELS[d.getMonth()] }
      })

      const walkTrendData = await Promise.all(months.map(async ({ year, month, label }) => {
        const start = `${year}-${String(month).padStart(2, '0')}-01`
        const end = `${year}-${String(month).padStart(2, '0')}-31`
        const { count } = await supabase.from('detail_walks').select('*', { count: 'exact', head: true }).gte('date', start).lte('date', end)
        return { month: label, count: count ?? 0 }
      }))

      const emergencyTrendData = await Promise.all(months.map(async ({ year, month, label }) => {
        const start = `${year}-${String(month).padStart(2, '0')}-01`
        const end = `${year}-${String(month).padStart(2, '0')}-31`
        const { count } = await supabase.from('emergency_cases').select('*', { count: 'exact', head: true }).gte('date', start).lte('date', end)
        return { month: label, count: count ?? 0 }
      }))

      setWalkTrend(walkTrendData)
      setEmergencyTrend(emergencyTrendData)
      setLoading(false)
    }
    load()
  }, [])

  return (
    <>
      <Topbar title="Dashboard" subtitle="ภาพรวมการดำเนินงานสนามจักรยาน" />
      <div className="page-body">
        {/* Stat Grid */}
        <div className="stat-grid">
          <div className="stat featured">
            <div className="stat-icon" style={{ background: 'rgba(255,255,255,0.2)' }}>
              <svg width="18" height="18" fill="none" stroke="#fff" strokeWidth="2" viewBox="0 0 24 24">
                <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
              </svg>
            </div>
            <div className="stat-value">{loading ? '...' : counts.walk_pending + counts.emergency_open + counts.parts_pending}</div>
            <div className="stat-label">งานรอดำเนินการทั้งหมด</div>
            <div className="stat-meta">อัปเดต real-time</div>
          </div>
          <div className="stat">
            <div className="stat-icon" style={{ background: 'var(--brand-violet-50)' }}>
              <svg width="18" height="18" fill="none" stroke="var(--brand-violet)" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="4" r="1"/><path d="m7 21 3-6 2 2 2-4 3 8"/><path d="m6 11 1-4 4 2 2-2 4 1"/>
              </svg>
            </div>
            <div className="stat-value" style={{ color: 'var(--ink-900)' }}>{loading ? '...' : counts.walk_pending}</div>
            <div className="stat-label">Detail Walk รอดำเนินการ</div>
            <div className="stat-meta">เดือนนี้ทั้งหมด {counts.total_this_month} รายการ</div>
          </div>
          <div className="stat">
            <div className="stat-icon" style={{ background: 'var(--danger-bg)' }}>
              <svg width="18" height="18" fill="none" stroke="var(--danger)" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M22 12h-4M2 12h4M12 2v4M4.93 4.93l2.83 2.83M16.24 7.76l2.83-2.83M12 12v4M8 16H4a2 2 0 0 0-2 2v2h20v-2a2 2 0 0 0-2-2h-4"/><rect x="8" y="12" width="8" height="4" rx="1"/>
              </svg>
            </div>
            <div className="stat-value" style={{ color: 'var(--ink-900)' }}>{loading ? '...' : counts.emergency_open}</div>
            <div className="stat-label">Emergency เปิดอยู่</div>
            <div className="stat-meta">ต้องดำเนินการด่วน</div>
          </div>
          <div className="stat">
            <div className="stat-icon" style={{ background: 'var(--warning-bg)' }}>
              <svg width="18" height="18" fill="none" stroke="var(--warning)" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
              </svg>
            </div>
            <div className="stat-value" style={{ color: 'var(--ink-900)' }}>{loading ? '...' : counts.parts_pending}</div>
            <div className="stat-label">อะไหล่รอซ่อม</div>
            <div className="stat-meta">ทั้งหมดในระบบ</div>
          </div>
        </div>

        {/* Charts */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Detail Walk (6 เดือนล่าสุด)</div>
                <div className="card-sub">จำนวนรายการที่บันทึกต่อเดือน</div>
              </div>
            </div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={walkTrend} barSize={28}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--ink-500)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--ink-500)' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--line)', fontSize: 12 }} />
                  <Bar dataKey="count" name="รายการ" fill="#6D5BE3" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Emergency Cases (6 เดือนล่าสุด)</div>
                <div className="card-sub">จำนวนเคสที่เกิดขึ้นต่อเดือน</div>
              </div>
            </div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={emergencyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--ink-500)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--ink-500)' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--line)', fontSize: 12 }} />
                  <Line dataKey="count" name="เคส" stroke="#EF4444" strokeWidth={2} dot={{ r: 4, fill: '#EF4444' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
