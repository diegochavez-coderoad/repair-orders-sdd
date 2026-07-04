import React, { useState } from 'react';
import { usePurchaseOrderContext } from '../../context/PurchaseOrderContext';
import { LineItemsEditor } from '../../components/purchase-orders/LineItemsEditor';
import { StatusBadge } from '../../components/purchase-orders/StatusBadge';

export function CreatePurchaseOrderPage() {
  const { activeOrder, createDraft, submitActive, loading } = usePurchaseOrderContext();
  const [lineItems, setLineItems] = useState([{ productId: '', quantity: 1, expectedUnitPrice: 0 }]);

  return (
    <section>
      <h2>Create Purchase Order</h2>
      <LineItemsEditor lineItems={lineItems} onChange={setLineItems} />
      <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem' }}>
        <button
          type="button"
          disabled={loading}
          onClick={() =>
            createDraft({
              branchId: 'branch-1',
              buyerId: 'buyer-1',
              supplierId: 'supplier-1',
              lineItems
            })
          }
        >
          Save draft
        </button>
        <button type="button" disabled={!activeOrder || loading} onClick={() => submitActive()}>
          Submit
        </button>
      </div>
      {activeOrder && (
        <div>
          <p>
            PO {activeOrder.id} <StatusBadge status={activeOrder.status} />
          </p>
        </div>
      )}
    </section>
  );
}
