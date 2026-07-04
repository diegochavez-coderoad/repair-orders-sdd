export type PurchaseOrderStatus = 'Draft' | 'Submitted' | 'Approved' | 'Fulfilled' | 'Cancelled';

export interface PurchaseOrderLineItemInput {
  productId: string;
  quantity: number;
  expectedUnitPrice: number;
}

export interface PurchaseOrderLineItem extends PurchaseOrderLineItemInput {
  id: string;
  lineSubtotal: number;
}

export interface PurchaseOrder {
  id: string;
  branchId: string;
  buyerId: string;
  supplierId: string;
  status: PurchaseOrderStatus;
  currency: string;
  totalExpectedAmount: number;
  lineItems: PurchaseOrderLineItem[];
  createdAt: string;
  updatedAt: string;
}

export interface ApprovalDecisionInput {
  approverId: string;
  outcome: 'Approved' | 'Rejected';
  reason: string;
}

export interface CancelInput {
  actorId: string;
  reason: string;
}
