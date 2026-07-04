import request from 'supertest';
import { beforeAll, describe, expect, test } from 'vitest';
import { createTestDbPath, applySchema } from '../helpers/testDb';

let app: any;

beforeAll(async () => {
  process.env.SQLITE_PATH = createTestDbPath('contract-create-submit');
  applySchema(process.env.SQLITE_PATH);
  const mod = await import('../../src/app.js');
  app = mod.createApp();
});

describe('contract create+submit', () => {
  test('POST /purchase-orders returns 201', async () => {
    const response = await request(app)
      .post('/purchase-orders')
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer')
      .send({
        branchId: 'branch-1',
        buyerId: 'buyer-1',
        supplierId: 'supplier-1',
        lineItems: [{ productId: 'prod-1', quantity: 2, expectedUnitPrice: 100 }]
      });

    expect(response.status).toBe(201);
    expect(response.body.status).toBe('Draft');
  });

  test('POST /purchase-orders/:id/submit returns 200', async () => {
    const created = await request(app)
      .post('/purchase-orders')
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer')
      .send({
        branchId: 'branch-1',
        buyerId: 'buyer-1',
        supplierId: 'supplier-1',
        lineItems: [{ productId: 'prod-2', quantity: 1, expectedUnitPrice: 50 }]
      });

    const response = await request(app)
      .post(`/purchase-orders/${created.body.id}/submit`)
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer')
      .send();

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('Approved');
  });
});
