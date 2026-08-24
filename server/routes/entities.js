// Generic REST CRUD for our two "entities" (Certificate, Project), mirroring
// the shape the frontend already expects: list/filter/create/update/delete.
import express from 'express';
import crypto from 'node:crypto';
import { readDb, writeDb } from '../db.js';
import { requireAdmin } from '../middleware/adminAuth.js';

const router = express.Router({ mergeParams: true });
const ALLOWED_ENTITIES = ['Certificate', 'Project'];

function checkEntity(req, res, next) {
  if (!ALLOWED_ENTITIES.includes(req.params.entity)) {
    return res.status(404).json({ error: `Unknown entity "${req.params.entity}"` });
  }
  next();
}

router.use('/:entity', checkEntity);

// GET /api/entities/:entity?filter={"field":"value"}&sort=-created_date
router.get('/:entity', (req, res) => {
  const db = readDb();
  let items = db[req.params.entity] || [];

  if (req.query.filter) {
    let filter = {};
    try {
      filter = JSON.parse(req.query.filter);
    } catch {
      return res.status(400).json({ error: 'Invalid filter JSON' });
    }
    items = items.filter((item) =>
      Object.entries(filter).every(([key, value]) => item[key] === value)
    );
  }

  if (req.query.sort) {
    const sortField = req.query.sort;
    const desc = sortField.startsWith('-');
    const field = desc ? sortField.slice(1) : sortField;
    items = [...items].sort((a, b) => {
      const av = a[field];
      const bv = b[field];
      if (av === bv) return 0;
      const cmp = av > bv ? 1 : -1;
      return desc ? -cmp : cmp;
    });
  }

  res.json(items);
});

// POST /api/entities/:entity
router.post('/:entity', requireAdmin, async (req, res) => {
  const db = readDb();
  const entity = req.params.entity;
  const now = new Date().toISOString();

  const record = {
    id: crypto.randomUUID(),
    created_date: now,
    ...req.body,
  };

  db[entity] = db[entity] || [];
  db[entity].push(record);
  await writeDb(db);
  res.status(201).json(record);
});

// PUT /api/entities/:entity/:id
router.put('/:entity/:id', requireAdmin, async (req, res) => {
  const db = readDb();
  const entity = req.params.entity;
  const list = db[entity] || [];
  const idx = list.findIndex((r) => r.id === req.params.id);

  if (idx === -1) {
    return res.status(404).json({ error: 'Record not found' });
  }

  list[idx] = { ...list[idx], ...req.body, id: list[idx].id };
  db[entity] = list;
  await writeDb(db);
  res.json(list[idx]);
});

// DELETE /api/entities/:entity/:id
router.delete('/:entity/:id', requireAdmin, async (req, res) => {
  const db = readDb();
  const entity = req.params.entity;
  const list = db[entity] || [];
  const before = list.length;
  db[entity] = list.filter((r) => r.id !== req.params.id);

  if (db[entity].length === before) {
    return res.status(404).json({ error: 'Record not found' });
  }

  await writeDb(db);
  res.status(204).end();
});

export default router;
