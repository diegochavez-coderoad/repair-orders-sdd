import React from 'react';
import { usePurchaseOrderContext } from '../../context/PurchaseOrderContext';
import { PurchaseOrderEditor } from '../../components/purchase-orders/PurchaseOrderEditor';
import { StatusBadge } from '../../components/purchase-orders/StatusBadge';

export function PurchaseOrderDetailPage() {
  const { activeOrder, fulfillActive, cancelActive } = usePurchaseOrderContext();

  return (
    <section>
      <h2>Purchase Order Detail</h2>
      {!activeOrder ? (
        <p>No purchase order selected.</p>
      ) : (
        <>
      <p>
        Status: <StatusBadge status={activeOrder.status} />
      </p>
      <p>Total expected: {activeOrder.totalExpectedAmount.toFixed(2)} {activeOrder.currency}</p>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button type="button" disabled={activeOrder.status !== 'Approved'} onClick={() => fulfillActive()}>
          Mark fulfilled
        </button>
        <button
          type="button"
          disabled={activeOrder.status === 'Fulfilled' || activeOrder.status === 'Cancelled'}
          onClick={() => cancelActive('Cancelled from detail page')}
        >
          Cancel order
        </button>
      </div>
      <PurchaseOrderEditor order={activeOrder} />
        </>
      )}
    </section>
  );
}
