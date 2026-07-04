import React from 'react';
import type { PurchaseOrderStatus } from '../../types/purchase-order';

export function StatusBadge({ status }: { status: PurchaseOrderStatus }) {
  const palette: Record<PurchaseOrderStatus, { background: string; color: string; border: string }> = {
    Draft: { background: 'rgba(59, 130, 246, 0.12)', color: '#bfdbfe', border: 'rgba(59, 130, 246, 0.35)' },
    Submitted: { background: 'rgba(245, 158, 11, 0.12)', color: '#fde68a', border: 'rgba(245, 158, 11, 0.35)' },
    Approved: { background: 'rgba(34, 197, 94, 0.12)', color: '#bbf7d0', border: 'rgba(34, 197, 94, 0.35)' },
    Fulfilled: { background: 'rgba(20, 184, 166, 0.12)', color: '#99f6e4', border: 'rgba(20, 184, 166, 0.35)' },
    Cancelled: { background: 'rgba(239, 68, 68, 0.12)', color: '#fecaca', border: 'rgba(239, 68, 68, 0.35)' }
  };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '0.25rem 0.7rem',
        borderRadius: '999px',
        border: `1px solid ${palette[status].border}`,
        background: palette[status].background,
        color: palette[status].color,
        fontSize: '0.78rem',
        fontWeight: 600
      }}
    >
      {status}
    </span>
  );
}
