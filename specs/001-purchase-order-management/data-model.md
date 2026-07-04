# Data Model: Purchase Order Management System

## Entity: PurchaseOrder
- Purpose: Represents a branch buyer request to procure products from a supplier.
- Fields:
  - id: string (UUID)
  - branchId: string
  - buyerId: string
  - supplierId: string
  - status: enum(Draft, Submitted, Approved, Fulfilled, Cancelled)
  - currency: string (ISO 4217, default system currency)
  - totalExpectedAmount: number (decimal, >= 0)
  - submittedAt: datetime nullable
  - approvedAt: datetime nullable
  - fulfilledAt: datetime nullable
  - cancelledAt: datetime nullable
  - cancellationReason: string nullable
  - createdAt: datetime
  - updatedAt: datetime
- Validation rules:
  - Must contain at least one line item before submission.
  - totalExpectedAmount must equal sum of line subtotals.
  - Line-item changes are allowed only in Draft.
  - Cancellation authorization follows role/state rules from clarified requirements.

## Entity: PurchaseOrderLineItem
- Purpose: Captures product-level request details inside a purchase order.
- Fields:
  - id: string (UUID)
  - purchaseOrderId: string (FK -> PurchaseOrder.id)
  - productId: string
  - quantity: number (> 0)
  - expectedUnitPrice: number (>= 0)
  - lineSubtotal: number (quantity * expectedUnitPrice)
  - createdAt: datetime
  - updatedAt: datetime
- Validation rules:
  - quantity must be positive.
  - expectedUnitPrice cannot be negative.
  - Duplicate productId per purchaseOrderId is disallowed in v1.

## Entity: ApprovalDecision
- Purpose: Records the single approval decision required for high-value orders.
- Fields:
  - id: string (UUID)
  - purchaseOrderId: string (FK -> PurchaseOrder.id, unique)
  - approverId: string
  - outcome: enum(Approved, Rejected)
  - reason: string
  - decidedAt: datetime
- Validation rules:
  - Required only when PurchaseOrder.totalExpectedAmount > 10000.
  - Exactly one decision per high-value purchase order.
  - outcome=Rejected transitions PurchaseOrder to Cancelled.

## Entity: PurchaseOrderStatusHistory
- Purpose: Immutable audit trail of lifecycle transitions.
- Fields:
  - id: string (UUID)
  - purchaseOrderId: string (FK -> PurchaseOrder.id)
  - fromStatus: enum(Draft, Submitted, Approved, Fulfilled, Cancelled) nullable
  - toStatus: enum(Draft, Submitted, Approved, Fulfilled, Cancelled)
  - actorId: string
  - reason: string nullable
  - changedAt: datetime
- Validation rules:
  - Every status transition must append one history record.
  - Terminal status (Fulfilled or Cancelled) prevents further transitions.

## Entity: SupplierNotification
- Purpose: Tracks supplier email notifications for submitted POs.
- Fields:
  - id: string (UUID)
  - purchaseOrderId: string (FK -> PurchaseOrder.id)
  - supplierId: string
  - channel: enum(Email)
  - deliveryState: enum(Pending, Sent, Failed)
  - attemptCount: integer (>= 0)
  - lastAttemptAt: datetime nullable
  - failureReason: string nullable
  - createdAt: datetime
  - updatedAt: datetime
- Validation rules:
  - Created on PO submission.
  - Failed deliveries must remain retryable until sent or manually resolved.

## Relationships
- PurchaseOrder 1..* PurchaseOrderLineItem
- PurchaseOrder 0..1 ApprovalDecision
- PurchaseOrder 1..* PurchaseOrderStatusHistory
- PurchaseOrder 1..* SupplierNotification (v1 expected: one primary submission notification with retries)

## State Transitions
- Draft -> Submitted (if totalExpectedAmount > 10000)
- Draft -> Approved (if totalExpectedAmount <= 10000)
- Submitted -> Approved (approver approves)
- Submitted -> Cancelled (approver rejects, or buyer cancels own submitted PO)
- Approved -> Fulfilled (authorized user marks fulfilled)
- Approved -> Cancelled (approver cancels)
- Draft -> Cancelled (buyer cancels own draft)
- Fulfilled -> [no transitions]
- Cancelled -> [no transitions]
