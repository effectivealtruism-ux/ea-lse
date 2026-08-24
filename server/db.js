// Tiny file-based JSON "database". Perfectly adequate for a society site's
// data volume (a few hundred certificates/projects at most) and needs zero
// native build tooling, which makes it trivial to run on any server.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data', 'db.json');

const EMPTY_DB = { Certificate: [], Project: [] };

function ensureDb() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(EMPTY_DB, null, 2));
  }
}

export function readDb() {
  ensureDb();
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  try {
    const parsed = JSON.parse(raw);
    return { ...EMPTY_DB, ...parsed };
  } catch {
    return { ...EMPTY_DB };
  }
}

// Very small write queue so concurrent requests can't interleave writes
// and corrupt the file.
let writeChain = Promise.resolve();
export function writeDb(data) {
  writeChain = writeChain.then(() =>
    fs.promises.writeFile(DB_PATH, JSON.stringify(data, null, 2))
  );
  return writeChain;
}
