import Topbar from '@/components/layout/Topbar'

export default function SettingsPage() {
  return (
    <>
      <Topbar title="ตั้งค่า" subtitle="การตั้งค่าระบบ" />
      <div className="page-body">
        <div className="card" style={{ maxWidth: 600 }}>
          <div className="card-header">
            <div className="card-title">ข้อมูลระบบ</div>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--line)' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>ชื่อระบบ</div>
                  <div style={{ fontSize: 12, color: 'var(--ink-500)' }}>Skylane Operations</div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--line)' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>เวอร์ชัน</div>
                  <div style={{ fontSize: 12, color: 'var(--ink-500)' }}>v1.0.0</div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>Database</div>
                  <div style={{ fontSize: 12, color: 'var(--ink-500)' }}>Supabase PostgreSQL</div>
                </div>
                <span className="badge badge-success"><span className="badge-dot" />เชื่อมต่อแล้ว</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
