import React from 'react';
import { ActiveToggle, LockToggle } from '@/components/users/UserToggles';
import { Pagination } from '@/components/Pagination';
import { getUsersList } from '@/services/user.service';
import { UsersPageProps } from '@/types/admin';
import { Search, UserCheck, ShieldAlert, Calendar } from 'lucide-react';

export const revalidate = 0; // Live data always

export default async function UsersPage({ searchParams }: UsersPageProps) {
  const params = await searchParams;
  const search = params.search || '';
  const role = params.role || 'ALL';
  const currentPage = Number(params.page) || 1;
  const limit = 10;

  const { users, totalUsers } = await getUsersList({
    search,
    role,
    page: currentPage,
    limit,
  });

  const totalPages = Math.ceil(totalUsers / limit);

  return (
    <div>
      <h1 className="page-title">Quản lý Người dùng</h1>
      <p className="page-desc">Danh sách và quản trị tài khoản ứng viên, nhà tuyển dụng và quản trị viên</p>

      {/* Filter / Search Form */}
      <form method="GET" action="/admin/users" className="glass-panel" style={{ padding: '20px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '260px', position: 'relative' }}>
            <Search size={16} color="var(--text-muted)" style={{
              position: 'absolute',
              left: 16,
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none'
            }} />
            <input
              name="search"
              placeholder="Tìm kiếm theo tên, email hoặc số điện thoại..."
              className="form-input"
              style={{ paddingLeft: '44px' }}
              defaultValue={search}
            />
          </div>
          
          <div style={{ width: '180px' }}>
            <select name="role" className="form-input" defaultValue={role}>
              <option value="ALL">Tất cả vai trò</option>
              <option value="CANDIDATE">Ứng viên</option>
              <option value="EMPLOYER">Nhà tuyển dụng</option>
              <option value="ADMIN">Quản trị viên</option>
            </select>
          </div>
          
          <button type="submit" className="btn btn-primary" style={{ padding: '12px 28px' }}>
            Áp dụng lọc
          </button>
        </div>
      </form>

      {/* Users Table */}
      <div className="table-container">
        {users.length === 0 ? (
          <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <p>Không tìm thấy tài khoản người dùng nào khớp với điều kiện tìm kiếm.</p>
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Thông tin cá nhân</th>
                <th>Liên hệ</th>
                <th>Vai trò</th>
                <th>Ngày đăng ký</th>
                <th style={{ textAlign: 'center' }}>Hoạt động</th>
                <th style={{ textAlign: 'center' }}>Khóa</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.01) 100%)',
                        border: '1px solid var(--border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold',
                        color: 'var(--primary)'
                      }}>
                        {user.name ? user.name[0].toUpperCase() : 'U'}
                      </div>
                      <div>
                        <p style={{ fontWeight: 600 }}>{user.name || 'Ẩn danh'}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {user.id}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <p style={{ fontSize: '0.9rem' }}>{user.email}</p>
                    {user.phone && <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{user.phone}</p>}
                  </td>
                  <td>
                    <span className={`badge ${
                      user.role === 'ADMIN' 
                        ? 'badge-danger' 
                        : user.role === 'EMPLOYER' 
                          ? 'badge-primary' 
                          : 'badge-success'
                    }`}>
                      {user.role === 'ADMIN' ? 'Admin' : user.role === 'EMPLOYER' ? 'Nhà tuyển dụng' : user.role === 'CANDIDATE' ? 'Ứng viên' : 'Không có'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      <Calendar size={14} color="var(--text-muted)" />
                      <span>{new Date(user.createdAt).toLocaleDateString()}</span>
                    </div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                      <ActiveToggle userId={user.id} isActive={user.isActive} />
                    </div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                      <LockToggle userId={user.id} isLocked={user.isLocked} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalUsers}
        baseUrl="/admin/users"
        searchParams={params}
      />
    </div>
  );
}
