import React, { useEffect, useState } from 'react';
import { LineItemsEditor } from './LineItemsEditor';
import type { PurchaseOrderLineItem } from '../../types/purchase-order';

const defaultLineItem = { productId: '', quantity: 1, expectedUnitPrice: 0 };

export function PurchaseOrderCreateModal({
  open,
  onClose,
  onSave,
  loading
}: {
  open: boolean;
  onClose: () => void;
  onSave: (input: {
    branchId: string;
    buyerId: string;
    supplierId: string;
    lineItems: PurchaseOrderLineItem[];
  }) => Promise<void>;
  loading?: boolean;
}) {
  const [branchId, setBranchId] = useState('branch-1');
  const [buyerId, setBuyerId] = useState('buyer-1');
  const [supplierId, setSupplierId] = useState('supplier-1');
  const [lineItems, setLineItems] = useState<PurchaseOrderLineItem[]>([defaultLineItem]);

  useEffect(() => {
    if (open) {
      setBranchId('branch-1');
      setBuyerId('buyer-1');
      setSupplierId('supplier-1');
      setLineItems([defaultLineItem]);
    }
  }, [open]);

  if (!open) {
    return null;
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(2, 6, 23, 0.7)',
        display: 'grid',
        placeItems: 'center',
        padding: '1rem',
        zIndex: 50
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Create Purchase Order"
        style={{
          width: 'min(760px, 100%)',
          background: '#0f172a',
          border: '1px solid #334155',
          borderRadius: '1rem',
          padding: '1.25rem',
          color: '#e2e8f0',
          boxShadow: '0 30px 80px rgba(15, 23, 42, 0.45)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center' }}>
          <div>
            <h3 style={{ margin: 0 }}>Create Purchase Order</h3>
            <p style={{ margin: '0.25rem 0 0', color: '#94a3b8' }}>
              Add the branch, supplier, and line items for a new draft order.
            </p>
          </div>
          <button type="button" onClick={onClose} disabled={loading}>
            Close
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.75rem', marginTop: '1rem' }}>
          <label>
            <span style={{ display: 'block', marginBottom: '0.35rem' }}>Branch</span>
            <input value={branchId} onChange={(e) => setBranchId(e.target.value)} />
          </label>
          <label>
            <span style={{ display: 'block', marginBottom: '0.35rem' }}>Buyer</span>
            <input value={buyerId} onChange={(e) => setBuyerId(e.target.value)} />
          </label>
          <label>
            <span style={{ display: 'block', marginBottom: '0.35rem' }}>Supplier</span>
            <input value={supplierId} onChange={(e) => setSupplierId(e.target.value)} />
          </label>
        </div>

        <div style={{ marginTop: '1rem' }}>
          <LineItemsEditor lineItems={lineItems} onChange={setLineItems} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
          <button type="button" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => onSave({ branchId, buyerId, supplierId, lineItems })}
          >
            Save draft
          </button>
        </div>
      </div>
    </div>
  );
}