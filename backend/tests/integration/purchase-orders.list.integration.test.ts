import request from 'supertest';
import { beforeAll, describe, expect, test } from 'vitest';
import { applySchema, createTestDbPath } from '../helpers/testDb';

let app: any;

beforeAll(async () => {
  process.env.SQLITE_PATH = createTestDbPath('integration-list');
  applySchema(process.env.SQLITE_PATH);
  const mod = await import('../../src/app.js');
  app = mod.createApp();
});

describe('integration list', () => {
  test('list endpoint returns newest orders first and supports search', async () => {
    const first = await request(app)
      .post('/purchase-orders')
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer')
      .send({
        branchId: 'branch-1',
        buyerId: 'buyer-1',
        supplierId: 'supplier-old',
        lineItems: [{ productId: 'prod-1', quantity: 1, expectedUnitPrice: 25 }]
      });

    const second = await request(app)
      .post('/purchase-orders')
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer')
      .send({
        branchId: 'branch-1',
        buyerId: 'buyer-1',
        supplierId: 'supplier-new',
        lineItems: [{ productId: 'prod-2', quantity: 1, expectedUnitPrice: 90 }]
      });

    const listed = await request(app)
      .get('/purchase-orders')
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer');

    expect(listed.body[0].id).toBe(second.body.id);
    expect(listed.body[1].id).toBe(first.body.id);

    const filtered = await request(app)
      .get('/purchase-orders')
      .query({ search: 'supplier-old' })
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer');

    expect(filtered.body).toHaveLength(1);
    expect(filtered.body[0].supplierId).toBe('supplier-old');
  });
});