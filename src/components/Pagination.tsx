import Link from 'next/link';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  baseUrl: string;
  searchParams: Record<string, string | string[] | undefined>;
  paramName?: string;
}

export function Pagination({ currentPage, totalPages, totalItems, baseUrl, searchParams, paramName = 'page' }: PaginationProps) {
  if (totalPages <= 1) return null;

  const createPageUrl = (pageNumber: number) => {
    const params = new URLSearchParams();
    
    // Add existing searchParams to keep filters
    Object.entries(searchParams).forEach(([key, value]) => {
      if (value !== undefined && key !== paramName) {
        params.set(key, String(value));
      }
    });
    
    params.set(paramName, String(pageNumber));
    return `${baseUrl}?${params.toString()}`;
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '16px 24px',
      marginTop: '24px',
      borderTop: '1px solid var(--border)',
      color: 'var(--text-secondary)',
      fontSize: '0.875rem'
    }}>
      <div>
        Hiển thị <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{(currentPage - 1) * 10 + 1}</span> -{' '}
        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
          {Math.min(currentPage * 10, totalItems)}
        </span>{' '}
        trong <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{totalItems}</span> bản ghi
      </div>

      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        {currentPage > 1 ? (
          <Link href={createPageUrl(currentPage - 1)} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
            Trước
          </Link>
        ) : (
          <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem', opacity: 0.5, cursor: 'not-allowed' }} disabled>
            Trước
          </button>
        )}

        <span style={{ fontSize: '0.85rem' }}>
          Trang <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{currentPage}</span> / {totalPages}
        </span>

        {currentPage < totalPages ? (
          <Link href={createPageUrl(currentPage + 1)} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
            Sau
          </Link>
        ) : (
          <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem', opacity: 0.5, cursor: 'not-allowed' }} disabled>
            Sau
          </button>
        )}
      </div>
    </div>
  );
}
