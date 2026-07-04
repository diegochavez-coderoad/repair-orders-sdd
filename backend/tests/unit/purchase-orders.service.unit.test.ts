import { describe, expect, test } from 'vitest';
import { createPurchaseOrderSchema } from '../../src/services/purchase-orders/PurchaseOrderService.js';

describe('purchase-order schema', () => {
  test('rejects empty line items', () => {
    const parsed = createPurchaseOrderSchema.safeParse({
      branchId: 'b1',
      buyerId: 'u1',
      supplierId: 's1',
      lineItems: []
    });

    expect(parsed.success).toBe(false);
  });
});
