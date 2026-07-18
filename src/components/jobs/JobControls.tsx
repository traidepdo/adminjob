'use client';

import React, { useTransition, useState } from 'react';
import { approveJob, closeJob, updateJobBoost } from '@/app/admin/jobs/actions';
import { ArrowUpRight, Check, X, ShieldAlert } from 'lucide-react';

export function ApproveButton({ jobId }: { jobId: string }) {
  const [isPending, startTransition] = useTransition();

  const handleApprove = () => {
    if (!confirm('Bạn có chắc chắn muốn phê duyệt tin đăng tuyển dụng này? Nó sẽ hiển thị công khai ngay lập tức.')) {
      return;
    }
    startTransition(async () => {
      const res = await approveJob(jobId);
      if (!res.success && res.error) {
        alert(res.error);
      }
    });
  };

  return (
    <button
      onClick={handleApprove}
      disabled={isPending}
      className="btn btn-success"
      style={{ padding: '6px 12px', fontSize: '0.8rem', display: 'inline-flex', gap: '4px' }}
    >
      <Check size={14} />
      <span>Duyệt</span>
    </button>
  );
}

export function CloseButton({ jobId }: { jobId: string }) {
  const [isPending, startTransition] = useTransition();
  const [showReasonInput, setShowReasonInput] = useState(false);
  const [reason, setReason] = useState('');

  const handleClose = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      alert('Vui lòng nhập lý do đóng tin tuyển dụng');
      return;
    }
    startTransition(async () => {
      const res = await closeJob(jobId, reason);
      if (res.success) {
        setShowReasonInput(false);
        setReason('');
      } else if (res.error) {
        alert(res.error);
      }
    });
  };

  if (showReasonInput) {
    return (
      <form onSubmit={handleClose} style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '8px' }}>
        <input
          type="text"
          className="form-input"
          placeholder="Lý do đóng tin tuyển dụng..."
          style={{ padding: '6px 10px', fontSize: '0.8rem', width: '180px' }}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          disabled={isPending}
          required
        />
        <button type="submit" disabled={isPending} className="btn btn-danger" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
          Xác nhận
        </button>
        <button type="button" onClick={() => setShowReasonInput(false)} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
          Hủy
        </button>
      </form>
    );
  }

  return (
    <button
      onClick={() => setShowReasonInput(true)}
      className="btn btn-secondary"
      style={{ padding: '6px 12px', fontSize: '0.8rem', borderColor: 'rgba(239, 68, 68, 0.2)', color: '#ef4444', display: 'inline-flex', gap: '4px' }}
    >
      <X size={14} />
      <span>Đóng tin</span>
    </button>
  );
}

export function BoostButton({ jobId, currentBoost, currentFeaturedUntil }: { jobId: string; currentBoost: number; currentFeaturedUntil: string | null }) {
  const [isPending, startTransition] = useTransition();
  const [showForm, setShowForm] = useState(false);
  const [boostLevel, setBoostLevel] = useState(currentBoost);
  const [featuredDays, setFeaturedDays] = useState(0);

  const handleBoost = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await updateJobBoost(jobId, Number(boostLevel), Number(featuredDays));
      if (res.success) {
        setShowForm(false);
      } else if (res.error) {
        alert(res.error);
      }
    });
  };

  if (showForm) {
    return (
      <form onSubmit={handleBoost} className="glass-panel" style={{
        position: 'absolute',
        right: '24px',
        padding: '16px',
        width: '240px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        zIndex: 10,
        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
        textAlign: 'left'
      }}>
        <h4 style={{ fontSize: '0.85rem', fontWeight: 600 }}>Cấu hình nổi bật (Boost)</h4>
        
        <div>
          <label className="form-label" style={{ fontSize: '0.75rem' }}>Cấp độ đẩy tin</label>
          <select className="form-input" style={{ padding: '6px 8px', fontSize: '0.8rem' }} value={boostLevel} onChange={(e) => setBoostLevel(Number(e.target.value))}>
            <option value={0}>Cấp 0 (Thường)</option>
            <option value={1}>Cấp 1 (Đồng)</option>
            <option value={2}>Cấp 2 (Bạc)</option>
            <option value={3}>Cấp 3 (Vàng)</option>
          </select>
        </div>

        <div>
          <label className="form-label" style={{ fontSize: '0.75rem' }}>Thời lượng nổi bật (Ngày)</label>
          <input
            type="number"
            min={0}
            max={60}
            className="form-input"
            style={{ padding: '6px 8px', fontSize: '0.8rem' }}
            value={featuredDays}
            onChange={(e) => setFeaturedDays(Number(e.target.value))}
          />
        </div>

        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '4px' }}>
          <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: '0.75rem' }}>
            Hủy
          </button>
          <button type="submit" disabled={isPending} className="btn btn-primary" style={{ padding: '6px 10px', fontSize: '0.75rem' }}>
            Lưu
          </button>
        </div>
      </form>
    );
  }

  const isCurrentlyFeatured = currentFeaturedUntil && new Date(currentFeaturedUntil) > new Date();

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button
        onClick={() => setShowForm(true)}
        className="btn btn-secondary"
        style={{
          padding: '6px 12px',
          fontSize: '0.8rem',
          display: 'inline-flex',
          gap: '4px',
          borderColor: isCurrentlyFeatured ? 'var(--success)' : 'var(--border)',
          color: isCurrentlyFeatured ? '#34d399' : 'var(--text-secondary)'
        }}
      >
        <ArrowUpRight size={14} />
        <span>Boost {currentBoost > 0 ? `Cấp ${currentBoost}` : ''}</span>
      </button>
    </div>
  );
}
