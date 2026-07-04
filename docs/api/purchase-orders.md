# Purchase Orders API

The purchase-order API is defined by the OpenAPI contract at:
- specs/001-purchase-order-management/contracts/purchase-orders.openapi.yaml

## Endpoints
- POST /purchase-orders
- GET /purchase-orders/{purchaseOrderId}
- POST /purchase-orders/{purchaseOrderId}/submit
- POST /purchase-orders/{purchaseOrderId}/approval-decision
- POST /purchase-orders/{purchaseOrderId}/fulfill
- POST /purchase-orders/{purchaseOrderId}/cancel

## Actor Headers
All protected endpoints require:
- x-actor-id
- x-actor-role (buyer or approver)

## Notes
- Orders are immutable after leaving Draft.
- High-value orders (> 10000) require a single approval decision.
- Supplier notifications use email channel in v1.
