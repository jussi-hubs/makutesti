import { LISTS } from './_data.mjs';
import { getWeekId, cors } from './_utils.mjs';

export default async () => {
  const weekId = getWeekId();
  const [, w] = weekId.split('-W').map(Number);
  const activeIdx = (w - 1) % LISTS.length;
  const lists = LISTS.map((l, i) => ({
    id: l.id,
    emoji: l.emoji,
    title: l.title,
    sub: l.sub,
    isActive: i === activeIdx,
    itemCount: l.items.length,
  }));
  return cors({ lists, weekId });
};

export const config = { path: '/api/lists' };
