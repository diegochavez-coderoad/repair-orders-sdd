import request from 'supertest';
import { beforeAll, describe, expect, test } from 'vitest';
import { createTestDbPath, applySchema } from '../helpers/testDb';

let app: any;

beforeAll(async () => {
  process.env.SQLITE_PATH = createTestDbPath('contract-approval');
  applySchema(process.env.SQLITE_PATH);
  const mod = await import('../../src/app.js');
  app = mod.createApp();
});

describe('contract approval', () => {
  test('POST /purchase-orders/:id/approval-decision returns 200', async () => {
    const created = await request(app)
      .post('/purchase-orders')
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer')
      .send({
        branchId: 'branch-1',
        buyerId: 'buyer-1',
        supplierId: 'supplier-1',
        lineItems: [{ productId: 'prod-4', quantity: 100, expectedUnitPrice: 200 }]
      });

    await request(app)
      .post(`/purchase-orders/${created.body.id}/submit`)
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer')
      .send();

    const response = await request(app)
      .post(`/purchase-orders/${created.body.id}/approval-decision`)
      .set('x-actor-id', 'approver-1')
      .set('x-actor-role', 'approver')
      .send({ approverId: 'approver-1', outcome: 'Approved', reason: 'ok' });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('Approved');
  });
});
