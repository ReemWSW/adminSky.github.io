'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/store/authStore'
import { ROLE_LABELS } from '@/types'

type NavItem = { href: string; label: string; icon: React.ReactNode; badge?: number; roles?: string[] }

const navMain: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: <IconGrid /> },
  { href: '/detail-walk', label: 'Detail Walk', icon: <IconWalk /> },
  { href: '/emergency', label: 'Emergency', icon: <IconSiren /> },
  { href: '/parts', label: 'อะไหล่/ซ่อม', icon: <IconTool /> },
]
const navReports: NavItem[] = [
  { href: '/reports', label: 'รายงาน & Export', icon: <IconChart />, roles: ['admin', 'supervisor'] },
]
const navSystem: NavItem[] = [
  { href: '/users', label: 'ผู้ใช้งาน', icon: <IconUsers />, roles: ['admin'] },
  { href: '/settings', label: 'ตั้งค่า', icon: <IconSettings />, roles: ['admin'] },
]

export default function Sidebar({ pendingCounts }: { pendingCounts?: { walk: number; emergency: number; parts: number } }) {
  const pathname = usePathname()
  const router = useRouter()
  const profile = useAuthStore(s => s.profile)

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  function NavLink({ item }: { item: NavItem }) {
    if (item.roles && profile && !item.roles.includes(profile.role)) return null
    const active = pathname === item.href || pathname.startsWith(item.href + '/')
    const badge = item.href === '/detail-walk' ? pendingCounts?.walk
      : item.href === '/emergency' ? pendingCounts?.emergency
      : item.href === '/parts' ? pendingCounts?.parts
      : undefined
    return (
      <Link href={item.href} className={`nav-item ${active ? 'active' : ''}`}>
        {item.icon}
        <span>{item.label}</span>
        {badge && badge > 0 ? <span className="nav-badge">{badge}</span> : null}
      </Link>
    )
  }

  const initials = profile?.display_name?.slice(0, 2).toUpperCase() ?? '??'

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <div className="logo-mark">S</div>
          <div>
            <div className="sidebar-title">Skylane Ops</div>
            <div className="sidebar-sub">ระบบบริหารสนามจักรยาน</div>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">งานหลัก</div>
        {navMain.map(item => <NavLink key={item.href} item={item} />)}

        <div className="nav-section-label" style={{ marginTop: 8 }}>รายงาน</div>
        {navReports.map(item => <NavLink key={item.href} item={item} />)}

        <div className="nav-section-label" style={{ marginTop: 8 }}>ระบบ</div>
        {navSystem.map(item => <NavLink key={item.href} item={item} />)}
      </nav>

      <div className="sidebar-footer">
        <div className="user-chip" onClick={handleLogout} title="ออกจากระบบ">
          <div className="avatar avatar-sm">{initials}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-900)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {profile?.display_name ?? 'Loading...'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--ink-500)' }}>
              {profile ? ROLE_LABELS[profile.role] : ''}
            </div>
          </div>
          <svg width="14" height="14" fill="none" stroke="var(--ink-400)" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        </div>
      </div>
    </aside>
  )
}

function IconGrid() {
  return <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
}
function IconWalk() {
  return <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="4" r="1"/><path d="m7 21 3-6 2 2 2-4 3 8"/><path d="m6 11 1-4 4 2 2-2 4 1"/></svg>
}
function IconSiren() {
  return <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M22 12h-4"/><path d="M2 12h4"/><path d="M12 2v4"/><path d="m4.93 4.93 2.83 2.83"/><path d="m16.24 7.76 2.83-2.83"/><path d="M12 12v4"/><path d="M8 16H4a2 2 0 0 0-2 2v2h20v-2a2 2 0 0 0-2-2h-4"/><rect x="8" y="12" width="8" height="4" rx="1"/></svg>
}
function IconTool() {
  return <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
}
function IconChart() {
  return <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
}
function IconUsers() {
  return <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
}
function IconSettings() {
  return <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
}
