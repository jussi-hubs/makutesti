import { LISTS } from './_data.mjs';
import { getWeekId, cors } from './_utils.mjs';

export default async (req) => {
  const url = new URL(req.url);
  const listId = url.searchParams.get('listId');
  const list = LISTS.find(l => l.id === listId);
  if (!list) return cors({ error: 'not found' }, 404);
  const weekId = getWeekId();
  const [, w] = weekId.split('-W').map(Number);
  const activeIdx = (w - 1) % LISTS.length;
  const isActive = LISTS[activeIdx].id === listId;
  return cors({ ...list, weekId, isActive });
};

export const config = { path: '/api/list' };
