import { LISTS } from './_data.mjs';
import { getWeekId, cors } from './_utils.mjs';

export default async () => {
  const weekId = getWeekId();
  const [, w] = weekId.split('-W').map(Number);
  const list = LISTS[(w - 1) % LISTS.length];
  return cors({ ...list, weekId });
};

export const config = { path: '/api/active-list' };
