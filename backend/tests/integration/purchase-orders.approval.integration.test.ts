import request from 'supertest';
import { beforeAll, describe, expect, test } from 'vitest';
import { createTestDbPath, applySchema } from '../helpers/testDb';

let app: any;

beforeAll(async () => {
  process.env.SQLITE_PATH = createTestDbPath('integration-approval');
  applySchema(process.env.SQLITE_PATH);
  const mod = await import('../../src/app.js');
  app = mod.createApp();
});

describe('integration approval', () => {
  test('second decision attempt is blocked', async () => {
    const created = await request(app)
      .post('/purchase-orders')
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer')
      .send({
        branchId: 'branch-1',
        buyerId: 'buyer-1',
        supplierId: 'supplier-1',
        lineItems: [{ productId: 'prod-8', quantity: 120, expectedUnitPrice: 100 }]
      });

    await request(app)
      .post(`/purchase-orders/${created.body.id}/submit`)
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer')
      .send();

    await request(app)
      .post(`/purchase-orders/${created.body.id}/approval-decision`)
      .set('x-actor-id', 'approver-1')
      .set('x-actor-role', 'approver')
      .send({ approverId: 'approver-1', outcome: 'Approved', reason: 'ok' });

    const second = await request(app)
      .post(`/purchase-orders/${created.body.id}/approval-decision`)
      .set('x-actor-id', 'approver-1')
      .set('x-actor-role', 'approver')
      .send({ approverId: 'approver-1', outcome: 'Approved', reason: 'again' });

    expect(second.status).toBe(409);
  });
});
