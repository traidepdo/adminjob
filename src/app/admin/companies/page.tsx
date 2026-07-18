import React from 'react';
import { ApprovalToggle, ActiveToggle } from '@/components/companies/CompanyToggles';
import { Pagination } from '@/components/Pagination';
import { getCompaniesList } from '@/services/company.service';
import { CompaniesPageProps } from '@/types/admin';
import { Search, Building, Globe, Mail, CheckCircle, Clock } from 'lucide-react';

export const revalidate = 0; // Live data always

export default async function CompaniesPage({ searchParams }: CompaniesPageProps) {
  const params = await searchParams;
  const search = params.search || '';
  const approved = params.approved || 'ALL';
  const currentPage = Number(params.page) || 1;
  const limit = 10;

  const { companies, totalCompanies } = await getCompaniesList({
    search,
    approved,
    page: currentPage,
    limit,
  });

  const totalPages = Math.ceil(totalCompanies / limit);

  return (
    <div>
      <h1 className="page-title">Phê duyệt doanh nghiệp</h1>
      <p className="page-desc">Xem xét, phê duyệt và quản lý hồ sơ của các nhà tuyển dụng</p>

      {/* Filter Options */}
      <form method="GET" action="/admin/companies" className="glass-panel" style={{ padding: '20px', marginBottom: '32px' }}>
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
              placeholder="Tìm kiếm theo tên công ty, tên chủ sở hữu hoặc email..."
              className="form-input"
              style={{ paddingLeft: '44px' }}
              defaultValue={search}
            />
          </div>
          
          <div style={{ width: '180px' }}>
            <select name="approved" className="form-input" defaultValue={approved}>
              <option value="ALL">Tất cả trạng thái duyệt</option>
              <option value="APPROVED">Đã phê duyệt</option>
              <option value="PENDING">Chờ phê duyệt</option>
            </select>
          </div>
          
          <button type="submit" className="btn btn-primary" style={{ padding: '12px 28px' }}>
            Áp dụng lọc
          </button>
        </div>
      </form>

      {/* Companies List */}
      <div className="table-container">
        {companies.length === 0 ? (
          <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <p>Không tìm thấy doanh nghiệp nào phù hợp với điều kiện lọc.</p>
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Hồ sơ doanh nghiệp</th>
                <th>Người sở hữu</th>
                <th>Ngành nghề & Quy mô</th>
                <th>Trạng thái</th>
                <th style={{ textAlign: 'center' }}>Hoạt động</th>
                <th style={{ textAlign: 'right' }}>Thao tác duyệt</th>
              </tr>
            </thead>
            <tbody>
              {companies.map((company) => (
                <tr key={company.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.01) 100%)',
                        border: '1px solid var(--border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold',
                        color: 'var(--accent)',
                        overflow: 'hidden'
                      }}>
                        {company.logo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={company.logo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <Building size={18} />
                        )}
                      </div>
                      <div>
                        <p style={{ fontWeight: 600 }}>{company.name}</p>
                        {company.website && (
                          <a href={company.website} target="_blank" rel="noopener noreferrer" style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '0.75rem',
                            color: 'var(--primary)',
                            textDecoration: 'none',
                            marginTop: '2px'
                          }}>
                            <Globe size={10} />
                            <span>Trang web</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <p style={{ fontSize: '0.9rem', fontWeight: 500 }}>{company.owner.name}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                      <Mail size={12} color="var(--text-muted)" />
                      <span>{company.owner.email}</span>
                    </p>
                  </td>
                  <td>
                    <p style={{ fontSize: '0.9rem' }}>{company.industry || 'N/A'}</p>
                    {company.size && (
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        Quy mô: {company.size.replace('SIZE_', '').replace('_', '-')} nhân viên
                      </p>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {company.isApproved ? (
                        <span className="badge badge-success" style={{ gap: '4px' }}>
                          <CheckCircle size={10} />
                          <span>Đã duyệt</span>
                        </span>
                      ) : (
                        <span className="badge badge-warning" style={{ gap: '4px' }}>
                          <Clock size={10} />
                          <span>Chờ duyệt</span>
                        </span>
                      )}
                    </div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                      <ActiveToggle companyId={company.id} isActive={company.isActive} />
                    </div>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <ApprovalToggle companyId={company.id} isApproved={company.isApproved} />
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
        totalItems={totalCompanies}
        baseUrl="/admin/companies"
        searchParams={params}
      />
    </div>
  );
}
