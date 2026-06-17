// Device ID — generated once, stored in localStorage
export function getDeviceId() {
  let id = localStorage.getItem('mt_device');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('mt_device', id);
  }
  return id;
}

export async function fetchActiveList() {
  const r = await fetch('/api/active-list');
  return r.json();
}

export async function fetchLists() {
  const r = await fetch('/api/lists');
  return r.json();
}

export async function fetchAggregate(listId) {
  const r = await fetch(`/api/aggregate?listId=${listId}`);
  return r.json();
}

export async function submitRanking(listId, placements) {
  const r = await fetch('/api/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ listId, deviceId: getDeviceId(), placements }),
  });
  return r.json();
}

export async function fetchProfile() {
  const r = await fetch(`/api/profile?deviceId=${getDeviceId()}`);
  return r.json();
}

// Shared helpers
export const TIERS = ['S','A','B','C','D','F'];
export const SCORE = {S:6,A:5,B:4,C:3,D:2,F:1};

export const BANDS = [
  {max:8,  e:'🇫🇮', label:'Kansansielu',      col:'#46b6ff',
   blurb:'Sinä et seuraa kansaa — sinä OLET kansa. Makusi on tilastollinen keskiarvo, ja se on harvinaisempi supervoima kuin uskotkaan.'},
  {max:22, e:'🌊', label:'Valtavirran valio',  col:'#3fb6cf',
   blurb:'Uit virran mukana, mutta omalla tyylilläsi. Turvallista — muttei hetkeäkään tylsää.'},
  {max:38, e:'🎧', label:'Oma tahti',          col:'#5fd36b',
   blurb:'Pääosin kansan linjoilla, mutta sinulla on muutama ehdoton oma suosikki, joista ei tingitä.'},
  {max:55, e:'🧭', label:'Vapaa-ajattelija',   col:'#cdb43a',
   blurb:'Puoliksi kansaa, puoliksi täysin omaa. Mielipiteesi osuvat enemmistöön yhtä usein kuin menevät sitä vastaan.'},
  {max:72, e:'🌶️', label:'Kapinakitalaki',     col:'#ff8a3d',
   blurb:'Useampi valintasi uhmaa enemmistöä kuin myötäilee sitä. Tällaiset listat saavat kommenttikentän kuumenemaan.'},
  {max:88, e:'🐺', label:'Yksinäinen susi',    col:'#ff5d54',
   blurb:'Lähes kukaan ei allekirjoita listaasi. Joko olet aikaasi edellä tai sitten yksinkertaisesti eri puuta kuin muut — kumpi tahansa kelpaa.'},
  {max:101,e:'👽', label:'Täysi anomalia',      col:'#ff3b6b',
   blurb:'Sinä vastaan koko Suomi, lähes joka kohdassa. Tilastollinen poikkeama — tai sitten muut eivät ole vielä tajunneet.'},
];

export function bandFor(heat) {
  return BANDS.find(b => heat < b.max) || BANDS[BANDS.length - 1];
}

export function cScore(counts) {
  let a = 0, n = 0;
  for (const t of TIERS) { a += SCORE[t] * (counts[t] || 0); n += counts[t] || 0; }
  return n ? a / n : 3.5;
}

export function cTier(counts) {
  let best = 'C', max = -1;
  for (const t of TIERS) if ((counts[t] || 0) > max) { max = counts[t]; best = t; }
  return best;
}

export function mean(counts) { return cScore(counts); }

export function std(counts) {
  const mu = mean(counts);
  let v = 0, n = 0;
  for (const t of TIERS) { v += (counts[t] || 0) * Math.pow(SCORE[t] - mu, 2); n += counts[t] || 0; }
  return n ? Math.sqrt(v / n) : 0;
}

export function divPct(counts) { return Math.min(100, Math.round(std(counts) / 1.94 * 100)); }
export function divColor(d) { return d >= 58 ? 'var(--split)' : d >= 36 ? 'var(--mid)' : 'var(--agree)'; }
export function tierOf(score) {
  return score >= 5.5 ? 'S' : score >= 4.5 ? 'A' : score >= 3.5 ? 'B' : score >= 2.5 ? 'C' : score >= 1.5 ? 'D' : 'F';
}
export function pc(counts, t) {
  const n = TIERS.reduce((a, x) => a + (counts[x] || 0), 0);
  return n ? Math.round((counts[t] || 0) / n * 100) : 0;
}
