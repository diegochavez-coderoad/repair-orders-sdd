import request from 'supertest';
import { beforeAll, describe, expect, test } from 'vitest';
import { applySchema, createTestDbPath } from '../helpers/testDb';

let app: any;

beforeAll(async () => {
  process.env.SQLITE_PATH = createTestDbPath('contract-list');
  applySchema(process.env.SQLITE_PATH);
  const mod = await import('../../src/app.js');
  app = mod.createApp();
});

describe('contract list', () => {
  test('GET /purchase-orders returns searchable order rows', async () => {
    await request(app)
      .post('/purchase-orders')
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer')
      .send({
        branchId: 'branch-1',
        buyerId: 'buyer-1',
        supplierId: 'supplier-alpha',
        lineItems: [{ productId: 'prod-1', quantity: 1, expectedUnitPrice: 25 }]
      });

    await request(app)
      .post('/purchase-orders')
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer')
      .send({
        branchId: 'branch-2',
        buyerId: 'buyer-2',
        supplierId: 'supplier-beta',
        lineItems: [{ productId: 'prod-2', quantity: 2, expectedUnitPrice: 60 }]
      });

    const response = await request(app)
      .get('/purchase-orders')
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer');

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(2);

    const filtered = await request(app)
      .get('/purchase-orders')
      .query({ search: 'supplier-beta' })
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer');

    expect(filtered.status).toBe(200);
    expect(filtered.body).toHaveLength(1);
    expect(filtered.body[0].supplierId).toBe('supplier-beta');
  });
});