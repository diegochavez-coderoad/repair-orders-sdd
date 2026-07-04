import fs from 'node:fs';
import path from 'node:path';
import { getDb } from './sqlite/client.js';

const migrationPath = path.resolve(process.cwd(), 'src/db/migrations/001_purchase_orders.sql');

if (!fs.existsSync(migrationPath)) {
  throw new Error(`Missing migration file: ${migrationPath}`);
}

const sql = fs.readFileSync(migrationPath, 'utf8');
getDb().exec(sql);
console.log('migration complete');
