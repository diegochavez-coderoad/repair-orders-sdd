import type { PurchaseOrder, PurchaseOrderLineItem } from '../types/purchase-order';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001';

const headers = {
  'Content-Type': 'application/json',
  'x-actor-id': 'buyer-1',
  'x-actor-role': 'buyer'
};

export async function createPurchaseOrder(input: {
  branchId: string;
  buyerId: string;
  supplierId: string;
  lineItems: PurchaseOrderLineItem[];
}): Promise<PurchaseOrder> {
  const response = await fetch(`${API_BASE}/purchase-orders`, {
    method: 'POST',
    headers,
    body: JSON.stringify(input)
  });
  if (!response.ok) {
    throw new Error('Unable to create purchase order');
  }
  return response.json();
}

export async function listPurchaseOrders(search = ''): Promise<PurchaseOrder[]> {
  const url = new URL(`${API_BASE}/purchase-orders`);
  if (search.trim()) {
    url.searchParams.set('search', search.trim());
  }

  const response = await fetch(url, { headers });
  if (!response.ok) {
    throw new Error('Unable to load purchase orders');
  }
  return response.json();
}

export async function submitPurchaseOrder(id: string): Promise<PurchaseOrder> {
  const response = await fetch(`${API_BASE}/purchase-orders/${id}/submit`, {
    method: 'POST',
    headers
  });
  if (!response.ok) {
    throw new Error('Unable to submit purchase order');
  }
  return response.json();
}

export async function getPurchaseOrder(id: string): Promise<PurchaseOrder> {
  const response = await fetch(`${API_BASE}/purchase-orders/${id}`, { headers });
  if (!response.ok) {
    throw new Error('Unable to fetch purchase order');
  }
  return response.json();
}

export async function fulfillPurchaseOrder(id: string): Promise<PurchaseOrder> {
  const response = await fetch(`${API_BASE}/purchase-orders/${id}/fulfill`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-actor-id': 'approver-1',
      'x-actor-role': 'approver'
    }
  });
  if (!response.ok) {
    throw new Error('Unable to fulfill purchase order');
  }
  return response.json();
}

export async function cancelPurchaseOrder(id: string, reason: string): Promise<PurchaseOrder> {
  const response = await fetch(`${API_BASE}/purchase-orders/${id}/cancel`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ actorId: 'buyer-1', reason })
  });
  if (!response.ok) {
    throw new Error('Unable to cancel purchase order');
  }
  return response.json();
}
