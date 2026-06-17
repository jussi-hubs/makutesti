# maku.testi — luovutusdokumentti (Design + Code)

Tarkoitus: mitä tietoa viet Claude Designiin ja mitä Claude Codeen, jottei mitään tarvitse koota uudestaan. Prototyypit ovat **interaktiospec**, tämä dokumentti on tekninen ja visuaalinen liima.

---

## 1. Designiin — pyydä visuaaleja, älä uudelleenrakennusta

**Vie mukana:**
- Tämä dokumentti + sisältöpankki (ääni, makuprofiilit, kategoriat)
- Kuvakaappaukset neljästä prototyypistä referenssiksi
- Alla olevat design-tokenit

**Pyydä Designilta (vain nämä, korkealla tarkkuudella):**
- Wordmark / brändi-ilme "maku.testi" (harkitse maskottia)
- **3 jakokorttitemplatea** — pelin tulos (oma lista + profiili), kansan lista, haaste ("täytä tämä"). Pysty 9:16 ja 4:5. Tämä on se viraalipinta.
- 2 avainruutua (etusivu + tulosruutu) tason asettajiksi

**Älä pyydä:** koko sovelluksen uudelleenpiirtoa. Mekaniikka on jo specattu prototyypeissä — kaksi totuuden lähdettä on riski.

### Design-tokenit (prototyypeistä)
- **Värit:** grape `#221038`, ink `#1a0b2e`, paper `#fffdfb`, cream `#fff7ef`, accent pink `#ff5d8f`
- **Tierit:** S `#ff3b6b` · A `#ff8a3d` · B `#ffd23d` · C `#5fd36b` · D `#46b6ff` · F `#6e6479`
- **Kiistanalaisuuden pallo:** yksimielinen `#5fd36b` → keskitaso `#ffd23d` → kiistelty `#ff3b6b`
- **Typografia:** Fredoka (display, 600/700) + Nunito (leipä, 700/800/900)
- **Motiivit:** paksut pyöristetyt sirut, kova offset-varjo (`0 4px 0`), tier-rivit, radiaalinen grape-gradientti taustana
- **Allekirjoitus:** makuprofiili-tulos + kiistanalaisuus värinä (ei vain dataa)

---

## 2. Codeen — interaktiospec + tausta

**Vie mukana:**
- 4 prototyyppiä: `etusivu`, `makutesti-prototyyppi` (pelaa), `kansan-lista`, `luo-lista`
- Sisältöpankki (copy, profiilit, kategoriat)
- Designin tuotokset (visuaalinen kerros)
- Tämän dokumentin tausta-malli (alla)

**Avainkäyttäytymiset, jotka prototyypit määrittävät:**
- Viikoittain (myöhemmin päivittäin) vaihtuva lista; eilinen arkistoituu
- Yksi laite = yksi rankkaus per lista per jakso (dedup)
- Putki (streak): peräkkäiset jaksot
- Makuprofiilit (7 tasoa, imartelee molempia päitä) ja kiistanalaisuuden laskenta
- Jako = **kuva omasta listasta**, ei emoji-ruudukkoa
- UGC: vertaa **tekijän** järjestykseen, kunnes lista kerää 50 rankkausta, sitten kansaan
- UGC-moderointi: uusi lista on **vain linkillä jaettava**, nousee julkiseen selailuun ansaitusti

---

## 3. Tausta-malli (se oikea puuttuva pala)

Tätä ei ole prototyypeissä eikä Designissa, ja ilman sitä "vertaa muihin" ei ole aito. Kevyt malli:

**list**
`id · slug · title · emoji · type(daily|weekly|ugc) · status(published|unlisted) · items[] · tier_scale[] · active_from · active_to · creator_id? · creator_ranking?`

**aggregate** (denormalisoitu nopeaa lukua varten — tämä on koko vertailun ydin)
`list_id · per_item { item_id: {S,A,B,C,D,F counts} } · total_n`
→ päivitetään jokaisella rankkauksella. Konsensustier ja kiistanalaisuus lasketaan tästä.

**submission** (valinnainen, jos haluat uudelleenlaskennan/auditoinnin)
`id · list_id · device_id · placements{item_id:tier} · created_at`

**dedup**
avain `device_id + list_id + jakso(pvm/viikko)` → estää tuplakerryttämisen (tuloksen saa silti katsoa uudestaan)

**profile**
`device_id/user_id · streak_count · last_played · created_lists[]`

**Lukupolut:**
- *Pelin tulos:* hae aggregate → konsensus + poikkeama → makuprofiili
- *Kansan lista:* hae aggregate → tierit + palkinnot + kiistanalaisuus
- *UGC-tulos:* jos `total_n < 50` vertaa `creator_ranking`iin, muuten aggregateen

**Pino:** pieni KV tai SQLite-tyyppinen kanta riittää (esim. Cloudflare D1/KV, joka istuu nykyiseen Netlify/Cloudflare-ympäristöösi). Ei tarvita raskasta backendia v1:een.

---

## 4. Suositeltu järjestys
1. (Valinn., ~1 pv) Design: brändi + 3 jakokorttia
2. Code v1: **yksi viikkolista päästä päähän yhteisen taustan kanssa** (pelaa → tulos → jako → kansan lista)
3. Lanseeraa pienesti → mittaa jakautuvatko tulokset (ainoa aito validointi)
4. Laajenna: kategoriat, UGC, päivätahti, viimeistely
