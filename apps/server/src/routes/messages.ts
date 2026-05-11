import { Router } from 'express';
import { db } from '../lib/db.js';

type WithMongoId = { _id: string; [key: string]: unknown };
function project<T extends WithMongoId>(doc: T): Omit<T, '_id'> & { id: string } {
  const { _id, ...rest } = doc;
  return { id: _id, ...rest } as Omit<T, '_id'> & { id: string };
}

const router = Router();

router.get('/', async (req, res) => {
  const items = await db.collection('messages').find();
  res.json(items.map(project));
});

router.post('/', async (req, res) => {
  const body = req.body as {
    threadId?: string;
    senderId?: string;
    senderName?: string;
    recipientId?: string;
    subject?: string;
    body?: string;
    isEncrypted?: boolean;
  };
  if (!body || !body.threadId) {
    res.status(400).json({ error: 'threadId is required' });
    return;
  }
  const now = new Date().toISOString();
  const doc: Record<string, unknown> = {
    ...body,
    createdAt: now,
    updatedAt: now,
  };
  delete (doc as { id?: unknown }).id;
  const id = await db.collection('messages').insertOne(doc);
  const created = await db.collection('messages').findById(id);
  if (!created) {
    res.status(500).json({ error: 'failed to create' });
    return;
  }
  res.status(201).json(project(created));
});

router.put('/:id', async (req, res) => {
  const body = req.body as {
    threadId?: string;
    senderId?: string;
    senderName?: string;
    recipientId?: string;
    subject?: string;
    body?: string;
    isEncrypted?: boolean;
  };
  const now = new Date().toISOString();
  const updated_check = await db.collection('messages').updateOne(req.params.id, { ...body, updatedAt: now });
  if (!updated_check) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  const updated = await db.collection('messages').findById(req.params.id);
  if (!updated) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.json(project(updated));
});

export default router;