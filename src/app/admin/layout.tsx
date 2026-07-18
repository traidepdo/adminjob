import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { verifyJWT } from '@/lib/jwt';
import {
  LayoutDashboard,
  Users,
  Building2,
  Briefcase,
  BookOpen,
  CreditCard,
  LogOut,
  Shield,
  Activity
} from 'lucide-react';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get('admin_session')?.value;
  
  if (!sessionToken) {
    redirect('/login');
  }

  const payload = await verifyJWT(sessionToken);
  if (!payload || payload.role !== 'ADMIN') {
    redirect('/login');
  }

  // Logout Server Action
  async function handleLogout() {
    'use server';
    const store = await cookies();
    store.delete('admin_session');
    redirect('/login');
  }

  return (
    <div className="admin-layout">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <Shield className="brand-icon" size={24} color="#3b82f6" />
          <span className="brand-text">PQ Jobs Admin</span>
        </div>
        
        <nav className="sidebar-menu">
          <Link href="/admin/dashboard" className="sidebar-item">
            <LayoutDashboard size={18} />
            <span>Tổng quan</span>
          </Link>
          
          <Link href="/admin/users" className="sidebar-item">
            <Users size={18} />
            <span>Quản lý Người dùng</span>
          </Link>
          
          <Link href="/admin/companies" className="sidebar-item">
            <Building2 size={18} />
            <span>Doanh nghiệp</span>
          </Link>
          
          <Link href="/admin/jobs" className="sidebar-item">
            <Briefcase size={18} />
            <span>Tin tuyển dụng</span>
          </Link>
          
          <Link href="/admin/blogs" className="sidebar-item">
            <BookOpen size={18} />
            <span>Quản lý bài viết</span>
          </Link>
          
          <Link href="/admin/payments" className="sidebar-item">
            <CreditCard size={18} />
            <span>Lịch sử giao dịch</span>
          </Link>
        </nav>
        
        <div className="sidebar-footer">
          <form action={handleLogout}>
            <button type="submit" className="btn btn-secondary" style={{ width: '100%', justifyContent: 'flex-start', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#ef4444' }}>
              <LogOut size={16} />
              <span style={{ marginLeft: '8px' }}>Đăng xuất</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Main Panel */}
      <div className="admin-main">
        {/* Header */}
        <header className="admin-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={16} color="#10b981" />
            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Hệ thống Trực tuyến • Đã kết nối Database
            </span>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>{payload.email.split('@')[0]}</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Quản trị viên</p>
            </div>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1rem',
              fontWeight: 'bold',
              color: '#ffffff'
            }}>
              {payload.email[0].toUpperCase()}
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="admin-content">
          {children}
        </main>
      </div>
    </div>
  );
}
