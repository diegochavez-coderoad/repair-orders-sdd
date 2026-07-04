import request from 'supertest';
import { beforeAll, describe, expect, test } from 'vitest';
import { createTestDbPath, applySchema } from '../helpers/testDb';

let app: any;

beforeAll(async () => {
  process.env.SQLITE_PATH = createTestDbPath('contract-get');
  applySchema(process.env.SQLITE_PATH);
  const mod = await import('../../src/app.js');
  app = mod.createApp();
});

describe('contract get', () => {
  test('GET /purchase-orders/:id returns 200', async () => {
    const created = await request(app)
      .post('/purchase-orders')
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer')
      .send({
        branchId: 'branch-1',
        buyerId: 'buyer-1',
        supplierId: 'supplier-1',
        lineItems: [{ productId: 'prod-3', quantity: 2, expectedUnitPrice: 75 }]
      });

    const response = await request(app)
      .get(`/purchase-orders/${created.body.id}`)
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer');

    expect(response.status).toBe(200);
    expect(response.body.id).toBe(created.body.id);
  });
});
