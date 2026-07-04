import React from 'react';
import type { PurchaseOrder } from '../../types/purchase-order';
import { LineItemsEditor } from './LineItemsEditor';

export function PurchaseOrderEditor({ order }: { order: PurchaseOrder }) {
  const isLocked = order.status !== 'Draft';
  return (
    <section>
      <h3>Order Editor</h3>
      <LineItemsEditor lineItems={order.lineItems} onChange={() => {}} disabled={isLocked} />
      {isLocked && <p>Order content is locked after submission. Cancel and recreate to modify.</p>}
    </section>
  );
}
