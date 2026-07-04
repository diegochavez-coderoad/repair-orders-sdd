import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { resetDb } from '../../src/db/sqlite/client.js';

export function createTestDbPath(name: string) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'apolo-'));
  return path.join(dir, `${name}.db`);
}

export function applySchema(dbPath: string) {
  fs.readFileSync(path.resolve(process.cwd(), 'src/db/migrations/001_purchase_orders.sql'), 'utf8');
  resetDb(dbPath);
}
