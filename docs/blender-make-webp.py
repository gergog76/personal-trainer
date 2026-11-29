# Animált WebP készítése a renderelt WebP képkockákból – csak Blender kell hozzá.
#
# Használat a render-gépen:
#   1. Render > Render Animation  (a képkockák a //render/<gyakorlat>/ mappába kerülnek)
#   2. Scripting fül > ez a szöveg (make_webp.py) > Run Script (Alt+P)
#   Eredmény: //render/<gyakorlat>.webp  (végtelenítve lejátszódó animált WebP)
#
# A Blender magától csak egyes WebP képeket tud menteni; ez a szkript a kész képkockákat
# (azok tömörített adatát változtatás nélkül) fűzi egyetlen animált WebP fájlba.
import bpy, os, struct


def _chunks(data):
    if data[:4] != b'RIFF' or data[8:12] != b'WEBP':
        raise ValueError('nem WebP fájl')
    i, out = 12, []
    while i + 8 <= len(data):
        tag = data[i:i + 4]
        n = struct.unpack('<I', data[i + 4:i + 8])[0]
        out.append((tag, data[i + 8:i + 8 + n]))
        i += 8 + n + (n & 1)
    return out


def _chunk(tag, payload):
    b = tag + struct.pack('<I', len(payload)) + payload
    return b + b'\0' if len(payload) & 1 else b


def _u24(v):
    return struct.pack('<I', v)[:3]


def make_animated_webp(scene=None, loop_count=0):
    scn = scene or bpy.context.scene
    r = scn.render
    w = r.resolution_x * r.resolution_percentage // 100
    h = r.resolution_y * r.resolution_percentage // 100
    fps = r.fps / r.fps_base
    files = [r.frame_path(frame=f) for f in range(scn.frame_start, scn.frame_end + 1)]
    missing = [f for f in files if not os.path.exists(f)]
    if missing:
        raise FileNotFoundError('%d képkocka hiányzik, pl. %s – előbb Render > Render Animation'
                                % (len(missing), missing[0]))
    frames, has_alpha, t = [], False, 0.0
    for k, f in enumerate(files):
        parts = [(tag, p) for tag, p in _chunks(open(f, 'rb').read())
                 if tag in (b'ALPH', b'VP8 ', b'VP8L')]
        has_alpha |= any(tag in (b'ALPH', b'VP8L') for tag, _ in parts)
        t_next = (k + 1) * 1000.0 / fps          # egyenletes időzítés kerekítési hiba nélkül
        dur = int(round(t_next) - round(t))
        t = t_next
        head = _u24(0) + _u24(0) + _u24(w - 1) + _u24(h - 1) + _u24(dur) + bytes([0x02])
        frames.append(_chunk(b'ANMF', head + b''.join(_chunk(tag, p) for tag, p in parts)))
    flags = 0x02 | (0x10 if has_alpha else 0)
    body = (b'WEBP'
            + _chunk(b'VP8X', bytes([flags, 0, 0, 0]) + _u24(w - 1) + _u24(h - 1))
            + _chunk(b'ANIM', bytes([255, 255, 255, 255]) + struct.pack('<H', loop_count))
            + b''.join(frames))
    out_dir = os.path.dirname(files[0])
    out = os.path.join(os.path.dirname(out_dir), os.path.basename(out_dir) + '.webp')
    with open(out, 'wb') as fh:
        fh.write(b'RIFF' + struct.pack('<I', len(body)) + body)
    return out, len(files), os.path.getsize(out)


if __name__ == '__main__':
    try:
        out, n, size = make_animated_webp()
        msg = 'Kész: %s  (%d képkocka, %.1f MB)' % (out, n, size / 1e6)
        icon = 'INFO'
    except Exception as e:
        msg, icon = 'Hiba: %s' % e, 'ERROR'
    print(msg)
    if bpy.context.window_manager.windows and not bpy.app.background:
        bpy.context.window_manager.popup_menu(
            lambda self, ctx: self.layout.label(text=msg), title='Animált WebP', icon=icon)
