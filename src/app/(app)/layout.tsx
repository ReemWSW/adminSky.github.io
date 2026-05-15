import AuthProvider from '@/components/layout/AuthProvider'
import Sidebar from '@/components/layout/Sidebar'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <div className="app-shell">
        <Sidebar />
        <div className="main-area">
          {children}
        </div>
      </div>
    </AuthProvider>
  )
}
