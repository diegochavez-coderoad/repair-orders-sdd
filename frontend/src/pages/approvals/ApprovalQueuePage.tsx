import React from 'react';
import { usePurchaseOrderContext } from '../../context/PurchaseOrderContext';
import { decidePurchaseOrder } from '../../services/approvalsApi';

export function ApprovalQueuePage() {
  const { activeOrder, refreshOrder } = usePurchaseOrderContext();

  async function decide(outcome: 'Approved' | 'Rejected') {
    if (!activeOrder) {
      return;
    }
    await decidePurchaseOrder(activeOrder.id, outcome, outcome === 'Approved' ? 'Approved by workflow' : 'Rejected by workflow');
    await refreshOrder(activeOrder.id);
  }

  return (
    <section>
      <h2>Approval Queue</h2>
      {!activeOrder || activeOrder.status !== 'Submitted' ? (
        <p>No submitted order awaiting approval.</p>
      ) : (
        <>
          <p>Submitted order: {activeOrder.id}</p>
          <button onClick={() => decide('Approved')}>Approve</button>
          <button onClick={() => decide('Rejected')}>Reject</button>
        </>
      )}
    </section>
  );
}
