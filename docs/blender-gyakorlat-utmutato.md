# Útmutató: új gyakorlat-animáció készítése Blenderben

Az első gyakorlat (macskateve, 2026-11-13–14) tapasztalatai alapján.
Egyoldalas gyorslista: [blender-fo-szabalyok.md](blender-fo-szabalyok.md).
Minden új gyakorlatnál ezt a listát kell végigjárni, a „Kért javítások” részt pedig
**pontról pontra, kifejezetten** ellenőrizni, mielőtt bármit megmutatunk vagy feltöltünk.

## Fájlok és helyek

| Mi | Hol |
|---|---|
| Munkafájl (karakter, terem, összes gyakorlat) | `C:\Users\gergo\Documents\Blender\first.blend` |
| Renderelésre szánt, becsomagolt példány | `Documents\Blender\<gyakorlat>_render.blend` |
| Fájlcsere a render-géppel (Mac) | Google Drive: „Personal Trainer - Blender” mappa |
| Letöltött textúrák (Poly Haven, CC0) | `Documents\Blender\textures` |
| Letöltött ruhák (MakeHuman, CC0) | `Documents\Blender\assets\clothes` |
| Mentés a karakter-átépítés előttről | `first_pre_rebuild.blend` |

A végső renderelés a Macen történik (Render → Render Animation). Ezen a gépen csak
gyors próbaképek készülnek.

## Munkamenet lépései

1. **Referencia:** a gyakorlat leírása és lehetőleg egy referenciakép a helyes kivitelezésről.
   A referencia minden utasítását (pl. „csukló a váll alatt”) írjuk le pontokba.
2. **Pózok beállítása:** a kulcspózok (pl. kiinduló, két végállás) a meglévő karakteren.
3. **Jóváhagyás:** a kulcspózokról képeket küldünk, és **csak kifejezett „jó” után** jön a bake
   és a renderelés.
4. **Bake:** minden képkocka külön kulcsolva (lineáris interpoláció), a talajon lévő pontok
   (kéz, térd, láb) rögzítve.
5. **Ellenőrzés:** lásd lent, a teljes mozgáson.
6. **Csomagolás:** minden fájl becsomagolva, kiegészítők nélkül megnyitható, tiszta
   Blenderben próbarenderrel ellenőrizve.
7. **Feltöltés** a Drive-mappába, renderelés a Macen.
8. **WebP** készítése és beépítés az alkalmazásba (a régi állóképek mellé, lásd lent: *Beépítés*).

## Kért javítások – minden új gyakorlatnál kifejezetten ellenőrizni

### Póz és mozgás
- [ ] A referencia minden utasítása teljesül.
  - Négykézláb pózoknál: lábujjak behajlítva, térd és láb csípőszélességben, csípő a térd fölött,
    csukló–könyök–váll egy vonalban, ujjak szétterpesztve.
- [ ] Gerinc íve: a görbítés legyen **szépen ívelt**, ne lapos.
  - Ha a fenék behúzása szerepel, az látsszon.
  - Az ív inkább legyen több, mint kevesebb.
- [ ] A fej és a tekintet iránya a leírás szerinti (pl. áll a mellkas felé / tekintet fel).
- [ ] **Semmi nem lebeg:** a kéz, a térd és a lábujjak érintik a matracot.
  - Az árnyékon ez azonnal látszik.
  - Mérve: néhány mm-en belül.
- [ ] **A kéz nem remeg, nem csúszik:** a talajon lévő pontok a teljes mozgás alatt egy helyben maradnak.
  - Mérve: az elmozdulás 0,5 mm alatti.
  - Ehhez minden képkockát kulcsolni kell, nem csak minden 3.-at.
- [ ] A kar nyújtott, a könyök nem hajlik természetellenesen.
- [ ] A matracon fekvő kar tényleg a matracon van, nem lebeg (a vállat kell lejjebb engedni),
  és a kéz a matracon belül marad, nem lóg le a szélén.
- [ ] Az ujjhegyek sem csúsznak: nem elég a csuklót rögzíteni, a kéz és az ujjak irányát is.
- [ ] Csípőemelés jellegű pózoknál fent a lábszár közel függőleges.
- [ ] Hanyatt fekvésben, a nyak alatt labdával a nyak ne törjön meg: közel egy vonalban
  legyen a törzzsel, a labda inkább lapuljon jobban.
- [ ] Fejfordításnál közelről is ellenőrizni a tarkót: a haj alól ne látsszon ki a fejbőr.

### Fekvő és támaszkodó helyzetek
- [ ] **A test alsó vonala a matracon van** (oldalfekvésben a kar, a mellkas és a csípő egy síkban).
  - Nincs rés a mellkas alatt, és a csípő sem lebeg.
  - Matracszintről, a matrac elrejtésével is meg kell nézni.
- [ ] **Ha a fej valamin nyugszik (kar, labda), ne nyakdöntéssel érjük el.**
  - Először azt kell ellenőrizni, hogy a törzs jó magasságban fekszik-e.
- [ ] Fej fölé nyújtott alsó kar oldalfekvésben: a kar a törzs vonalában fekszik, a fül a karon, a nyak egyenes.
- [ ] A testen nyugvó kéz (pl. kéz a csípőn) nem süllyed bele a testbe, és nem lebeg.
  - Mérve: a csukló és az ujjak 1,5–2 cm-re vannak a bőrtől, a ruha vastagságával együtt.
- [ ] Minden támaszpont elmozdulását mérni kell, a nem a matracon lévőkét is (pl. a felső lábfej az alsón).
- [ ] **Nincs „lufibohóc” elvékonyodás** (csavarodott comb, kar vagy csukló).
  - Oka: egy csontot a saját tengelye körül túlcsavarunk a szomszédjához képest.
  - Mérve: a kettéosztott csontok (felső/alsó comb, felkar, alkar) között legfeljebb 25° csavarás lehet. Minden képkockán, minden gyakorlatra le kell futtatni.
  - A kéz kövesse az alkar természetes forgását, ne kényszerítsük a tenyér irányát.
  - Két ilyen hiba volt: a galamb combja (107°) és a karkörzés csuklója (179°).
- [ ] **Nincs egy képkockás ugrás** (pl. a könyök átbillen, a kar „megbicsaklik”).
  - Mérve: a csontok elfordulása képkockánként, az összes gyakorlatra; 25° fölött meg kell nézni.
  - Példa: bird-dog, a felemelt kar könyöke egy képkocka alatt 14 cm-t ugrott.
- [ ] **Erősen hajlított ízületeknél (térd, könyök) a testrészek nem hatolnak egymásba.**
  - Példa: galambnál a lábszár a saját combjába ment.
  - Mérve: belső pont próba (sugárparitás), 0 pont lehet a testen belül.
  - Közelről, több irányból is meg kell nézni.

### Fej és haj
- [ ] Nyakforgatásnál a nyak nem törik meg a labdán, közel egy vonalban van a törzzsel.
- [ ] Fejfordításnál közelről is meg kell nézni a tarkót: a haj alól ne látsszon ki a fejbőr.
- [ ] A forgatás mértéke egyezzen a referenciával (pl. kb. 65° oldalanként).

### Kellékek
- [ ] A gyakorlat saját kelléke (pl. labda) csak abban a gyakorlatban látszik
  (`exercise_setup.py`, `props`), és együtt mozog a testtel.

### Test és arc
- [ ] **A csukló ne legyen vékony, „zsanéros”, a kéz ne legyen felfújt („lufi”).**
  - Ezt a javító alakkulcs és a simítás adja.
  - A csuklót közelről is meg kell nézni.
- [ ] **A váll ne roppanjon be** előrenyújtott lapockánál (macska jellegű pózok), a póló alatt se.
- [ ] **A has ne legyen nagy** homorításnál (tehén jellegű pózok), és ne lógjon a póló.
- [ ] A nyak ne legyen túl hosszú.
- [ ] Az arc legyen nőies és tiszta. Ne legyen folt a halántéknál vagy a hajvonalnál.
- [ ] **A test arányain ne változtassunk kérés nélkül.**
  - A karcsúbb, teljesen női test nem tetszett: természetellenesen keskeny volt, és rosszabb lett tőle a póz.
  - A jelenlegi test marad.

### Ruha
- [ ] Felső: egyszerű, zsályazöld póló, **a has nem látszik ki** semmilyen pózban.
- [ ] A ruha sehol nem üt át (bőr a ruhán, ruha a leggingsen).
- [ ] Nincs fekete folt a ruha szélén vagy a hajlatokban (a ruha belső oldala ne legyen fekete).
- [ ] **Nem hiányzik testrész:**
  - A ruha alatt elrejtett bőr nem lehet nagyobb, mint amit a ruha takar.
  - Ez minden képkockára igaz, ne csak a végpózokon nézzük.
  - Példa: egyszer a felkar eltűnt a pólóujj alatt.
- [ ] A póló a leggings fölé lóg, a derékon nincs rés.

### Terem
- [ ] A 3D-s, körbejárható jógaterem: meleg, sárgás tónus, nem túl világos.
- [ ] Kellékek: súlyzók, henger, jógatéglák, labda, kettlebell, bordásfal, növények.
- [ ] A kellékek ne takarják a gyakorlatot, és ne legyenek a modellbe lógva.

### Licenc
- [ ] Csak **CC0** (szabadon, feltüntetés nélkül használható) letöltött anyag.
  - CC-BY vagy más licenc csak külön egyeztetés után.

## Ellenőrzés módja feltöltés előtt

1. Képek a **fő kamerából** a kulcspózokról.
2. **Legalább 8 képkocka** a teljes mozgásból (pl. 1, 16, 31 … 106), egy rácsban.
3. Közeli képek: **váll, kar a pólóujj alatt, csukló és kéz, nyak, derék**, mindkét végpózban.
4. Legalább egy kép **oldalról vagy hátulról** (körbeforgó kamera, `PT_OrbitCam`).
5. Mérések: talajtávolság (kéz, térd, lábujj), a kéz elmozdulása a teljes mozgás alatt.
6. A becsomagolt fájl tiszta Blenderben, kiegészítők nélkül: nincs hiányzó fájl, és a próbaképkocka
   ugyanúgy néz ki.

## Hibaelemzés (2026-11-14, 4–8. gyakorlat)

### Mi volt a hiba, és mi okozta

| Gyakorlat | Kifogás | Valódi ok | Javítás |
|---|---|---|---|
| Csípőemelés | A lábszár fent nem függőleges | A boka túl messze volt a csípőtől | Közelebbi bokapont |
| Csípőemelés | A karok lebegtek, a kéz lelógott a matracról | A váll magasan maradt | Váll leengedése, a kéz beljebb kerül |
| Csípőemelés | Fekete folt a csípőhajlatban | A leggings belső oldala fekete volt | Világosabb belső oldal |
| Állbehúzás | A fej lebegett, állbehúzáskor nem nyomódott a labdába | Csak a csontok helyét néztük, a bőrét nem | A labda a fej és a nyak bőréhez illesztve |
| Állbehúzás | Lyuk a nyak alatt, kicsi labda | 12 cm-es, kemény gömb | 16 cm-es, puha, behorpadó labda |
| Állbehúzás | A közeli kép nem mutatja a lábat | Rossz kameraválasztás | Teljes alakos kamera |
| Nyakforgatás | Kevés forgatás | Nem a referencia mértéke | Kb. 65° oldalanként |
| Nyakforgatás | „Csúnya nyak” | A copf hajsapkáján hézag van, elforgatott fejnél kilátszik a fejbőr | A haj szélét a bőrre húzzuk, a haj alatti fejbőr sötét |
| Nyakforgatás | Megtört nyak a labdán | Az állbehúzás alappóza meredek nyakkal | Saját, egyenesebb alappóz, a labda jobban lapul |
| Külső forgatás | A fej csak nyakdöntéssel ért a karra | **A talajmagasság mérésébe a még pihenő helyzetben lógó alsó láb is beleszámított, ezért a csípő 4 cm-rel lebegett** | A törzs magasságát csak a törzsből mérjük, a végtagok beállítása után |
| Külső forgatás | Rés a mellkas alatt, a kar nem a törzs vonalában | Az előző hiba, és a törzs kissé hátra volt fordulva | 10°-os előredöntés, a csípő és a bordakosár a matracon |

Saját ellenőrzéssel talált hibák (oldalsó plank):
- **Felső kéz:** belesüllyedt a csípőbe, mert a felszínkereső a kéz saját bőrét találta meg.
- **Felső láb:** leengedéskor 78 mm-t csúszott, mert a hajlás a csípőízületben volt. Valójában a medence a lábakkal mozog, és a derék hajlik.

Az éjszakai gyakorlatokon (fekvőtámasz, plank, hegymászó, csípőhajlító-nyújtás) saját ellenőrzéssel talált hibák:
- **Hegymászó:** a mozgó lábfej először hátul 30 cm-re fellendült, mint egy rúgásnál. Most a térd csak annyit hajlik, hogy a lábujjak 4 cm-re a matrac fölött haladjanak.
- **Csípőhajlító-nyújtás:**
  - A kezek 3–6 cm-rel a térd fölött lebegtek, most a combfelszínre vannak illesztve.
  - Az első javítás után a kezek frame-ről frame-re ugráltak (13 mm), mert minden képkockán újra illesztődtek. Most egyszer illesztjük őket, utána a combbal együtt mozognak.
  - A hátsó térd 0,7 mm-t csúszott, mert a csont fej–fej hossza és a valós combhossz eltért.

A második éjszakai körben (galamb, hengeres gyakorlatok, bemelegítés) saját ellenőrzéssel talált hibák:
- **Galamb:** az elöl lévő lábfej 10 cm-re belement a matracba.
- **Felsőhát-nyújtás hengeren:** egy közös névtérben lévő azonos nevű függvény (az oldalsó planké) elrontotta a hanyatt fekvő alappózt.
- **Hátsócomb-hengerezés:** a fej hátrabillent, most a lábak felé néz.
- **Talphengerezés:** a henger először a lábujjak előtt volt, nem a talp alatt.
- **Karkörzés:** a kar hátul a test síkjában lendült volna, ami anatómiailag lehetetlen. Most hátul oldalra nyílik.
- **Álló pózok:** a talp 1 cm-rel a matrac fölött lebegett.

![Éjszakai gyakorlatok](img/ejszakai-gyakorlatok-2026-11-15.jpg)
![Bemelegítés](img/bemelegites-2026-11-15.jpg)

### Tanulságok
1. **A mérés a megfelelő testrészre vonatkozzon.** Talajérintésnél csak a törzset mérjük, felszínkeresésnél a karok nélkül. Mérni csak akkor szabad, amikor már minden végtag a végleges helyén van.
2. **Ne a tünetet javítsuk.** Ha a fej nem ér le, ne a nyakat hajlítsuk, hanem nézzük meg, miért fekszik magasan a törzs.
3. **A bőrt és a ruhát nézzük, ne csak a csontokat.** Közeli képek és matracszintű nézet kellenek, a matrac elrejtésével is.
4. **Minden fázist nézzünk meg.** A tarkó hibája csak elfordított fejnél, egy bizonyos képkockán látszott.
5. **A referenciát mennyiségileg is kövessük:** szög, magasság, melyik testrész ér a matracra.

### Ellenőrző kép: kifogásolt helyek az összes kész gyakorlaton

![Ellenőrzés](img/ellenorzes-2026-11-14.jpg)

A piros keret azt jelzi, amit érdemes megnézni:
- **8. kép:** a copf mellett egy kis sötét folt látszik. Ez a sötétre festett fejbőr, árnyéknak hat.

## Kimenet: animált WebP

Az alkalmazás a gyakorlat képét `<img>` elemben jeleníti meg. Az animált WebP-t a
böngészők `<img>`-ben is lejátsszák, így a lejátszáshoz **kódmódosítás nem kell**.

Minden a Blenderen belül történik, más program nem kell.

1. **Render → Render Animation.** A képkockák WebP képként kerülnek a `render/<id>/` mappába
   (`f_0001.webp` …). A beállítás: WEBP, RGB, minőség 85.
2. **Scripting fül → `make_webp.py` → Run Script (Alt+P).** A szkript a kész képkockákat egyetlen,
   végtelenítve lejátszódó animált WebP fájlba fűzi: `render/<id>.webp`.
   - A forrása: [blender-make-webp.py](blender-make-webp.py).
   - A `.blend` fájlba szövegként be van töltve.
3. A kész fájl beépítése: lásd az alábbi *Beépítés* részt (a régi képet **nem** írjuk felül).

### Beépítés: képkészlet (a régi állóképek megmaradnak)

Minden gyakorlatnak két képe lehet: a **klasszikus** (`image`, a régi állókép) és a **3D**
(`image_3d`, a renderelt animáció). A kettő közül a `data/constants.json` `image_set` értéke
(`"classic"` vagy `"3d"`) dönt; a szerkesztő fejlécében a **Képek: Klasszikus | 3D** kapcsolóval
állítható, a Mentés commitolja. Ahol egy gyakorlatnak nincs 3D képe, a klasszikus látszik, így a
régi képek bármikor visszaválthatók.

1. A kész `.webp`-ket az **eredeti nevükkel** az `images-incoming/` mappába kell tölteni
   (commit + push a `dev` ágra, vagy a GitHub „Add file → Upload files" funkciójával).
2. A párosítást és a beépítést a `scripts/match-3d-images.mjs` végzi:
   ```
   node scripts/match-3d-images.mjs                      # javaslat kiírása, nem módosít
   node scripts/match-3d-images.mjs --write mapping.json # mentés átnézésre (a bizonytalanok üresek)
   node scripts/match-3d-images.mjs --apply mapping.json # beépítés: images/<gyakorlat-id>-3d.webp + image_3d
   ```
   A fájlnév ékezet- és kötőjel-érzéketlenül egyezhet a gyakorlat id-jével, nevével vagy a régi
   képfájl nevével. A beépítés a fájlt `images/<gyakorlat-id>-3d.webp` néven az `images/` mappába
   teszi, és beírja az `image_3d` mezőt; a régi `image` és a régi fájl érintetlen.
3. `node scripts/build-data.mjs`, majd commit. Egy-egy kép a szerkesztő gyakorlat-ablakában, a
   **3D kép** mezőben is feltölthető (animált képre 3 MB-os korláttal).

**Méret:** 800×800 képpont, 24 fps, 5 s: kb. 2 MB. A mostani állóképek 20–60 kB-osak.
Ha ez sok, csökkenthető a felbontás (pl. 600×600) vagy a minőség.
