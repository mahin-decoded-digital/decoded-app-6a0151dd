import { Router } from 'express';
import { db } from '../lib/db.js';

type WithMongoId = { _id: string; [key: string]: unknown };
function project<T extends WithMongoId>(doc: T): Omit<T, '_id'> & { id: string } {
  const { _id, ...rest } = doc;
  return { id: _id, ...rest } as Omit<T, '_id'> & { id: string };
}

interface Labresult {
  patientId: string;
  testName: string;
  orderedBy: string;
  resultDate: string;
  status?: 'pending' | 'available' | 'reviewed';
  resultSummary?: string;
  isNormal?: boolean;
  documentUrl?: string | null;
}

const router = Router();

// list
router.get('/', async (req, res) => {
  const items = await db.collection('labresults').find();
  res.json(items.map(project));
});

// create
router.post('/', async (req, res) => {
  const body = req.body as Partial<Labresult>;
  if (!body || !body.patientId) {
    res.status(400).json({ error: 'patientId is required' });
    return;
  }
  const now = new Date().toISOString();
  const doc: Record<string, unknown> = {
    ...body,
    status: body.status ?? 'pending',
    createdAt: now,
    updatedAt: now,
  };
  delete (doc as { id?: unknown }).id;
  const id = await db.collection('labresults').insertOne(doc);
  const created = await db.collection('labresults').findById(id);
  if (!created) {
    res.status(500).json({ error: 'failed to create' });
    return;
  }
  res.status(201).json(project(created));
});

// update
router.put('/:id', async (req, res) => {
  const body = req.body as Partial<Labresult>;
  const updatedAt = new Date().toISOString();
  const found = await db.collection('labresults').findById(req.params.id);
  if (!found) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  await db.collection('labresults').updateOne(req.params.id, { ...body, updatedAt });
  const updated = await db.collection('labresults').findById(req.params.id);
  if (!updated) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.json(project(updated));
});

export default router;