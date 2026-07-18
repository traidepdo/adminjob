'use client';

import React, { useState, useTransition } from 'react';
import { createBlogCategory, toggleBlogPublish, deleteBlogPost, createBlogPost } from '@/app/admin/blogs/actions';
import { Plus, Trash2, BookOpen, ToggleLeft, FolderPlus } from 'lucide-react';

export function PublishToggle({ postId, isPublished }: { postId: string; isPublished: boolean }) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    startTransition(async () => {
      const res = await toggleBlogPublish(postId, isPublished);
      if (!res.success && res.error) {
        alert(res.error);
      }
    });
  };

  return (
    <label className="toggle-switch">
      <input
        type="checkbox"
        checked={isPublished}
        onChange={handleToggle}
        disabled={isPending}
      />
      <span className="slider"></span>
    </label>
  );
}

export function DeletePostButton({ postId }: { postId: string }) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (!confirm('Bạn có chắc chắn muốn xóa bài viết này? Hành động này sẽ không thể hoàn tác.')) {
      return;
    }
    startTransition(async () => {
      const res = await deleteBlogPost(postId);
      if (!res.success && res.error) {
        alert(res.error);
      }
    });
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isPending}
      className="btn btn-secondary"
      style={{ padding: '6px 10px', borderColor: 'rgba(239,68,68,0.2)', color: '#ef4444' }}
      title="Xóa bài viết"
    >
      <Trash2 size={14} />
    </button>
  );
}

export function CategoryForm() {
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    startTransition(async () => {
      const res = await createBlogCategory(name);
      if (res.success) {
        setName('');
      } else if (res.error) {
        alert(res.error);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
      <input
        type="text"
        className="form-input"
        placeholder="Tên danh mục mới..."
        style={{ padding: '8px 12px', fontSize: '0.85rem', width: '200px' }}
        value={name}
        onChange={(e) => setName(e.target.value)}
        disabled={isPending}
        required
      />
      <button type="submit" disabled={isPending} className="btn btn-secondary" style={{ padding: '8px 12px', display: 'inline-flex', gap: '4px' }}>
        <FolderPlus size={14} />
        <span>Thêm</span>
      </button>
    </form>
  );
}

export function NewPostModal({ categories }: { categories: { id: string; name: string }[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [thumbnail, setThumbnail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      alert('Tiêu đề và nội dung bài viết là bắt buộc');
      return;
    }

    startTransition(async () => {
      const res = await createBlogPost({
        title,
        excerpt,
        content,
        categoryId,
        thumbnail,
      });

      if (res.success) {
        setTitle('');
        setExcerpt('');
        setContent('');
        setCategoryId('');
        setThumbnail('');
        setIsOpen(false);
      } else if (res.error) {
        alert(res.error);
      }
    });
  };

  return (
    <>
      <button onClick={() => setIsOpen(true)} className="btn btn-primary" style={{ padding: '10px 20px', display: 'inline-flex', gap: '6px' }}>
        <Plus size={16} />
        <span>Viết bài</span>
      </button>

      {isOpen && (
        <div className="modal-overlay">
          <div className="glass-panel modal-content" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '20px', fontWeight: 700 }}>Viết Bài Blog Mới</h2>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Tiêu đề bài viết *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ví dụ: 10 mẹo phỏng vấn lập trình"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={isPending}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Danh mục</label>
                <select
                  className="form-input"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  disabled={isPending}
                >
                  <option value="">Không có danh mục</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Đường dẫn ảnh đại diện (Thumbnail URL)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="https://example.com/image.jpg"
                  value={thumbnail}
                  onChange={(e) => setThumbnail(e.target.value)}
                  disabled={isPending}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Mô tả ngắn / Trích đoạn</label>
                <textarea
                  className="form-input"
                  rows={2}
                  placeholder="Tóm tắt ngắn gọn bài viết..."
                  style={{ resize: 'vertical' }}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  disabled={isPending}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Nội dung bài viết *</label>
                <textarea
                  className="form-input"
                  rows={6}
                  placeholder="Nhập nội dung đầy đủ của bài viết ở đây..."
                  style={{ resize: 'vertical', fontFamily: 'inherit' }}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  disabled={isPending}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                <button type="button" onClick={() => setIsOpen(false)} className="btn btn-secondary" disabled={isPending}>
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary" disabled={isPending}>
                  {isPending ? 'Đang lưu...' : 'Lưu nháp'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
