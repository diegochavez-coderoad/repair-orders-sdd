export type PurchaseOrderStatus = 'Draft' | 'Submitted' | 'Approved' | 'Fulfilled' | 'Cancelled';

export interface PurchaseOrderLineItem {
  id?: string;
  productId: string;
  quantity: number;
  expectedUnitPrice: number;
  lineSubtotal?: number;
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
