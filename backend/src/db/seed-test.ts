import { getDb } from './sqlite/client.js';

const db = getDb();

db.exec('SELECT 1');
console.log('test seed complete (no-op baseline)');
