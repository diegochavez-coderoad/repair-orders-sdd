import request from 'supertest';
import { beforeAll, describe, expect, test } from 'vitest';
import { createTestDbPath, applySchema } from '../helpers/testDb';

let app: any;

beforeAll(async () => {
  process.env.SQLITE_PATH = createTestDbPath('integration-lifecycle');
  applySchema(process.env.SQLITE_PATH);
  const mod = await import('../../src/app.js');
  app = mod.createApp();
});

describe('integration lifecycle', () => {
  test('buyer cannot cancel another buyer order', async () => {
    const created = await request(app)
      .post('/purchase-orders')
      .set('x-actor-id', 'buyer-1')
      .set('x-actor-role', 'buyer')
      .send({
        branchId: 'branch-1',
        buyerId: 'buyer-1',
        supplierId: 'supplier-1',
        lineItems: [{ productId: 'prod-9', quantity: 1, expectedUnitPrice: 10 }]
      });

    const canceled = await request(app)
      .post(`/purchase-orders/${created.body.id}/cancel`)
      .set('x-actor-id', 'buyer-2')
      .set('x-actor-role', 'buyer')
      .send({ actorId: 'buyer-2', reason: 'bad' });

    expect(canceled.status).toBe(403);
  });
});
