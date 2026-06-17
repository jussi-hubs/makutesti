import { getStore } from '@netlify/blobs';
import { cors } from './_utils.mjs';

export default async (req) => {
  const url = new URL(req.url);
  const deviceId = url.searchParams.get('deviceId');
  if (!deviceId) return cors({ error: 'missing deviceId' }, 400);

  let profile = { streak: 0, lastWeek: null, played: [] };
  try {
    const store = getStore('profiles');
    const raw = await store.get(deviceId);
    if (raw) profile = JSON.parse(raw);
  } catch (_) {}

  return cors(profile);
};

export const config = { path: '/api/profile' };
