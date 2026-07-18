import React from 'react';
import { Pagination } from '@/components/Pagination';
import {
  getRevenueStats,
  getBoostPaymentsList,
  getQuotaPurchasesList,
} from '@/services/payment.service';
import { PaymentsPageProps } from '@/types/admin';
import {
  CreditCard,
  TrendingUp,
  Package,
  Calendar,
  CheckCircle2,
  Clock,
  XCircle,
  Building,
  User
} from 'lucide-react';
import { PaymentStatus } from '@prisma/client';

export const revalidate = 0; // Live data always

export default async function PaymentsPage({ searchParams }: PaymentsPageProps) {
  const params = await searchParams;
  const statusFilter = params.status || 'ALL';
  const currentPage = Number(params.page) || 1;
  const currentQuotaPage = Number(params.quotaPage) || 1;
  const limit = 10;

  const { totalBoostRevenue, totalQuotaRevenue, grandTotalRevenue } = await getRevenueStats();

  const { payments, totalPayments } = await getBoostPaymentsList({
    status: statusFilter,
    page: currentPage,
    limit,
  });

  const { purchases, totalQuotaPurchases } = await getQuotaPurchasesList({
    status: statusFilter,
    page: currentQuotaPage,
    limit,
  });

  const totalPages = Math.ceil(totalPayments / limit);
  const totalQuotaPages = Math.ceil(totalQuotaPurchases / limit);

  // Format currency
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  const getStatusBadge = (status: PaymentStatus) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <span className="badge badge-success" style={{ gap: '4px' }}>
            <CheckCircle2 size={10} />
            <span>Thành công</span>
          </span>
        );
      case 'PENDING':
        return (
          <span className="badge badge-warning" style={{ gap: '4px' }}>
            <Clock size={10} />
            <span>Chờ xử lý</span>
          </span>
        );
      case 'FAILED':
        return (
          <span className="badge badge-danger" style={{ gap: '4px' }}>
            <XCircle size={10} />
            <span>Thất bại</span>
          </span>
        );
      default:
        return (
          <span className="badge badge-primary">
            <span>{status}</span>
          </span>
        );
    }
  };

  return (
    <div>
      <h1 className="page-title">Giao dịch & Tài chính</h1>
      <p className="page-desc">Theo dõi thanh toán của nhà tuyển dụng, kích hoạt gói dịch vụ và thống kê doanh thu</p>

      {/* Revenue Statistics Cards */}
      <div className="metrics-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
        <div className="glass-panel metric-card">
          <div className="metric-info">
            <span className="metric-label">Tổng doanh thu</span>
            <span className="metric-value" style={{ color: '#10b981' }}>{formatCurrency(grandTotalRevenue)}</span>
          </div>
          <div className="metric-icon" style={{ color: 'var(--success)', backgroundColor: 'var(--success-glow)' }}>
            <TrendingUp size={22} />
          </div>
        </div>

        <div className="glass-panel metric-card">
          <div className="metric-info">
            <span className="metric-label">Doanh thu gói đẩy tin</span>
            <span className="metric-value">{formatCurrency(totalBoostRevenue)}</span>
          </div>
          <div className="metric-icon" style={{ color: 'var(--primary)', backgroundColor: 'var(--primary-glow)' }}>
            <CreditCard size={22} />
          </div>
        </div>

        <div className="glass-panel metric-card">
          <div className="metric-info">
            <span className="metric-label">Doanh thu gói Quota</span>
            <span className="metric-value">{formatCurrency(totalQuotaRevenue)}</span>
          </div>
          <div className="metric-icon" style={{ color: 'var(--accent)', backgroundColor: 'var(--accent-glow)' }}>
            <Package size={22} />
          </div>
        </div>
      </div>

      {/* Status Filter buttons */}
      <div className="glass-panel" style={{ padding: '16px 24px', marginBottom: '32px', display: 'flex', gap: '12px', alignItems: 'center' }}>
        <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Lọc theo trạng thái:</span>
        <a href="/admin/payments" className={`btn ${statusFilter === 'ALL' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '6px 16px', fontSize: '0.8rem' }}>
          Tất cả giao dịch
        </a>
        <a href="/admin/payments?status=COMPLETED" className={`btn ${statusFilter === 'COMPLETED' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '6px 16px', fontSize: '0.8rem' }}>
          Thành công
        </a>
        <a href="/admin/payments?status=PENDING" className={`btn ${statusFilter === 'PENDING' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '6px 16px', fontSize: '0.8rem' }}>
          Chờ xử lý
        </a>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '32px' }}>
        {/* Table 1: Job Boosts */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '20px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CreditCard size={18} color="var(--primary)" />
            <span>Lịch sử mua gói đẩy tin tuyển dụng (Boost)</span>
          </h3>

          <div className="table-container" style={{ margin: 0 }}>
            {payments.length === 0 ? (
              <p style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Không tìm thấy giao dịch đẩy tin nào.</p>
            ) : (
              <>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Nhà tuyển dụng</th>
                      <th>Tin tuyển dụng</th>
                      <th>Gói dịch vụ</th>
                      <th>Số tiền</th>
                      <th>Cổng thanh toán</th>
                      <th>Ngày tạo</th>
                      <th>Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <div>
                            <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{p.user.name}</p>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{p.user.email}</p>
                          </div>
                        </td>
                        <td>
                          <span style={{ fontSize: '0.9rem', fontWeight: 500 }} title={p.job.title}>
                            {p.job.title.length > 28 ? `${p.job.title.substring(0, 26)}...` : p.job.title}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontSize: '0.9rem' }}>{p.package.name}</span>
                        </td>
                        <td>
                          <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#10b981' }}>{formatCurrency(p.amount)}</span>
                        </td>
                        <td>
                          <p style={{ fontSize: '0.85rem' }}>{p.gateway.toUpperCase()}</p>
                          {p.gatewayRef && <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Mã Ref: {p.gatewayRef}</p>}
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            <Calendar size={12} color="var(--text-muted)" />
                            <span>{new Date(p.createdAt).toLocaleDateString()}</span>
                          </div>
                        </td>
                        <td>
                          {getStatusBadge(p.status)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={totalPayments}
                  baseUrl="/admin/payments"
                  searchParams={params}
                  paramName="page"
                />
              </>
            )}
          </div>
        </div>

        {/* Table 2: Quota Purchases */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '20px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Package size={18} color="var(--accent)" />
            <span>Lịch sử mua gói Quota tài khoản</span>
          </h3>

          <div className="table-container" style={{ margin: 0 }}>
            {purchases.length === 0 ? (
              <p style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Không tìm thấy giao dịch mua gói Quota nào.</p>
            ) : (
              <>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Email người mua</th>
                      <th>Gói Quota đăng ký</th>
                      <th>Số tiền</th>
                      <th>Thời hạn</th>
                      <th>Cổng thanh toán</th>
                      <th>Ngày tạo</th>
                      <th>Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody>
                    {purchases.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <div>
                            <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{p.user.name}</p>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{p.user.email}</p>
                          </div>
                        </td>
                        <td>
                          <span className="badge badge-primary">{p.targetPlan.replace('EMPLOYER_', '').replace('CANDIDATE_', '')}</span>
                        </td>
                        <td>
                          <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#10b981' }}>{formatCurrency(p.amount)}</span>
                        </td>
                        <td>
                          <span style={{ fontSize: '0.9rem' }}>{p.durationMonths} tháng</span>
                        </td>
                        <td>
                          <p style={{ fontSize: '0.85rem' }}>{p.gateway.toUpperCase()}</p>
                          {p.gatewayRef && <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Mã Ref: {p.gatewayRef}</p>}
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            <Calendar size={12} color="var(--text-muted)" />
                            <span>{new Date(p.createdAt).toLocaleDateString()}</span>
                          </div>
                        </td>
                        <td>
                          {getStatusBadge(p.status)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <Pagination
                  currentPage={currentQuotaPage}
                  totalPages={totalQuotaPages}
                  totalItems={totalQuotaPurchases}
                  baseUrl="/admin/payments"
                  searchParams={params}
                  paramName="quotaPage"
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
