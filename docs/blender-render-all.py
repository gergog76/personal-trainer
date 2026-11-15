#!/usr/bin/env python3
"""Egy mappa összes .blend fájljának renderelése + animált WebP készítése, egy lépésben.

Használat (Mac, Terminálban):

    python3 blender-render-all.py ~/Downloads/renderek

Opciók:
    --blender PATH   a Blender programfájlja
                     (alapértelmezés: /Applications/Blender.app/Contents/MacOS/Blender)
    --out DIR        ide gyűjti a kész .webp fájlokat (alapértelmezés: <mappa>/webp)
    --force          akkor is újrarenderel, ha a .webp már megvan

Minden <gyakorlat>_render.blend fájlra:
  1. Blender háttérben megnyitja, és lerendereli az animációt (Render > Render Animation),
     a képkockák a fájl melletti render/<név>/ mappába kerülnek;
  2. lefuttatja a fájlba töltött make_webp.py szöveget, ami a képkockákból animált WebP-t fűz;
  3. a kész .webp-t bemásolja az --out mappába.

A szkript kétféleképp fut: kívülről (python3) ez a vezérlő, a Blenderen belül (-b ... --python)
ugyanez a fájl végzi az egy fájlra eső munkát.
"""
import os, sys, glob, shutil, subprocess, time

DEFAULT_BLENDER = '/Applications/Blender.app/Contents/MacOS/Blender'


def inside_blender():
    """A Blenderen belül fut: render + make_webp, a kész fájl útját kiírja."""
    import bpy
    scn = bpy.context.scene
    # a fájlok Windowson készültek: a kimeneti útvonalban "\" van, ami Macen a fájlnév része lenne
    scn.render.filepath = scn.render.filepath.replace('\\', '/')
    print('RENDER_START', bpy.data.filepath, scn.frame_start, scn.frame_end, flush=True)
    bpy.ops.render.render(animation=True)
    if 'make_webp.py' not in bpy.data.texts:
        print('RENDER_ERROR nincs make_webp.py a fajlban', flush=True)
        return
    ns = {'__name__': 'make_webp_module'}
    exec(bpy.data.texts['make_webp.py'].as_string(), ns)
    out, n, size = ns['make_animated_webp'](scn)
    print('RENDER_WEBP\t%s\t%d\t%d' % (out, n, size), flush=True)


def main():
    import argparse
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('folder')
    ap.add_argument('--blender', default=DEFAULT_BLENDER)
    ap.add_argument('--out')
    ap.add_argument('--force', action='store_true')
    a = ap.parse_args()

    folder = os.path.abspath(os.path.expanduser(a.folder))
    out_dir = os.path.abspath(os.path.expanduser(a.out)) if a.out else os.path.join(folder, 'webp')
    os.makedirs(out_dir, exist_ok=True)
    if not os.path.exists(a.blender):
        sys.exit('Nem találom a Blendert itt: %s  (add meg: --blender ...)' % a.blender)

    files = sorted(glob.glob(os.path.join(folder, '*.blend')))
    if not files:
        sys.exit('Nincs .blend fájl ebben a mappában: %s' % folder)
    print('%d fájl, kimenet: %s\n' % (len(files), out_dir))

    done, failed = [], []
    for i, f in enumerate(files, 1):
        name = os.path.basename(f)
        print('[%d/%d] %s' % (i, len(files), name), flush=True)
        marker = os.path.join(out_dir, '.kesz', name + '.txt')
        if os.path.exists(marker) and not a.force:
            print('   kihagyva (már kész; újrarendereléshez: --force)')
            continue
        t0 = time.time()
        p = subprocess.run([a.blender, '-b', f, '--python', os.path.abspath(__file__)],
                           stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        webp = None
        for line in p.stdout.splitlines():
            if line.startswith('RENDER_WEBP\t'):
                webp = line.split('\t')[1]          # az útvonalban lehet szóköz (pl. Google Drive mappa)
            elif line.startswith('RENDER_ERROR'):
                print('   ' + line)
        if webp and os.path.exists(webp):
            dst = os.path.join(out_dir, os.path.basename(webp))
            shutil.copy2(webp, dst)
            os.makedirs(os.path.dirname(marker), exist_ok=True)
            open(marker, 'w').write(os.path.basename(dst) + '\n')
            mb = os.path.getsize(dst)/1e6
            print('   kész: %s  (%.1f MB, %.0f s)' % (os.path.basename(dst), mb, time.time() - t0), flush=True)
            done.append(name)
        else:
            print('   HIBA (kilépési kód %s). A Blender utolsó sorai:' % p.returncode)
            for line in p.stdout.splitlines()[-15:]:
                print('      ' + line)
            failed.append(name)

    print('\nKész: %d, hibás: %d' % (len(done), len(failed)))
    for n in failed:
        print('  hibás: ' + n)


if __name__ == '__main__':
    try:
        import bpy  # noqa: F401  - csak a Blenderen belül létezik
        inside_blender()
    except ImportError:
        main()
