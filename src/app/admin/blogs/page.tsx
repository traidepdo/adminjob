import React from 'react';
import { PublishToggle, DeletePostButton, CategoryForm, NewPostModal } from '@/components/blogs/BlogControls';
import { Pagination } from '@/components/Pagination';
import { getBlogCategories, getBlogPostsList } from '@/services/blog.service';
import { BlogsPageProps } from '@/types/admin';
import { Search, FileText, Calendar, BookOpen, User, Folder } from 'lucide-react';

export const revalidate = 0; // Live data always

export default async function BlogsPage({ searchParams }: BlogsPageProps) {
  const params = await searchParams;
  const search = params.search || '';
  const categoryFilter = params.category || 'ALL';
  const currentPage = Number(params.page) || 1;
  const limit = 10;

  const categories = await getBlogCategories();
  
  const { posts, totalPosts } = await getBlogPostsList({
    search,
    categoryId: categoryFilter,
    page: currentPage,
    limit,
  });

  const totalPages = Math.ceil(totalPosts / limit);

  return (
    <div>
      <h1 className="page-title">Quản lý bài viết (Blog)</h1>
      <p className="page-desc">Viết bài mới, quản lý danh mục và cấu hình xuất bản</p>

      {/* Top action block */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '24px', flexWrap: 'wrap', marginBottom: '32px' }}>
        <div className="glass-panel" style={{ padding: '12px 20px' }}>
          <CategoryForm />
        </div>
        
        <NewPostModal categories={categories.map((c) => ({ id: c.id, name: c.name }))} />
      </div>

      {/* Search and Filters form */}
      <form method="GET" action="/admin/blogs" className="glass-panel" style={{ padding: '20px', marginBottom: '32px' }}>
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
              placeholder="Tìm kiếm bài viết theo tiêu đề hoặc mô tả..."
              className="form-input"
              style={{ paddingLeft: '44px' }}
              defaultValue={search}
            />
          </div>
          
          <div style={{ width: '180px' }}>
            <select name="category" className="form-input" defaultValue={categoryFilter}>
              <option value="ALL">Tất cả danh mục</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          
          <button type="submit" className="btn btn-primary" style={{ padding: '12px 28px' }}>
            Áp dụng lọc
          </button>
        </div>
      </form>

      {/* Posts Table */}
      <div className="table-container">
        {posts.length === 0 ? (
          <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <p>Không tìm thấy bài viết nào phù hợp với bộ lọc.</p>
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Chi tiết bài viết</th>
                <th>Tác giả</th>
                <th>Danh mục</th>
                <th>Ngày viết</th>
                <th>Lượt xem</th>
                <th style={{ textAlign: 'center' }}>Xuất bản</th>
                <th style={{ textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '6px',
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.01) 100%)',
                        border: '1px solid var(--border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--primary)',
                        flexShrink: 0
                      }}>
                        <FileText size={18} />
                      </div>
                      <div>
                        <p style={{ fontWeight: 600 }}>{post.title}</p>
                        {post.excerpt && (
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                            {post.excerpt}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
                      <User size={14} color="var(--text-muted)" />
                      <span>{post.author.name}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
                      <Folder size={14} color="var(--text-muted)" />
                      <span>{post.category?.name || 'Chưa phân loại'}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      <Calendar size={14} color="var(--text-muted)" />
                      <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                    </div>
                  </td>
                  <td>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{post.views}</span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                      <PublishToggle postId={post.id} isPublished={post.isPublished} />
                    </div>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <DeletePostButton postId={post.id} />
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
        totalItems={totalPosts}
        baseUrl="/admin/blogs"
        searchParams={params}
      />
    </div>
  );
}
