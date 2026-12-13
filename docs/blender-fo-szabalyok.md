# A 3D-modell mozgatásának főszabályai (gyorslista)

Egyoldalas összefoglaló. A részletek, a mérési módszerek és a hibaelemzés:
[blender-gyakorlat-utmutato.md](blender-gyakorlat-utmutato.md).

> A szabályok a Blenderes animáció-készítés tapasztalatából származnak, és az útmutatóban vannak
> rögzítve. Az alkalmazás-fejlesztési munkamenetben a modellt nem mozgattuk, csak a kész képeket
> építettük be (`image_3d`).

## Munkamenet
1. **Referencia:** a gyakorlat leírása és egy referenciakép; a referencia minden utasítása külön pontba.
2. **Kulcspózok** a meglévő karakteren (kiinduló és végállások).
3. **Jóváhagyás:** a kulcspózokról képek, és **csak kifejezett „jó" után** jön a bake és a render.
4. **Bake:** minden képkocka külön kulcsolva (nem csak minden 3.), a talajon lévő pontok rögzítve.
5. Ellenőrzés a teljes mozgáson → becsomagolás → render (Mac) → WebP → beépítés.

## Póz és mozgás
- **A referencia minden utasítása teljesül** (pl. négykézláb: lábujjak behajlítva, térd és láb
  csípőszélességben, csípő a térd fölött, csukló–könyök–váll egy vonalban).
- **Semmi nem lebeg:** kéz, térd, lábujj a matracon (néhány mm-en belül).
- **A talajon lévő pont nem csúszik, nem remeg:** elmozdulás 0,5 mm alatt, az ujjhegyekre és a kéz
  irányára is.
- A gerinc íve legyen szépen ívelt (inkább több, mint kevesebb); a kar nyújtott, a könyök nem hajlik
  természetellenesen.
- **Fekvő helyzet:** a test alsó vonala a matracon van, nincs rés a mellkas alatt, a csípő nem lebeg.
  Ha a fej valamin nyugszik, **ne nyakdöntéssel** érjük el: nézzük meg, jó magasságban fekszik-e a törzs.
- A fej és a tekintet iránya a leírás szerinti; a forgatás mértéke a referenciával egyezik
  (pl. kb. 65° oldalanként).

## Mérendő hibák, minden képkockán
- **Nincs „lufibohóc" elvékonyodás:** a kettéosztott csontok (comb, felkar, alkar) között legfeljebb
  25° csavarás.
- **Nincs egy képkockás ugrás:** a csontok képkockánkénti elfordulása 25° fölött megnézendő.
- **Erős hajlításnál (térd, könyök) a testrészek nem hatolnak egymásba** (a testen belül 0 pont).
- Nyakforgatásnál a nyak nem törik meg, és a haj alól nem látszik ki a fejbőr (közelről is nézni).

## Test, ruha, terem, licenc
- **A test arányain nem változtatunk kérés nélkül** (a jelenlegi test marad).
- Egyszerű zsályazöld póló, **a has nem látszik ki**; a ruha sehol nem üt át, nincs fekete folt,
  és nem hiányzik testrész (minden képkockán).
- A csukló ne legyen vékony és „zsanéros", a kéz ne legyen felfújt; a váll ne roppanjon be.
- Meleg, nem túl világos jógaterem; a kellékek nem takarják a gyakorlatot. A gyakorlat saját
  kelléke (pl. labda) csak abban a gyakorlatban látszik, és együtt mozog a testtel.
- **Csak CC0 licencű** letöltött anyag.

## Ellenőrzés feltöltés előtt
1. Képek a **fő kamerából** a kulcspózokról.
2. **Legalább 8 képkocka** a teljes mozgásból, egy rácsban.
3. **Közeli képek:** váll, kar a pólóujj alatt, csukló és kéz, nyak, derék, mindkét végpózban.
4. Legalább egy kép **oldalról vagy hátulról** (`PT_OrbitCam`).
5. Mérések: talajtávolság (kéz, térd, lábujj), a kéz elmozdulása a teljes mozgás alatt.
6. A becsomagolt fájl tiszta Blenderben, kiegészítők nélkül is ugyanúgy néz ki.

## Tanulságok
- **A mérés a megfelelő testrészre vonatkozzon,** és csak akkor mérjünk, amikor minden végtag a
  végleges helyén van (egy lógó láb elrontotta a csípő magasságát).
- **Az okot javítsuk, ne a tünetet** (ha a fej nem ér le, ne a nyakat hajlítsuk).
- **A bőrt és a ruhát is nézzük,** ne csak a csontokat; matracszintű nézetben, a matrac elrejtésével is.
- **Minden fázist nézzünk meg:** egy hiba néha csak egyetlen képkockán látszik.
- **A referenciát mennyiségileg is kövessük:** szög, magasság, mi ér a matracra.
