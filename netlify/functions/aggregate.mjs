import { getStore } from '@netlify/blobs';
import { LISTS } from './_data.mjs';
import { buildSeedAggregate, mergeAggregate, cors } from './_utils.mjs';

export default async (req) => {
  const url = new URL(req.url);
  const listId = url.searchParams.get('listId');
  const list = LISTS.find(l => l.id === listId);
  if (!list) return cors({ error: 'not found' }, 404);

  const seeded = buildSeedAggregate(list);

  let stored = null;
  try {
    const store = getStore('aggregates');
    const raw = await store.get(listId);
    if (raw) stored = JSON.parse(raw);
  } catch (_) {}

  const merged = mergeAggregate(seeded, stored);
  // Include item metadata (emoji + name order) for frontend rendering
  const items = list.items.map(([emoji, name]) => ({ emoji, name }));
  return cors({ ...merged, items });
};

export const config = { path: '/api/aggregate' };
