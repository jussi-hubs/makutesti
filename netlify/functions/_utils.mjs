export const TIERS = ['S','A','B','C','D','F'];
export const SCORE = {S:6,A:5,B:4,C:3,D:2,F:1};

export const BANDS = [
  {max:8,  id:'kansansielu', e:'🇫🇮', label:'Kansansielu',       col:'#46b6ff',
   blurb:'Sinä et seuraa kansaa — sinä OLET kansa. Makusi on tilastollinen keskiarvo, ja se on harvinaisempi supervoima kuin uskotkaan.'},
  {max:22, id:'valio',       e:'🌊', label:'Valtavirran valio',   col:'#3fb6cf',
   blurb:'Uit virran mukana, mutta omalla tyylilläsi. Turvallista — muttei hetkeäkään tylsää.'},
  {max:38, id:'tahti',       e:'🎧', label:'Oma tahti',           col:'#5fd36b',
   blurb:'Pääosin kansan linjoilla, mutta sinulla on muutama ehdoton oma suosikki, joista ei tingitä.'},
  {max:55, id:'vapaa',       e:'🧭', label:'Vapaa-ajattelija',    col:'#cdb43a',
   blurb:'Puoliksi kansaa, puoliksi täysin omaa. Mielipiteesi osuvat enemmistöön yhtä usein kuin menevät sitä vastaan.'},
  {max:72, id:'kapina',      e:'🌶️', label:'Kapinakitalaki',      col:'#ff8a3d',
   blurb:'Useampi valintasi uhmaa enemmistöä kuin myötäilee sitä. Tällaiset listat saavat kommenttikentän kuumenemaan.'},
  {max:88, id:'susi',        e:'🐺', label:'Yksinäinen susi',     col:'#ff5d54',
   blurb:'Lähes kukaan ei allekirjoita listaasi. Joko olet aikaasi edellä tai sitten yksinkertaisesti eri puuta kuin muut — kumpi tahansa kelpaa.'},
  {max:101,id:'anomalia',    e:'👽', label:'Täysi anomalia',       col:'#ff3b6b',
   blurb:'Sinä vastaan koko Suomi, lähes joka kohdassa. Tilastollinen poikkeama — tai sitten muut eivät ole vielä tajunneet.'},
];

export function bandFor(heat) {
  return BANDS.find(b => heat < b.max) || BANDS[BANDS.length - 1];
}

// Returns "2026-W25" style identifier for the current (or given) date
export function getWeekId(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2,'0')}`;
}

// Previous ISO week id
export function prevWeekId(weekId) {
  const [year, w] = weekId.split('-W').map(Number);
  if (w === 1) return `${year - 1}-W52`;
  return `${year}-W${String(w - 1).padStart(2,'0')}`;
}

// Synthesize seeded vote counts from base popularity and spread
export function seedCounts(base, spread = 0.35, votes = 400) {
  const m = 1 + base * 5;
  const sigma = 0.72 + spread * 1.7;
  const w = {};
  let sum = 0;
  for (const t of TIERS) {
    w[t] = Math.exp(-Math.pow(SCORE[t] - m, 2) / (2 * sigma * sigma));
    sum += w[t];
  }
  const c = {};
  for (const t of TIERS) c[t] = Math.max(1, Math.round(w[t] / sum * votes));
  return c;
}

// Build seeded aggregate for a list (no real votes)
export function buildSeedAggregate(list) {
  const per_item = {};
  for (const [, name, base, spread] of list.items) {
    per_item[name] = seedCounts(base, spread ?? 0.35);
  }
  return { per_item, total_n: 0 };
}

// Merge stored real votes on top of seeded aggregate
export function mergeAggregate(seeded, stored) {
  if (!stored) return seeded;
  const per_item = {};
  for (const name of Object.keys(seeded.per_item)) {
    per_item[name] = { ...seeded.per_item[name] };
    if (stored.per_item?.[name]) {
      for (const t of TIERS) {
        per_item[name][t] = (per_item[name][t] || 0) + (stored.per_item[name][t] || 0);
      }
    }
  }
  return { per_item, total_n: (stored.total_n || 0) };
}

export function cors(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
