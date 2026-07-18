import React from 'react';
import { ApproveButton, CloseButton, BoostButton } from '@/components/jobs/JobControls';
import { Pagination } from '@/components/Pagination';
import { getJobsList } from '@/services/job.service';
import { JobsPageProps } from '@/types/admin';
import { Search, Briefcase, Calendar, Star, Building } from 'lucide-react';
import { JobStatus } from '@prisma/client';

export const revalidate = 0; // Live data always

export default async function JobsPage({ searchParams }: JobsPageProps) {
  const params = await searchParams;
  const search = params.search || '';
  const status = params.status || 'ALL';
  const currentPage = Number(params.page) || 1;
  const limit = 10;

  const { jobs, totalJobs } = await getJobsList({
    search,
    status,
    page: currentPage,
    limit,
  });

  const totalPages = Math.ceil(totalJobs / limit);

  const getStatusBadgeClass = (s: JobStatus) => {
    switch (s) {
      case 'ACTIVE':
        return 'badge-success';
      case 'PENDING':
        return 'badge-warning';
      case 'CLOSED':
        return 'badge-danger';
      default:
        return 'badge-primary';
    }
  };

  const formatSalary = (min: number | null, max: number | null) => {
    if (min === null && max === null) return 'Thỏa thuận';
    if (min !== null && max !== null) return `${(min / 1000000).toFixed(0)}tr - ${(max / 1000000).toFixed(0)}tr`;
    if (min !== null) return `Từ ${(min / 1000000).toFixed(0)}tr`;
    if (max !== null) return `Đến ${(max / 1000000).toFixed(0)}tr`;
    return 'Thỏa thuận';
  };

  const getStatusLabel = (s: JobStatus) => {
    switch (s) {
      case 'ACTIVE':
        return 'Đang chạy';
      case 'PENDING':
        return 'Chờ duyệt';
      case 'CLOSED':
        return 'Đã đóng';
      case 'DRAFT':
        return 'Bản nháp';
      case 'EXPIRED':
        return 'Hết hạn';
      default:
        return s;
    }
  };

  return (
    <div>
      <h1 className="page-title">Quản lý tin tuyển dụng</h1>
      <p className="page-desc">Xem xét tin đăng, chỉnh sửa thời gian hiển thị và cấu hình đẩy tin nổi bật</p>

      {/* Filters Form */}
      <form method="GET" action="/admin/jobs" className="glass-panel" style={{ padding: '20px', marginBottom: '32px' }}>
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
              placeholder="Tìm kiếm theo tiêu đề công việc hoặc tên công ty..."
              className="form-input"
              style={{ paddingLeft: '44px' }}
              defaultValue={search}
            />
          </div>
          
          <div style={{ width: '180px' }}>
            <select name="status" className="form-input" defaultValue={status}>
              <option value="ALL">Tất cả trạng thái</option>
              <option value="ACTIVE">Đang hoạt động</option>
              <option value="PENDING">Chờ phê duyệt</option>
              <option value="CLOSED">Đã đóng</option>
              <option value="DRAFT">Bản nháp</option>
              <option value="EXPIRED">Đã hết hạn</option>
            </select>
          </div>
          
          <button type="submit" className="btn btn-primary" style={{ padding: '12px 28px' }}>
            Áp dụng lọc
          </button>
        </div>
      </form>

      {/* Jobs Table */}
      <div className="table-container">
        {jobs.length === 0 ? (
          <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <p>Không tìm thấy tin tuyển dụng nào phù hợp với bộ lọc.</p>
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Công việc & Công ty</th>
                <th>Danh mục & Lương</th>
                <th>Ngày đăng</th>
                <th>Trạng thái</th>
                <th>Thông tin Boost</th>
                <th style={{ textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => {
                const isFeatured = job.featuredUntil && new Date(job.featuredUntil) > new Date();
                
                return (
                  <tr key={job.id}>
                    <td>
                      <div>
                        <p style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span>{job.title}</span>
                          {isFeatured && (
                            <span title="Tin tuyển dụng nổi bật" style={{ display: 'inline-flex', color: '#fbbf24' }}>
                              <Star size={14} fill="#fbbf24" />
                            </span>
                          )}
                        </p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                          <Building size={12} color="var(--text-muted)" />
                          <span>{job.company.name}</span>
                        </p>
                      </div>
                    </td>
                    <td>
                      <p style={{ fontSize: '0.9rem' }}>{job.category.name}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        Mức lương: {formatSalary(job.salaryMin, job.salaryMax)}
                      </p>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        <Calendar size={14} color="var(--text-muted)" />
                        <span>{new Date(job.createdAt).toLocaleDateString()}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(job.status)}`}>
                        {getStatusLabel(job.status)}
                      </span>
                    </td>
                    <td>
                      <div>
                        <p style={{ fontSize: '0.85rem', fontWeight: 500 }}>Cấp độ {job.boostLevel}</p>
                        {isFeatured && (
                          <p style={{ fontSize: '0.7rem', color: 'var(--success)', marginTop: '2px' }}>
                            Nổi bật đến: {new Date(job.featuredUntil!).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', alignItems: 'center' }}>
                        <BoostButton
                          jobId={job.id}
                          currentBoost={job.boostLevel}
                          currentFeaturedUntil={job.featuredUntil ? job.featuredUntil.toISOString() : null}
                        />
                        {job.status === 'PENDING' && (
                          <ApproveButton jobId={job.id} />
                        )}
                        {job.status === 'ACTIVE' && (
                          <CloseButton jobId={job.id} />
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalJobs}
        baseUrl="/admin/jobs"
        searchParams={params}
      />
    </div>
  );
}
