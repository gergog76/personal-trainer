// lib/data-schema.mjs
//
// A tréning-adat egyetlen forrása a `data/` mappa a repóban. Ez a modul köti
// össze a három fogyasztót, hogy pontosan ugyanazt a szerializálást és
// validálást használják:
//   - scripts/build-data.mjs        (deploykor a data/** -> data/trainings.json)
//   - netlify/functions/save-data.mjs (a szerkesztő mentése -> git commit)
//   - scripts/export-blobs-to-repo.mjs (egyszeri migráció a Blobs-ból)
//
// Se fs, se hálózat: minden I/O a hívóé. Így ugyanaz a kód fut Node-ban és a
// Netlify function futásidőben is.
//
// Adatmodell (a mai _seed-data.mjs / Blobs dokumentum alakja):
//   {
//     constants: { work_sec, rest_sec, quick_rest_sec, round_rest_sec,
//                  prep_sec, block_transition_sec, rounds_min, rounds_max },
//     exercises: { "<slug-id>": { name, category, equipment, description, ... } },
//     programs:  [ { id, name, rounds, blocks: { warmup:[], main:[], cooldown:[], roundRest:[] } } ],
//                // roundRest opcionális: gyakorlatok (pl. nyújtás) a fő körök
//                // közötti pihenő kitöltésére, a warmup/cooldown blokkokkal
//                // azonos elem-alakban.
//     muscle_group_taxonomy: { "<key>": "<címke>" }
//   }
//
// Fájlszerkezet a repóban:
//   data/constants.json        -> constants
//   data/muscle-groups.json    -> muscle_group_taxonomy
//   data/messages.json         -> messages: { start: [szöveg, ...], end: [szöveg, ...] }
//                                 (az edzés elején / végén bemondott üzenetek)
//   data/exercises/<id>.json   -> egy exercise objektum, "id" mező NÉLKÜL (a fájlnév az id)
//   data/programs/_order.json  -> ["<program-id>", ...] a megjelenítési sorrend
//   data/programs/<id>.json    -> egy program objektum, "id" mező NÉLKÜL

export const DATA_DIR = 'data';
export const EXERCISES_DIR = 'data/exercises';
export const PROGRAMS_DIR = 'data/programs';
export const ORDER_FILE = 'data/programs/_order.json';
export const CONSTANTS_FILE = 'data/constants.json';
export const MUSCLE_GROUPS_FILE = 'data/muscle-groups.json';
export const MESSAGES_FILE = 'data/messages.json';
export const GENERATED_FILE = 'data/trainings.json';

export const REQUIRED_CONSTANTS = [
  'work_sec', 'rest_sec', 'quick_rest_sec', 'round_rest_sec',
  'prep_sec', 'block_transition_sec', 'rounds_min', 'rounds_max',
];

// A gyakorlatképek készletei: melyik gyakorlat-mezőben vannak, és mi a fájlnév utótagja.
// `fallback`: ha a gyakorlatnak nincs képe a készletben, ebben a sorrendben keresünk tovább.
// A "3d" azonosító Luca (a korábban mentett `constants.image_set` így érvényes marad).
// Az index.html és a szerkeszto.html (nem modulok) ugyanezt a táblázatot másolatban tartja.
export const IMAGE_SET_DEFS = [
  { id: '3d', label: 'Luca', field: 'image_3d', suffix: '-3d', fallback: ['image_3d', 'image'] },
  { id: 'bence', label: 'Bence', field: 'image_bence', suffix: '-bence', fallback: ['image_bence', 'image_3d', 'image'] },
  { id: 'classic', label: 'Klasszikus', field: 'image', suffix: '', fallback: ['image'] },
];
export const IMAGE_SETS = IMAGE_SET_DEFS.map((s) => s.id);

const BLOCK_KEYS = ['warmup', 'main', 'cooldown'];
// A program blokkjai közül ez az egy nem gyakorlat-kategória: a "roundRest"
// a fő körök közötti pihenőt gyakorlatokkal (pl. könnyű nyújtásokkal) tölti
// ki a puszta visszaszámlálás helyett/mellett. Opcionális - ha üres vagy
// hiányzik, index.html a régi, egyetlen ROUND_REST_SEC hosszú pihenőre esik
// vissza.
const PROGRAM_BLOCK_KEYS = [...BLOCK_KEYS, 'roundRest'];

// Ugyanaz a slugify, mint eddig a szerkeszto.html-ben és az apply-pending.mjs-ben
// (most már csak itt az egy példány).
export const slugify = (s) =>
  (s || '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();

// ---------------------------------------------------------------------------
// Hangfájlok a gyakorlat-nevek bemondásához
//
// Az időzítő a gyakorlat nevét előre felvett hangfájlból játssza le (ugyanazon a
// Web Audión, mint a sípolás), mert iOS-en az élő felolvasás (speechSynthesis)
// kiüti az oldal többi hangját. A fájlokat a scripts/generate-audio.mjs állítja
// elő (macOS `say`), az `audio/` mappába, a bemondott SZÖVEG slugjával elnevezve.
// ---------------------------------------------------------------------------
export const AUDIO_DIR = 'audio';
export const AUDIO_EXT = '.m4a';

/** A felolvasott szövegből fájlnév-alap (ugyanaz, mint a gyakorlat-id slugja). */
export const audioSlug = (text) => slugify(text);

/**
 * Egy gyakorlat bemondott szövegei, pontosan úgy, ahogy az index.html
 * expandBlockItem függvénye nevet ad a lépéseknek: oldalas gyakorlatnál a
 * bal és jobb oldal külön szöveg ("név – bal"), egyébként egyetlen név.
 */
export function spokenNames(ex) {
  if (!ex || !ex.name) return [];
  if (!ex.sided) return [ex.name];
  const left = ex.side_labels ? `${ex.name} – ${ex.side_labels.left}` : ex.name;
  const right = ex.side_labels ? `${ex.name} – ${ex.side_labels.right}` : ex.name;
  return [...new Set([left, right])];
}

// Az edzés elején ("start") és végén ("end") bemondott üzenetek; mindegyik szöveg
// külön hangfájl, a szövegük slugjával elnevezve, mint a gyakorlat-nevek.
export const MESSAGE_KEYS = ['start', 'end'];
export function spokenMessageTexts(messages) {
  const out = [];
  for (const key of MESSAGE_KEYS) {
    const list = messages && messages[key];
    if (!Array.isArray(list)) continue;
    for (const t of list) if (typeof t === 'string' && t.trim()) out.push(t.trim());
  }
  return out;
}

// Determinisztikus formázás: 2 szóköz, záró újsor. A kulcsokat NEM rendezi át,
// hogy a diff a tényleges tartalomváltozást mutassa, ne a kulcssorrend-váltást.
export const serialize = (obj) => JSON.stringify(obj, null, 2) + '\n';

const isPlainObject = (v) => v != null && typeof v === 'object' && !Array.isArray(v);
const stripId = (obj) => {
  const { id: _drop, ...rest } = obj;
  return rest;
};

/**
 * A teljes dokumentumból fájl-térképet készít.
 * @param {object} data
 * @returns {Map<string, string>} útvonal -> fájltartalom (szerializált JSON)
 */
export function datasetToFiles(data) {
  const files = new Map();
  const { _meta: _drop, ...clean } = data || {};

  files.set(CONSTANTS_FILE, serialize(clean.constants || {}));
  files.set(MUSCLE_GROUPS_FILE, serialize(clean.muscle_group_taxonomy || {}));
  if (clean.messages) files.set(MESSAGES_FILE, serialize(clean.messages));

  const exercises = clean.exercises || {};
  for (const id of Object.keys(exercises).sort()) {
    files.set(`${EXERCISES_DIR}/${id}.json`, serialize(stripId(exercises[id])));
  }

  const programs = Array.isArray(clean.programs) ? clean.programs : [];
  files.set(ORDER_FILE, serialize(programs.map((p) => p.id)));
  for (const p of programs) {
    files.set(`${PROGRAMS_DIR}/${p.id}.json`, serialize(stripId(p)));
  }

  return files;
}

/**
 * Fájl-térképből visszaépíti a dokumentumot.
 * @param {Map<string, string>|Record<string, string>} fileMap útvonal -> nyers JSON szöveg
 * @returns {{ data: object, errors: string[], warnings: string[] }}
 */
export function filesToDataset(fileMap) {
  const map = fileMap instanceof Map ? fileMap : new Map(Object.entries(fileMap));
  const errors = [];
  const warnings = [];

  const parse = (path) => {
    const raw = map.get(path);
    if (raw == null) return undefined;
    try {
      return JSON.parse(raw);
    } catch (err) {
      errors.push(`${path}: hibás JSON – ${err.message}`);
      return undefined;
    }
  };

  const constants = parse(CONSTANTS_FILE) || {};
  const muscle_group_taxonomy = parse(MUSCLE_GROUPS_FILE) || {};
  const messages = parse(MESSAGES_FILE) || {};

  const exercises = {};
  for (const path of [...map.keys()].sort()) {
    if (!path.startsWith(`${EXERCISES_DIR}/`) || !path.endsWith('.json')) continue;
    const id = path.slice(EXERCISES_DIR.length + 1, -'.json'.length);
    if (id !== slugify(id)) {
      errors.push(`${path}: a fájlnév nem érvényes slug (elvárt: "${slugify(id)}.json")`);
    }
    const body = parse(path);
    if (body === undefined) continue;
    if (!isPlainObject(body)) {
      errors.push(`${path}: a tartalom nem objektum`);
      continue;
    }
    if (body.id != null && slugify(body.id) !== id) {
      errors.push(`${path}: a body "id" mezője ("${body.id}") nem egyezik a fájlnévvel ("${id}")`);
    }
    exercises[id] = stripId(body);
  }

  const programFiles = {};
  for (const path of [...map.keys()].sort()) {
    if (!path.startsWith(`${PROGRAMS_DIR}/`) || !path.endsWith('.json')) continue;
    if (path === ORDER_FILE) continue;
    const id = path.slice(PROGRAMS_DIR.length + 1, -'.json'.length);
    if (id !== slugify(id)) {
      errors.push(`${path}: a fájlnév nem érvényes slug (elvárt: "${slugify(id)}.json")`);
    }
    const body = parse(path);
    if (body === undefined) continue;
    if (!isPlainObject(body)) {
      errors.push(`${path}: a tartalom nem objektum`);
      continue;
    }
    if (body.id != null && slugify(body.id) !== id) {
      errors.push(`${path}: a body "id" mezője ("${body.id}") nem egyezik a fájlnévvel ("${id}")`);
    }
    programFiles[id] = { ...stripId(body), id };
  }

  let order = parse(ORDER_FILE);
  if (!Array.isArray(order)) {
    if (order !== undefined) errors.push(`${ORDER_FILE}: a tartalomnak tömbnek kell lennie`);
    order = Object.keys(programFiles).sort();
  }

  const programs = [];
  const seen = new Set();
  for (const id of order) {
    if (seen.has(id)) {
      warnings.push(`${ORDER_FILE}: "${id}" többször szerepel, a másodikat kihagyom`);
      continue;
    }
    seen.add(id);
    if (!programFiles[id]) {
      errors.push(`${ORDER_FILE}: "${id}" nem létező programra hivatkozik`);
      continue;
    }
    programs.push(programFiles[id]);
  }
  for (const id of Object.keys(programFiles)) {
    if (!seen.has(id)) {
      errors.push(`${ORDER_FILE}: "${id}" program hiányzik a sorrend-listából`);
      programs.push(programFiles[id]);
    }
  }

  return { data: { constants, exercises, programs, muscle_group_taxonomy, messages }, errors, warnings };
}

/**
 * Szemantikai ellenőrzés a teljes dokumentumon. MINDEN hibát összegyűjt.
 * @param {object} data
 * @param {{ imagesOnDisk?: Set<string>|string[] }} [opts]
 *        imagesOnDisk: a létező kép-útvonalak halmaza (pl. "images/foo.webp").
 *        Ha nincs megadva, a kép-létezés ellenőrzése kimarad.
 * @returns {{ errors: string[], warnings: string[] }}
 */
export function validate(data, opts = {}) {
  const errors = [];
  const warnings = [];
  const images = opts.imagesOnDisk
    ? (opts.imagesOnDisk instanceof Set ? opts.imagesOnDisk : new Set(opts.imagesOnDisk))
    : null;

  const constants = data.constants || {};
  for (const key of REQUIRED_CONSTANTS) {
    if (typeof constants[key] !== 'number' || Number.isNaN(constants[key])) {
      errors.push(`constants.${key}: hiányzik vagy nem szám`);
    }
  }

  // Az alapértelmezett képkészlet (lásd IMAGE_SET_DEFS).
  if (constants.image_set != null && !IMAGE_SETS.includes(constants.image_set)) {
    errors.push(`constants.image_set: "${constants.image_set}" érvénytelen (lehetséges: ${IMAGE_SETS.join(', ')})`);
  }

  const exercises = data.exercises || {};
  const taxonomy = data.muscle_group_taxonomy || {};

  const messages = data.messages || {};
  if (!isPlainObject(messages)) {
    errors.push('messages: a tartalom nem objektum');
  } else {
    for (const [key, list] of Object.entries(messages)) {
      if (!MESSAGE_KEYS.includes(key)) {
        warnings.push(`messages.${key}: ismeretlen kulcs (elvárt: ${MESSAGE_KEYS.join(' | ')})`);
      } else if (!Array.isArray(list) || list.some((t) => typeof t !== 'string' || !t.trim())) {
        errors.push(`messages.${key}: nem-üres szövegek tömbjének kell lennie`);
      }
    }
  }

  for (const [id, ex] of Object.entries(exercises)) {
    const where = `exercises/${id}`;
    if (!isPlainObject(ex)) {
      errors.push(`${where}: a tartalom nem objektum`);
      continue;
    }
    if (!ex.name || !String(ex.name).trim()) {
      errors.push(`${where}: hiányzik a "name" mező`);
    }
    if (!BLOCK_KEYS.includes(ex.category)) {
      errors.push(`${where}: a "category" értéke "${ex.category}" (elvárt: warmup | main | cooldown)`);
    }
    // warmup/cooldown elemeknél az időzítő nem a "main" blokk WORK_SEC
    // alapértékére esik vissza (lásd index.html buildQueue) - itt tényleg
    // kötelező a saját duration_sec, különben a hátralévő idő NaN lesz.
    if ((ex.category === 'warmup' || ex.category === 'cooldown')
      && (typeof ex.duration_sec !== 'number' || !(ex.duration_sec > 0))) {
      errors.push(`${where}: hiányzik vagy érvénytelen a "duration_sec" (kötelező, pozitív szám warmup/cooldown gyakorlatnál)`);
    }
    for (const field of ['image', 'image_right', 'image_3d', 'image_bence']) {
      const val = ex[field];
      if (val == null || val === '') continue;
      if (typeof val !== 'string') {
        errors.push(`${where}.${field}: nem szöveg`);
        continue;
      }
      if (val.startsWith('data:')) {
        errors.push(`${where}.${field}: beágyazott data: URL – valódi fájlnak kell lennie az images/ mappában`);
        continue;
      }
      if (!val.startsWith('images/')) {
        warnings.push(`${where}.${field}: szokatlan útvonal "${val}" (elvárt: images/…)`);
      } else if (images && !images.has(val)) {
        errors.push(`${where}.${field}: a hivatkozott fájl nem létezik: ${val}`);
      }
    }
    for (const mg of ex.muscle_groups || []) {
      if (!taxonomy[mg]) {
        warnings.push(`${where}.muscle_groups: ismeretlen taxonómia-kulcs "${mg}"`);
      }
    }
  }

  const programIds = new Set();
  for (const p of data.programs || []) {
    const where = `programs/${p && p.id ? p.id : '?'}`;
    if (!isPlainObject(p)) {
      errors.push(`${where}: a tartalom nem objektum`);
      continue;
    }
    if (!p.id) errors.push(`${where}: hiányzik az "id"`);
    if (programIds.has(p.id)) errors.push(`${where}: duplikált program-id`);
    programIds.add(p.id);
    if (!p.name || !String(p.name).trim()) errors.push(`${where}: hiányzik a "name"`);
    if (typeof p.rounds !== 'number' || p.rounds < 1) {
      errors.push(`${where}: a "rounds" értéke érvénytelen (${p.rounds})`);
    }
    const blocks = p.blocks || {};
    for (const bk of PROGRAM_BLOCK_KEYS) {
      const items = blocks[bk];
      if (items == null) continue;
      if (!Array.isArray(items)) {
        errors.push(`${where}.blocks.${bk}: nem tömb`);
        continue;
      }
      items.forEach((item, i) => {
        const at = `${where}.blocks.${bk}[${i}]`;
        if (!isPlainObject(item) || !item.exerciseId) {
          errors.push(`${at}: hiányzik az "exerciseId"`);
          return;
        }
        if (!exercises[item.exerciseId]) {
          errors.push(`${at}: ismeretlen gyakorlat "${item.exerciseId}"`);
        }
        if (item.quickRest != null && typeof item.quickRest !== 'boolean') {
          errors.push(`${at}.quickRest: logikai érték (true/false) kell`);
        }
        const posInt = (v) => Number.isInteger(v) && v > 0;
        if (item.durationOverride != null && !posInt(item.durationOverride)) {
          errors.push(`${at}.durationOverride: pozitív egész szám (mp) kell`);
        }
        if (item.variantDurations != null) {
          if (!isPlainObject(item.variantDurations)) {
            errors.push(`${at}.variantDurations: nem objektum`);
          } else {
            if (bk !== 'main') {
              warnings.push(`${at}: "variantDurations" csak a "main" blokkban értelmezett`);
            }
            const vlist = Array.isArray(item.variants) ? item.variants : [];
            for (const [vid, sec] of Object.entries(item.variantDurations)) {
              if (!posInt(sec)) {
                errors.push(`${at}.variantDurations.${vid}: pozitív egész szám (mp) kell`);
              }
              if (!vlist.includes(vid)) {
                warnings.push(`${at}.variantDurations.${vid}: a gyakorlat nem szerepel a "variants" között`);
              }
            }
          }
        }
        if (item.swapSides != null) {
          if (typeof item.swapSides !== 'boolean') {
            errors.push(`${at}.swapSides: logikai érték (true/false) kell`);
          } else if (item.swapSides && exercises[item.exerciseId] && !exercises[item.exerciseId].sided) {
            warnings.push(`${at}: "swapSides" csak bal/jobb (sided) gyakorlatnál értelmezett`);
          }
        }
        if (item.randomOrder != null) {
          if (typeof item.randomOrder !== 'boolean') {
            errors.push(`${at}.randomOrder: logikai érték (true/false) kell`);
          } else if (item.randomOrder && (bk !== 'main' || !Array.isArray(item.variants) || !item.variants.length)) {
            warnings.push(`${at}: "randomOrder" csak kör-variánsos "main" elemen értelmezett`);
          }
        }
        if (item.variants != null) {
          if (bk !== 'main') {
            warnings.push(`${at}: "variants" csak a "main" blokkban értelmezett`);
          }
          if (!Array.isArray(item.variants)) {
            errors.push(`${at}.variants: nem tömb`);
          } else {
            item.variants.forEach((vid, vi) => {
              if (!exercises[vid]) {
                errors.push(`${at}.variants[${vi}]: ismeretlen gyakorlat "${vid}"`);
              } else if (exercises[vid].sided !== exercises[item.exerciseId].sided) {
                errors.push(`${at}.variants[${vi}]: "${vid}" oldalisága (sided) eltér az alapgyakorlatétól – a lépésszám köröttől függővé válna`);
              }
            });
          }
        }
      });
    }
  }

  return { errors, warnings };
}
