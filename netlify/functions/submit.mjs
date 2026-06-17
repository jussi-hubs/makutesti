import { getStore } from '@netlify/blobs';
import { LISTS } from './_data.mjs';
import { TIERS, buildSeedAggregate, mergeAggregate, getWeekId, prevWeekId, cors } from './_utils.mjs';

export default async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type' } });
  }
  if (req.method !== 'POST') return cors({ error: 'method not allowed' }, 405);

  let body;
  try { body = await req.json(); } catch (_) { return cors({ error: 'bad request' }, 400); }

  const { listId, deviceId, placements } = body;
  if (!listId || !deviceId || !placements) return cors({ error: 'missing fields' }, 400);

  const list = LISTS.find(l => l.id === listId);
  if (!list) return cors({ error: 'list not found' }, 404);

  const weekId = getWeekId();
  const dedupKey = `${listId}:${weekId}`;

  // Load profile (dedup + streak)
  const profileStore = getStore('profiles');
  let profile = { streak: 0, lastWeek: null, played: [] };
  try {
    const raw = await profileStore.get(deviceId);
    if (raw) profile = JSON.parse(raw);
  } catch (_) {}

  const alreadySubmitted = (profile.played || []).includes(dedupKey);

  // Load and merge aggregate (seeded + stored)
  const aggStore = getStore('aggregates');
  const seeded = buildSeedAggregate(list);
  let storedAgg = null;
  try {
    const raw = await aggStore.get(listId);
    if (raw) storedAgg = JSON.parse(raw);
  } catch (_) {}

  if (!alreadySubmitted) {
    // Update aggregate
    if (!storedAgg) storedAgg = { per_item: {}, total_n: 0 };
    for (const [, name] of list.items) {
      const tier = placements[name];
      if (!TIERS.includes(tier)) continue;
      if (!storedAgg.per_item[name]) storedAgg.per_item[name] = {};
      storedAgg.per_item[name][tier] = (storedAgg.per_item[name][tier] || 0) + 1;
    }
    storedAgg.total_n = (storedAgg.total_n || 0) + 1;

    try { await aggStore.set(listId, JSON.stringify(storedAgg)); } catch (_) {}

    // Update streak
    const prev = prevWeekId(weekId);
    if (profile.lastWeek === weekId) {
      // same week, different list — streak unchanged
    } else if (profile.lastWeek === prev) {
      profile.streak = (profile.streak || 0) + 1;
    } else {
      profile.streak = 1;
    }
    profile.lastWeek = weekId;
    profile.played = [...(profile.played || []), dedupKey];

    try { await profileStore.set(deviceId, JSON.stringify(profile)); } catch (_) {}
  }

  const aggregate = mergeAggregate(seeded, storedAgg);
  return cors({ aggregate, alreadySubmitted, streak: profile.streak || 0 });
};

export const config = { path: '/api/submit' };
