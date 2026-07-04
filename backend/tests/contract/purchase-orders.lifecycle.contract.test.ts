import request from 'supertest';
import { beforeAll, describe, expect, test } from 'vitest';
import { createTestDbPath, applySchema } from '../helpers/testDb';

let app: any;

beforeAll(async () => {
  process.env.SQLITE_PATH = createTestDbPath('contract-lifecycle');
  applySchema(process.env.SQLITE_PATH);
  const mod = await import('../../src/app.js');
  app = mod.createApp();
});

describe('contract lifecycle', () => {
  test('fulfill approved order returns 200', async () => {
    const created = await request(app)
      .post('/purchase-orders')
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer')
      .send({
        branchId: 'branch-1',
        buyerId: 'buyer-1',
        supplierId: 'supplier-1',
        lineItems: [{ productId: 'prod-5', quantity: 1, expectedUnitPrice: 10 }]
      });

    await request(app)
      .post(`/purchase-orders/${created.body.id}/submit`)
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer')
      .send();

    const response = await request(app)
      .post(`/purchase-orders/${created.body.id}/fulfill`)
      .set('x-actor-id', 'ops-1')
      .set('x-actor-role', 'approver')
      .send();

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('Fulfilled');
  });

  test('cancel returns 200 for buyer draft', async () => {
    const created = await request(app)
      .post('/purchase-orders')
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer')
      .send({
        branchId: 'branch-1',
        buyerId: 'buyer-1',
        supplierId: 'supplier-1',
        lineItems: [{ productId: 'prod-6', quantity: 1, expectedUnitPrice: 10 }]
      });

    const response = await request(app)
      .post(`/purchase-orders/${created.body.id}/cancel`)
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer')
      .send({ actorId: 'buyer-1', reason: 'cancel' });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('Cancelled');
  });
});
