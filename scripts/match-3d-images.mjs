#!/usr/bin/env node
// scripts/match-3d-images.mjs
//
// A renderelt (3D) gyakorlatképeket párosítja a gyakorlatokhoz, és a kész
// párosítás szerint beépíti őket: a fájlok az `images/` mappába kerülnek
// `<gyakorlat-id><utótag>.webp` néven, és a gyakorlat készlet-mezője beíródik
// (`--set 3d`: Luca, `image_3d`, `-3d`; `--set bence`: Bence, `image_bence`, `-bence`).
// A többi képmező és képfájl érintetlen marad.
//
// A forrásmappa (alapból `images-incoming/`) fájljai tetszőleges nevűek lehetnek:
// a név ékezet- és kötőjel-érzéketlenül a gyakorlat id-jével, nevével vagy a régi
// képfájl nevével egyezik, vagy ahhoz nagyon hasonló.
//
// Használat (a repó gyökeréből):
//   node scripts/match-3d-images.mjs                   # javaslat kiírása (nem módosít semmit)
//   node scripts/match-3d-images.mjs --write mapping.json   # a javaslat mentése átnézhető JSON-ba
//   node scripts/match-3d-images.mjs --apply mapping.json   # a (átnézett) párosítás alkalmazása
//   --dir <mappa>   a forrásmappa (alap: images-incoming)
//   --set <készlet> a célkészlet: 3d (alap) vagy bence
//
// mapping.json: { "fajl.webp": ["gyakorlat-id", ...], ... }   (üres lista = kihagyva)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EXERCISES_DIR, IMAGE_SET_DEFS, serialize } from '../lib/data-schema.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IMAGE_EXT = /\.(webp|gif|png|jpe?g)$/i;

const args = process.argv.slice(2);
const option = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const SRC_DIR = path.resolve(REPO_ROOT, option('--dir') || 'images-incoming');

// A célkészlet: '3d' (Luca, alapértelmezés) vagy 'bence'. Ez adja a mezőt és a fájlnév-utótagot.
const SET_ID = option('--set') || '3d';
const SET = IMAGE_SET_DEFS.find((d) => d.id === SET_ID && d.id !== 'classic');

// Ékezet-, kis/nagybetű- és elválasztó-érzéketlen kulcs.
export const norm = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

export function levenshtein(a, b) {
  if (a === b) return 0;
  const prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[b.length];
}

function loadExercises() {
  const dir = path.join(REPO_ROOT, EXERCISES_DIR);
  const out = {};
  for (const f of fs.readdirSync(dir).sort()) {
    if (!f.endsWith('.json')) continue;
    out[f.slice(0, -5)] = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  }
  return out;
}

// A gyakorlathoz tartozó kulcsok (ezekkel hasonlítjuk a fájlnevet).
function keysOf(id, ex) {
  const keys = new Set([norm(id), norm(ex.name)]);
  if (ex.image) keys.add(norm(path.basename(ex.image, path.extname(ex.image))));
  keys.delete('');
  return keys;
}

// Egy fájlnévhez javaslat: { kind: 'exact'|'shared'|'fuzzy'|'none', ids: [...], note }
export function suggest(stem, exercises) {
  const key = norm(stem);
  const exact = [];
  for (const [id, ex] of Object.entries(exercises)) {
    if (keysOf(id, ex).has(key)) exact.push(id);
  }
  if (exact.length === 1) return { kind: 'exact', ids: exact };
  if (exact.length > 1) {
    // Több gyakorlat osztozik a régi képen (vagy a névben): ugyanaz az új kép mindegyikhez.
    return { kind: 'shared', ids: exact, note: 'több gyakorlat osztozik ezen a néven/képen' };
  }
  // Hasonlóság: egyik kulcs a fájlnév előtagja (vagy fordítva), vagy kis szerkesztési távolság.
  const scored = [];
  for (const [id, ex] of Object.entries(exercises)) {
    let best = Infinity;
    let prefix = false;
    for (const k of keysOf(id, ex)) {
      best = Math.min(best, levenshtein(key, k) / Math.max(key.length, k.length));
      if (k.length >= 5 && key.length >= 5 && (k.startsWith(key) || key.startsWith(k))) prefix = true;
    }
    if (best <= 0.25 || prefix) scored.push({ id, score: prefix ? Math.min(best, 0.2) : best });
  }
  scored.sort((a, b) => a.score - b.score);
  if (!scored.length) return { kind: 'none', ids: [] };
  const top = scored.filter((s) => s.score <= scored[0].score + 0.05).slice(0, 4);
  return { kind: 'fuzzy', ids: top.map((s) => s.id), note: 'hasonló név – ellenőrizendő' };
}

function listSource() {
  if (!fs.existsSync(SRC_DIR)) {
    console.error(`✗ Nincs ilyen mappa: ${path.relative(REPO_ROOT, SRC_DIR)}`);
    process.exit(1);
  }
  return fs.readdirSync(SRC_DIR).filter((f) => IMAGE_EXT.test(f)).sort();
}

const kb = (n) => `${Math.round(n / 1024)} KB`;

function report() {
  const exercises = loadExercises();
  const files = listSource();
  const result = {};
  const claimed = new Map();
  let bytes = 0;
  console.log(`${files.length} kép a(z) ${path.relative(REPO_ROOT, SRC_DIR)}/ mappában, ${Object.keys(exercises).length} gyakorlat.\n`);
  for (const f of files) {
    const size = fs.statSync(path.join(SRC_DIR, f)).size;
    bytes += size;
    const sg = suggest(path.basename(f, path.extname(f)), exercises);
    result[f] = sg;
    const mark = { exact: '✓', shared: '≈', fuzzy: '?', none: '✗' }[sg.kind];
    console.log(`${mark} ${f.padEnd(52)} ${kb(size).padStart(8)}  → ${sg.ids.join(', ') || '(nincs találat)'}${sg.note ? `   [${sg.note}]` : ''}`);
    if (sg.kind === 'exact' || sg.kind === 'shared') for (const id of sg.ids) claimed.set(id, [...(claimed.get(id) || []), f]);
  }
  const dupes = [...claimed].filter(([, fs_]) => fs_.length > 1);
  for (const [id, fs_] of dupes) console.log(`! ${id}: több képhez is hozzárendelve: ${fs_.join(', ')}`);
  const without = Object.keys(exercises).filter((id) => !claimed.has(id));
  console.log(`\nÖsszméret: ${(bytes / 1048576).toFixed(1)} MB; egyértelmű: ${Object.values(result).filter((r) => r.kind === 'exact').length}, ` +
    `megosztott: ${Object.values(result).filter((r) => r.kind === 'shared').length}, ellenőrizendő: ${Object.values(result).filter((r) => r.kind === 'fuzzy').length}, ` +
    `nincs találat: ${Object.values(result).filter((r) => r.kind === 'none').length}`);
  console.log(`Ebben a mappában nincs (egyértelműen párosított) képe ${without.length} gyakorlatnak.`);
  return { exercises, result, without };
}

function apply(mappingPath) {
  const exercises = loadExercises();
  const mapping = JSON.parse(fs.readFileSync(path.resolve(REPO_ROOT, mappingPath), 'utf8'));
  const imagesDir = path.join(REPO_ROOT, 'images');
  const plan = [];
  const problems = [];
  for (const [file, ids] of Object.entries(mapping)) {
    if (!Array.isArray(ids) || !ids.length) continue;
    const src = path.join(SRC_DIR, file);
    if (!fs.existsSync(src)) { problems.push(`${file}: nincs ilyen fájl a forrásmappában`); continue; }
    for (const id of ids) if (!exercises[id]) problems.push(`${file}: ismeretlen gyakorlat "${id}"`);
    const ext = path.extname(file).toLowerCase();
    const base = ids.length === 1 ? ids[0] : norm(path.basename(file, path.extname(file)));
    plan.push({ file, src, ids, dest: `images/${base}${SET.suffix}${ext}` });
  }
  const seen = new Map();
  for (const p of plan) {
    if (seen.has(p.dest)) problems.push(`${p.file}: ugyanaz a célfájl, mint ${seen.get(p.dest)} (${p.dest})`);
    seen.set(p.dest, p.file);
    if (fs.existsSync(path.join(REPO_ROOT, p.dest))) problems.push(`${p.file}: a célfájl már létezik: ${p.dest}`);
  }
  const perExercise = new Map();
  for (const p of plan) for (const id of p.ids) perExercise.set(id, [...(perExercise.get(id) || []), p.file]);
  for (const [id, fl] of perExercise) if (fl.length > 1) problems.push(`${id}: több képhez is hozzárendelve: ${fl.join(', ')}`);
  if (problems.length) {
    console.error(`${problems.length} probléma, nem módosítottam semmit:\n  ✗ ` + problems.join('\n  ✗ '));
    process.exit(1);
  }
  fs.mkdirSync(imagesDir, { recursive: true });
  for (const p of plan) {
    fs.renameSync(p.src, path.join(REPO_ROOT, p.dest));
    for (const id of p.ids) {
      const f = path.join(REPO_ROOT, EXERCISES_DIR, `${id}.json`);
      const ex = JSON.parse(fs.readFileSync(f, 'utf8'));
      // Az új mező a többi képmező után kerül (olvashatóbb diff); a többi kép érintetlen.
      const after = 'image_3d' in ex && SET.field !== 'image_3d' ? 'image_3d' : 'image';
      const out = {};
      for (const [k, v] of Object.entries(ex)) {
        if (k === SET.field) continue;
        out[k] = v;
        if (k === after) out[SET.field] = p.dest;
      }
      if (!(SET.field in out)) out[SET.field] = p.dest;
      fs.writeFileSync(f, serialize(out));
    }
    console.log(`✓ ${p.file} → ${p.dest}  (${p.ids.join(', ')})`);
  }
  console.log(`\n${plan.length} fájl beépítve. Következő lépés: node scripts/build-data.mjs, majd commit.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!SET) {
    console.error(`✗ Ismeretlen készlet: "${SET_ID}" (lehetséges: ${IMAGE_SET_DEFS.filter((d) => d.id !== 'classic').map((d) => d.id).join(', ')})`);
    process.exit(1);
  }
  if (option('--apply')) apply(option('--apply'));
  else {
    const { result } = report();
    const out = option('--write');
    if (out) {
      const mapping = {};
      for (const [f, r] of Object.entries(result)) mapping[f] = r.kind === 'exact' || r.kind === 'shared' ? r.ids : [];
      fs.writeFileSync(path.resolve(REPO_ROOT, out), JSON.stringify(mapping, null, 2) + '\n');
      console.log(`\nMentve: ${out} (a bizonytalan fájlok listája üres – töltsd ki kézzel, vagy kérd a segítségem).`);
    }
  }
}
