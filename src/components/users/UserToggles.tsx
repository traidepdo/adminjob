'use client';

import React, { useTransition } from 'react';
import { toggleUserActive, toggleUserLock } from '@/app/admin/users/actions';

interface UserTogglesProps {
  userId: string;
  isActive: boolean;
  isLocked: boolean;
}

export function ActiveToggle({ userId, isActive }: { userId: string; isActive: boolean }) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    startTransition(async () => {
      const res = await toggleUserActive(userId, isActive);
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

export function LockToggle({ userId, isLocked }: { userId: string; isLocked: boolean }) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    startTransition(async () => {
      const res = await toggleUserLock(userId, isLocked);
      if (!res.success && res.error) {
        alert(res.error);
      }
    });
  };

  return (
    <label className="toggle-switch">
      <input
        type="checkbox"
        checked={isLocked}
        onChange={handleToggle}
        disabled={isPending}
      />
      <span className="slider" style={{
        borderColor: isLocked ? 'var(--danger)' : 'var(--border)'
      }}></span>
    </label>
  );
}
