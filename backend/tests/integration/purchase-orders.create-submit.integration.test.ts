import request from 'supertest';
import { beforeAll, describe, expect, test } from 'vitest';
import { createTestDbPath, applySchema } from '../helpers/testDb';

let app: any;

beforeAll(async () => {
  process.env.SQLITE_PATH = createTestDbPath('integration-create-submit');
  applySchema(process.env.SQLITE_PATH);
  const mod = await import('../../src/app.js');
  app = mod.createApp();
});

describe('integration create/submit', () => {
  test('high value order transitions to Submitted', async () => {
    const created = await request(app)
      .post('/purchase-orders')
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer')
      .send({
        branchId: 'branch-1',
        buyerId: 'buyer-1',
        supplierId: 'supplier-1',
        lineItems: [{ productId: 'prod-7', quantity: 200, expectedUnitPrice: 100 }]
      });

    const submitted = await request(app)
      .post(`/purchase-orders/${created.body.id}/submit`)
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer')
      .send();

    expect(submitted.body.status).toBe('Submitted');
  });
});
