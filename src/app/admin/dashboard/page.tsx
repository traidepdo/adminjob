import React from 'react';
import Link from 'next/link';
import {
  getDashboardStats,
  getRecentJobs,
  getRecentAuditLogs,
} from '@/services/dashboard.service';
import {
  Users,
  Building2,
  Briefcase,
  TrendingUp,
  FileText,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

export const revalidate = 0; // Disable static cache to ensure real-time dashboard data

export default async function DashboardPage() {
  const {
    totalUsers,
    totalCompanies,
    activeJobs,
    pendingJobs,
    pendingCompanies,
    candidateCount,
    employerCount,
    adminCount,
    totalRevenue,
  } = await getDashboardStats();

  const recentLogs = await getRecentAuditLogs();
  const recentJobs = await getRecentJobs(5);

  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
  };

  // Helper for displaying roles
  const getRoleLabel = (role: string | null) => {
    if (!role) return 'None';
    return role.toUpperCase();
  };

  const getActionLabel = (action: string) => {
    switch (action) {
      case 'TOGGLE_COMPANY_APPROVAL':
        return 'Thay đổi phê duyệt doanh nghiệp';
      case 'TOGGLE_COMPANY_ACTIVE':
        return 'Thay đổi trạng thái hoạt động doanh nghiệp';
      case 'ADMIN_LOGIN_SUCCESS':
        return 'Đăng nhập hệ thống Admin';
      case 'APPROVE_JOB':
        return 'Phê duyệt tin tuyển dụng';
      case 'CLOSE_JOB':
        return 'Đóng tin tuyển dụng';
      case 'UPDATE_JOB_BOOST':
        return 'Cập nhật Boost tin tuyển dụng';
      case 'TOGGLE_USER_ACTIVE':
        return 'Thay đổi kích hoạt người dùng';
      case 'TOGGLE_USER_LOCK':
        return 'Khóa/Mở khóa người dùng';
      case 'CREATE_BLOG_CATEGORY':
        return 'Tạo danh mục bài viết';
      case 'TOGGLE_BLOG_PUBLISH':
        return 'Thay đổi xuất bản bài viết';
      case 'CREATE_BLOG_POST':
        return 'Tạo bài viết mới';
      case 'DELETE_BLOG_POST':
        return 'Xóa bài viết';
      default:
        return action;
    }
  };

  // Max value helper for scaling bar charts
  const maxUserRoleCount = Math.max(candidateCount, employerCount, adminCount, 1);

  return (
    <div>
      <h1 className="page-title">Tổng quan hệ thống</h1>
      <p className="page-desc">Các chỉ số nền tảng thời gian thực và nhật ký hoạt động</p>

      {/* KPI Cards */}
      <div className="metrics-grid">
        <div className="glass-panel metric-card">
          <div className="metric-info">
            <span className="metric-label">Tổng người dùng</span>
            <span className="metric-value">{totalUsers}</span>
          </div>
          <div className="metric-icon" style={{ color: 'var(--primary)', backgroundColor: 'var(--primary-glow)' }}>
            <Users size={22} />
          </div>
        </div>

        <div className="glass-panel metric-card">
          <div className="metric-info">
            <span className="metric-label">Doanh nghiệp đã đăng ký</span>
            <span className="metric-value">{totalCompanies}</span>
          </div>
          <div className="metric-icon" style={{ color: 'var(--accent)', backgroundColor: 'var(--accent-glow)' }}>
            <Building2 size={22} />
          </div>
        </div>

        <div className="glass-panel metric-card">
          <div className="metric-info">
            <span className="metric-label">Công việc hoạt động</span>
            <span className="metric-value">{activeJobs}</span>
          </div>
          <div className="metric-icon" style={{ color: 'var(--success)', backgroundColor: 'var(--success-glow)' }}>
            <Briefcase size={22} />
          </div>
        </div>

        <div className="glass-panel metric-card">
          <div className="metric-info">
            <span className="metric-label">Doanh thu nền tảng</span>
            <span className="metric-value" style={{ fontSize: '1.25rem', fontWeight: 800 }}>{formatCurrency(totalRevenue)}</span>
          </div>
          <div className="metric-icon" style={{ color: '#fbbf24', backgroundColor: 'rgba(245,158,11,0.15)' }}>
            <TrendingUp size={22} />
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '32px', marginBottom: '32px' }}>
        {/* User distribution chart */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '24px', fontWeight: 600 }}>Phân bố vai trò người dùng</h3>
          
          <div className="chart-container">
            {/* Candidates Bar */}
            <div className="chart-bar-wrapper">
              <div className="chart-bar" style={{ height: `${(candidateCount / maxUserRoleCount) * 80}%` }}>
                <span className="chart-tooltip">{candidateCount} Ứng viên</span>
              </div>
              <span className="chart-label">Ứng viên</span>
            </div>

            {/* Employers Bar */}
            <div className="chart-bar-wrapper">
              <div className="chart-bar" style={{ height: `${(employerCount / maxUserRoleCount) * 80}%`, background: 'linear-gradient(to top, var(--accent-glow), var(--accent))' }}>
                <span className="chart-tooltip">{employerCount} Nhà tuyển dụng</span>
              </div>
              <span className="chart-label">Nhà tuyển dụng</span>
            </div>

            {/* Admins Bar */}
            <div className="chart-bar-wrapper">
              <div className="chart-bar" style={{ height: `${(adminCount / maxUserRoleCount) * 80}%`, background: 'linear-gradient(to top, var(--success-glow), var(--success))' }}>
                <span className="chart-tooltip">{adminCount} Admin</span>
              </div>
              <span className="chart-label">Admin</span>
            </div>
          </div>
        </div>

        {/* Action Panel */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', fontWeight: 600 }}>Yêu cầu xử lý</h3>
            
            {pendingJobs > 0 || pendingCompanies > 0 ? (
              <>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
                  Có tác vụ xác minh đang chờ quản trị viên phê duyệt nhanh.
                </p>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {pendingJobs > 0 && (
                    <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', padding: '16px', borderLeft: '4px solid var(--warning)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <AlertCircle size={20} color="var(--warning)" style={{ flexShrink: 0 }} />
                        <div>
                          <h4 style={{ fontSize: '0.9rem', fontWeight: 600 }}>Công việc chờ duyệt ({pendingJobs})</h4>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Review tin tuyển dụng của doanh nghiệp</p>
                        </div>
                      </div>
                      <Link href="/admin/jobs?status=PENDING" className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                        Duyệt ngay
                      </Link>
                    </div>
                  )}

                  {pendingCompanies > 0 && (
                    <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', padding: '16px', borderLeft: '4px solid var(--warning)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <AlertCircle size={20} color="var(--warning)" style={{ flexShrink: 0 }} />
                        <div>
                          <h4 style={{ fontSize: '0.9rem', fontWeight: 600 }}>Doanh nghiệp chờ duyệt ({pendingCompanies})</h4>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Xác minh hồ sơ đăng ký doanh nghiệp</p>
                        </div>
                      </div>
                      <Link href="/admin/companies?approved=PENDING" className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                        Duyệt ngay
                      </Link>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '40px 20px',
                textAlign: 'center',
                gap: '12px'
              }}>
                <CheckCircle size={48} color="#10b981" />
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>Hệ thống sạch sẽ!</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    Không có tin tuyển dụng hoặc doanh nghiệp nào đang chờ duyệt.
                  </p>
                </div>
              </div>
            )}
          </div>
          
          <div style={{ marginTop: '24px' }}>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Lưu ý: Phê duyệt doanh nghiệp sẽ cho phép họ tự động đăng tuyển tin công khai trên nền tảng.
            </p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '32px' }}>
        {/* Recent Jobs */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '20px', fontWeight: 600 }}>Tin tuyển dụng gần đây</h3>
          
          {recentJobs.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Không tìm thấy tin đăng tuyển dụng nào.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {recentJobs.map((job) => (
                <div key={job.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '12px', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 600 }}>{job.title}</h4>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{job.company.name} • {job.category.name}</p>
                  </div>
                  <span className={`badge ${job.status === 'ACTIVE' ? 'badge-success' : job.status === 'PENDING' ? 'badge-warning' : 'badge-primary'}`}>
                    {job.status === 'ACTIVE' ? 'ĐANG CHẠY' : job.status === 'PENDING' ? 'CHỜ DUYỆT' : job.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* System Logs */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '20px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={18} />
            <span>Nhật ký hoạt động</span>
          </h3>
          
          {recentLogs.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Không có nhật ký hệ thống gần đây.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '350px', overflowY: 'auto', paddingRight: '8px' }}>
              {recentLogs.map((log) => (
                <div key={log.id} style={{ fontSize: '0.85rem', display: 'flex', gap: '12px' }}>
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: log.action.includes('SUCCESS') ? 'var(--success)' : 'var(--primary)',
                    marginTop: '6px',
                    flexShrink: 0
                  }} />
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{getActionLabel(log.action)}</p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '2px' }}>{log.newValue}</p>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
