'use client';

import React, { useTransition } from 'react';
import { toggleCompanyApproval, toggleCompanyActive } from '@/app/admin/companies/actions';

export function ApprovalToggle({ companyId, isApproved }: { companyId: string; isApproved: boolean }) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    startTransition(async () => {
      const res = await toggleCompanyApproval(companyId, isApproved);
      if (!res.success && res.error) {
        alert(res.error);
      }
    });
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isPending}
      className={`btn ${isApproved ? 'btn-secondary' : 'btn-success'}`}
      style={{ padding: '8px 16px', fontSize: '0.8rem', minWidth: '100px' }}
    >
      {isApproved ? 'Thu hồi' : 'Phê duyệt'}
    </button>
  );
}

export function ActiveToggle({ companyId, isActive }: { companyId: string; isActive: boolean }) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    startTransition(async () => {
      const res = await toggleCompanyActive(companyId, isActive);
      if (!res.success && res.error) {
        alert(res.error);
      }
    });
  };

  return (
    <label className="toggle-switch">
      <input
        type="checkbox"
        checked={isActive}
        onChange={handleToggle}
        disabled={isPending}
      />
      <span className="slider"></span>
    </label>
  );
}
