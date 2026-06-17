# BUILD.md — ohje Claude Codelle (maku.testi v1)

> Tämä tiedosto kuuluu `reference/`-kansioon. Avaa Claude Code projektin juuressa ja pyydä sitä lukemaan tämä ensin.

## Tehtävä

Rakenna toimiva v1 makuvertailupelistä. Painopiste on **toimiva silmukka ja aito vertailudata**, ei viimeistelty ulkoasu (se hiotaan myöhemmin erikseen). Tee ensin suunnitelma — älä koodaa ennen kuin se on hyväksytty.

## Lue ensin nämä (samassa kansiossa)

- `etusivu.html` — etusivu + navigaatio (interaktiospec)
- `makutesti-prototyyppi.html` — pelinäkymä: raahaus, makuprofiili-tulos, jako
- `kansan-lista.html` — kansan konsensusnäkymä: tierit, palkinnot, kiistanalaisuus
- `luo-lista.html` — oman listan luonti (UGC) — **vaihe 2, ei v1**
- `makutesti-sisaltopankki.md` — copy, ääni, makuprofiilit, kategoriat
- `luovutusdokumentti.md` — design-tokenit + **tausta-malli (kohta 3)**

Nämä HTML-tiedostot ovat interaktiospec: säilytä niiden visuaaliset tokenit, raahausmekaniikka ja copyt. Älä keksi mekaniikkaa uusiksi.

## Pino

- Staattinen frontend (sama tyyli kuin prototyypeissä)
- Netlify Functions (serverless API)
- Netlify Blobs jaettuun dataan (riittää v1:een; ei raskasta kantaa)
- Deploy Netlifyssä, repo GitHubissa
- Cloudflare Web Analytics päällä alusta asti

## v1:n laajuus — vain tämä

- **Yksi viikoittain vaihtuva lista päästä päähän:** pelaa (raahaus S–F) → makuprofiili-tulos → jako kuvana (käyttäjän oma lista) → kansan lista
- **Etusivu:** viikon lista sankarina + selailu siemennetyistä listoista
- **Putki (streak)** ja **yksi rankkaus per laite per jakso** (dedup; tuloksen saa silti katsoa uudestaan)
- Muutama (10–15) siemennetty lista sisältöpankista, jotta selailussa ja vertailussa on heti dataa

## Lykätään vaiheeseen 2 (älä rakenna nyt)

- Oman listan luonti (UGC) ja "täytä tämä" -haaste
- Haku
- Päivittäin vaihtuva tahti (v1 on viikoittainen)

## Tausta-malli

Noudata `luovutusdokumentti.md` kohtaa 3. Ydin:

- **aggregate per lista:** `per_item { item_id: {S,A,B,C,D,F laskurit} } + total_n`, päivitetään joka rankkauksella
- **dedup:** avain `device_id + list_id + jakso`
- **"Vertaa muihin"** (makuprofiili + kiistanalaisuus) lasketaan aggregatesta
- Profiilitasot ja copy: `makutesti-sisaltopankki.md` kohta 2

## Rakennusjärjestys

1. Netlify-funktio + Blobs-tietomalli (kirjoita & lue aggregate, dedup)
2. Pelinäkymä kytkettynä taustaan (raahaus → tallennus → tulos)
3. Tulosruutu + jakokuva (oma lista kuvana)
4. Kansan lista (tierit, palkinnot, kiistanalaisuus)
5. Etusivu + viikkolistan kierto + arkistointi

Testaa jokainen vaihe paikallisesti ennen seuraavaa. Tee ensin suunnitelma ja odota hyväksyntää.

## Onnistumisen mittari

v1 on valmis, kun: pelaat listan kahdelta eri laitteelta, ja kansan lista päivittyy aidosti molempien rankkausten mukaan. Se todistaa, että vertailusilmukka toimii.
