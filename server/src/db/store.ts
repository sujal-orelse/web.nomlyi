import fs from 'node:fs';
import path from 'node:path';
import { buildSeedData } from '../seed/seedData';
import type { DatabaseSchema } from '../types/models';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

let memoryCache: DatabaseSchema | null = null;
let writeQueue: Promise<unknown> = Promise.resolve();

function ensureInitialized(): DatabaseSchema {
  if (memoryCache) return memoryCache;

  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    const seeded = buildSeedData();
    const tmp = `${DB_FILE}.tmp.${process.pid}`;
    fs.writeFileSync(tmp, JSON.stringify(seeded, null, 2), 'utf8');
    fs.renameSync(tmp, DB_FILE);
    memoryCache = seeded;
    return memoryCache;
  }

  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    memoryCache = JSON.parse(raw) as DatabaseSchema;
  } catch {
    const seeded = buildSeedData();
    memoryCache = seeded;
  }
  return memoryCache;
}

export function readDb(): DatabaseSchema {
  const db = ensureInitialized();
  return structuredClone(db);
}

export async function mutateDb<T>(fn: (db: DatabaseSchema) => T | Promise<T>): Promise<T> {
  const run = async (): Promise<T> => {
    const db = structuredClone(ensureInitialized());
    const result = await fn(db);
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = `${DB_FILE}.tmp.${process.pid}.${Date.now()}`;
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tmp, DB_FILE);
    memoryCache = db;
    return result;
  };

  const next = writeQueue.then(run, run);
  writeQueue = next.catch(() => undefined);
  return next;
}
