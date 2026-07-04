import type { PurchaseOrder } from '../types/purchase-order';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001';

export async function decidePurchaseOrder(
  id: string,
  outcome: 'Approved' | 'Rejected',
  reason: string
): Promise<PurchaseOrder> {
  const response = await fetch(`${API_BASE}/purchase-orders/${id}/approval-decision`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-actor-id': 'approver-1',
      'x-actor-role': 'approver'
    },
    body: JSON.stringify({ approverId: 'approver-1', outcome, reason })
  });

  if (!response.ok) {
    throw new Error('Unable to record approval decision');
  }

  return response.json();
}
