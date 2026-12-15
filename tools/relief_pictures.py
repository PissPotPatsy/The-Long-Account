#!/usr/bin/env python3
"""The pictures of the lie of the land: for every zone a shaded relief map and an oblique view, and the walk south's
profile. Reads the grids tools/gen_relief.js writes with --grids. New, 2026-12-14.
    node tools/gen_relief.js --grids /tmp/relief
    gcc -O3 -march=native -ffast-math -o /tmp/relief/relief_view tools/relief_view.c -lm
    python3 tools/relief_pictures.py /tmp/relief out_dir [z1 z2 ...]
"""
import json, math, os, subprocess, sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

G, OUT = sys.argv[1], sys.argv[2]
META = json.load(open(os.path.join(G, 'meta.json')))
ONLY = sys.argv[3:] or list(META)
os.makedirs(OUT, exist_ok=True)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'; FONTB = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'; FONTS = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
f = lambda p, s: ImageFont.truetype(p, s)

def hexc(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32)
RAMPS = {   # low to high: ash-dulled ground, as the look rules have it (black is the base; colour is earned)
  'land': [(0, '#2c3529'), (0.16, '#434b33'), (0.34, '#5f5b3d'), (0.52, '#76664a'), (0.7, '#857a69'), (0.86, '#a29d92'), (1, '#d6d3cb')],
  'sand': [(0, '#4b4a32'), (0.2, '#7a6a45'), (0.45, '#a38858'), (0.7, '#b89d6c'), (1, '#d8c394')],
  'cold': [(0, '#5e6a6c'), (0.3, '#7d8887'), (0.6, '#a3aba8'), (0.85, '#c9cecb'), (1, '#e9ece9')]}
RAMP_OF = {'z8c': 'sand', 'z14': 'cold', 'z11': 'land'}
WATER = (hexc('#5e7782'), hexc('#1f3440'))   # shallow, deep
ICE = (hexc('#c9d6dc'), hexc('#9fb3bd')); ICY = ('z14',)
INK = (28, 24, 20)

def ramp(t, name):
    st = RAMPS[name]; out = np.zeros(t.shape + (3,), np.float32)
    for (a, ca), (b, cb) in zip(st, st[1:]):
        m = (t >= a) & (t <= b); k = ((t - a) / (b - a))[m][:, None]; out[m] = hexc(ca) * (1 - k) + hexc(cb) * k
    return out

def tint(z, m, h, t, cell):
    rng = max(m['range']['high'] - m['range']['low'], 1)
    k = 1 if z in ('z14', 'z8c') else min(1, 0.55 + rng / 900)      # white is for the heights: a low zone stops at brown-grey
    col = ramp(t * k, RAMP_OF.get(z, 'land'))
    gy, gx = np.gradient(h, cell); slope = np.sqrt(gx * gx + gy * gy)
    rock = np.clip((slope - 0.45) / 0.5, 0, 1)[..., None]      # bare rock where the ground is steeper than about 1 in 2
    col = col * (1 - rock) + hexc('#6d6a64') * rock
    still = m['fen'] if m['fen'] is not None else (m['sea'] if m['sea'] is not None else None)
    if still is not None:      # reed and wet ground just above the water line
        reed = np.clip(1 - (h - still) / (1.4 if m['fen'] is not None else 0.8), 0, 1)[..., None] * (h >= still)[..., None]
        col = col * (1 - reed * 0.8) + hexc('#7a7044' if m['fen'] is not None else '#8a8068') * reed * 0.8
    yy, xx = np.mgrid[0:h.shape[0], 0:h.shape[1]]
    patch = (np.sin(xx * 0.091 + np.sin(yy * 0.053) * 2.1) * np.cos(yy * 0.077 + np.sin(xx * 0.047) * 1.7))[..., None]
    return col * (1 + 0.05 * patch)

def nice(v):
    for s in (0.25, 0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100):
        if v <= s: return s
    return 100

def shade(h, cell, exag):
    gy, gx = np.gradient(h * exag, cell)
    out = 0
    for az, w in ((315, 0.6), (270, 0.2), (0, 0.2)):   # light from the north-west, softened from west and north
        a, al = math.radians(az), math.radians(42)
        lx, ly, lz = math.cos(al) * math.sin(a), -math.cos(al) * math.cos(a), math.sin(al)
        n = np.sqrt(gx * gx + gy * gy + 1); out = out + w * np.clip((-gx * lx - gy * ly + lz) / n, 0, 1)
    return out

def zone(z):
    m = META[z]; nx, ny, step = m['grid']['nx'], m['grid']['ny'], m['grid']['step']
    h = np.fromfile(os.path.join(G, z + '.h.bin'), np.float32).reshape(ny, nx); w = np.fromfile(os.path.join(G, z + '.w.bin'), np.float32).reshape(ny, nx)
    W, H = m['frame']['w'], m['frame']['h']; lo, hi = m['range']['low'], m['range']['high']
    land = np.isnan(w)
    lo_land = float(np.percentile(h[land], 0.5)) if land.any() else lo; hi_land = float(h[land].max()) if land.any() else hi
    rng = max(hi_land - lo_land, 1)
    exag = float(np.clip(0.11 * max(W, H) / rng, 1, 14))      # shading only; said on the map
    # ---- the map, at about 1300 px on its long side
    S = 1300 / max(W, H); Wp, Hp = int(W * S), int(H * S)
    hp = cv2.resize(h, (Wp, Hp), interpolation=cv2.INTER_CUBIC); wp = cv2.resize(np.nan_to_num(w, nan=-9999), (Wp, Hp), interpolation=cv2.INTER_NEAREST)
    wet = wp > hp + 0.01
    cell = 1 / S
    sh = shade(hp, cell, exag)
    t = np.clip((hp - lo_land) / rng, 0, 1)
    col = tint(z, m, hp, t, cell)
    col = col * (0.42 + 0.78 * sh[..., None])
    depth = np.clip((wp - hp) / max(2.5, rng * 0.05), 0, 1)[..., None]
    WA = ICE if z in ICY else WATER
    wcol = WA[0] * (1 - depth) + WA[1] * depth
    col = np.where(wet[..., None], wcol, col)
    ci = nice(rng / 24); q = np.floor(hp / ci)
    edge = (q != np.roll(q, 1, 0)) | (q != np.roll(q, 1, 1))
    idx = edge & ((np.floor(hp / (ci * 5)) != np.roll(np.floor(hp / (ci * 5)), 1, 0)) | (np.floor(hp / (ci * 5)) != np.roll(np.floor(hp / (ci * 5)), 1, 1)))
    edge[0, :] = edge[:, 0] = False; idx[0, :] = idx[:, 0] = False
    col[edge & ~wet] *= 0.8; col[idx & ~wet] *= 0.72
    shore = wet ^ cv2.erode(wet.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    col[shore] = hexc('#cfd8d6') * 0.75
    img = Image.fromarray(np.clip(col, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(img)
    for r in m['routes']:
        pts = [(x * S, y * S) for x, y in r['pts']]
        if r['k'] == 'road': d.line(pts, fill=(226, 214, 186), width=3, joint='curve')
        elif r['k'] == 'listen': dash(d, pts, (150, 188, 200), 2, 4, 5)
        else: dash(d, pts, (206, 192, 160), 2, 7, 5)
    fn, fb = f(FONTS, 11), f(FONTB, 12)
    for p in m['places']:
        x, y = p['at'][0] * S, p['at'][1] * S; big = p['kind'] in ('Great complex', 'Atlas place', 'Threshold'); r = 4 if p['kind'] == 'Great complex' else 2.6 if big else 1.8
        d.ellipse([x - r, y - r, x + r, y + r], fill=(250, 238, 210) if big else (210, 200, 180), outline=INK)
        lab = str(p['n']); halo(d, (x + 4, y - 7), lab, fn, (245, 238, 222))
    # the frame round it
    pad, side = 18, 300
    F = Image.new('RGB', (Wp + side + pad * 3, max(Hp, 760) + pad * 2 + 56), (24, 22, 20)); F.paste(img, (pad, pad + 56))
    D = ImageDraw.Draw(F)
    D.text((pad, 14), m['name'], font=f(FONTB, 22), fill=(236, 226, 204))
    D.text((pad, 42), f"{W} x {H} m as the zone sheet draws it. North up. Heights in metres above the sea.", font=f(FONT, 12), fill=(170, 160, 140))
    X0 = Wp + pad * 2; Y = pad + 56
    D.text((X0, Y), 'Height', font=fb, fill=(236, 226, 204)); Y += 20
    kk = 1 if z in ('z14', 'z8c') else min(1, 0.55 + max(hi - lo, 1) / 900)
    bar = ramp(np.linspace(1, 0, 220)[:, None].repeat(26, 1) * kk, RAMP_OF.get(z, 'land'))
    F.paste(Image.fromarray(bar.astype(np.uint8)), (X0, Y)); D.rectangle([X0, Y, X0 + 26, Y + 220], outline=(90, 84, 76))
    for k in range(5):
        v = hi_land - (hi_land - lo_land) * k / 4; D.text((X0 + 34, Y + k * 55 - 7), f"{v:.0f} m" if rng > 20 else f"{v:.1f} m", font=fn, fill=(220, 210, 190))
    Y += 236
    D.rectangle([X0, Y, X0 + 26, Y + 14], fill=tuple(int(c) for c in (ICE if z in ICY else WATER)[0]), outline=(90, 84, 76)); D.text((X0 + 34, Y), ('ice' if z in ICY else 'water') + (f" (the sea, 0 m)" if m['sea'] is not None else f" (standing, {m['fen']} m)" if m['fen'] is not None else ''), font=fn, fill=(220, 210, 190)); Y += 22
    D.line([(X0, Y + 7), (X0 + 26, Y + 7)], fill=(226, 214, 186), width=3); D.text((X0 + 34, Y), 'road', font=fn, fill=(220, 210, 190)); Y += 18
    dash(D, [(X0, Y + 7), (X0 + 26, Y + 7)], (206, 192, 160), 2, 7, 5); D.text((X0 + 34, Y), 'track', font=fn, fill=(220, 210, 190)); Y += 18
    dash(D, [(X0, Y + 7), (X0 + 26, Y + 7)], (150, 188, 200), 2, 4, 5); D.text((X0 + 34, Y), "listeners' or punt way", font=fn, fill=(220, 210, 190)); Y += 24
    D.text((X0, Y), f"Contours every {ci:g} m,", font=fn, fill=(200, 190, 170)); Y += 15
    D.text((X0, Y), f"bold every {ci * 5:g} m.", font=fn, fill=(200, 190, 170)); Y += 15
    D.text((X0, Y), f"Shading steepened x{exag:.0f}.", font=fn, fill=(200, 190, 170)); Y += 24
    D.text((X0, Y), f"Lowest {lo:.1f} m", font=fn, fill=(200, 190, 170)); Y += 15
    D.text((X0, Y), f"Highest {hi:.1f} m", font=fn, fill=(200, 190, 170)); Y += 24
    sb = nice(W / 5 / 50) * 50 if W > 600 else 50; D.line([(X0, Y + 6), (X0 + sb * S, Y + 6)], fill=(230, 220, 200), width=3)
    D.text((X0, Y + 12), f"{sb:g} m", font=fn, fill=(200, 190, 170)); Y += 34
    D.text((X0, Y), 'Numbers are the places', font=fn, fill=(200, 190, 170)); Y += 15
    D.text((X0, Y), "of the zone's table.", font=fn, fill=(200, 190, 170)); Y += 24
    for L in m['lakes'][:8]:
        D.text((X0, Y), f"{L['name']}: {L['level']} m"[:44], font=fn, fill=(160, 190, 200)); Y += 15
    F.save(os.path.join(OUT, z + '-map.jpg'), quality=88)
    # ---- the oblique view, from the south, looking north
    gcol = tint(z, m, h, np.clip((h - lo_land) / rng, 0, 1), step) * (0.42 + 0.78 * shade(h, step, exag)[..., None])
    gw = ~np.isnan(w) & (np.nan_to_num(w, nan=-9999) > h + 0.01); gd = np.clip((np.nan_to_num(w) - h) / max(2.5, rng * 0.05), 0, 1)[..., None]
    WA = ICE if z in ICY else WATER
    gcol = np.where(gw[..., None], WA[0] * (1 - gd) + WA[1] * gd, gcol)
    hv = np.where(gw, np.nan_to_num(w), h)
    vex = float(np.clip(0.16 * max(W, H) / rng, 1, 5))
    hv = ((hv - lo_land) / step * vex).astype(np.float32)
    hv.tofile(os.path.join(G, z + '.v.f32')); np.clip(gcol, 0, 255).astype(np.uint8).tofile(os.path.join(G, z + '.v.rgb'))
    VW, VH = 1400, 720
    yaw = 0.45; R = math.hypot(nx, ny) * 0.75; back = 1.7 * R; sc = VW; tilt = 0.42
    cx, cy = nx / 2 - math.sin(yaw) * back, ny / 2 + math.cos(yaw) * back
    hmed = float(np.percentile(hv, 50)); camh = max(hmed + tilt * back, float(hv.max()) + 0.05 * R); hz = 0.5 * VH - (camh - hmed) / back * sc
    subprocess.run([os.path.join(G, 'relief_view'), str(nx), str(ny), os.path.join(G, z + '.v.f32'), os.path.join(G, z + '.v.rgb'), os.path.join(G, z + '.v.ppm'), str(VW), str(VH),
                    str(cx), str(cy), str(camh), str(hz / VH), str(sc), '1', str(back + R), '96', '92', '86', str(yaw), str(float(hv.min()) - 0.05 * R)], check=True)
    V = Image.open(os.path.join(G, z + '.v.ppm')); VD = ImageDraw.Draw(V)
    VD.text((16, 12), m['name'] + ': from the south-west', font=f(FONTB, 20), fill=(236, 226, 204))
    VD.text((16, 38), f"Heights drawn x{vex:.1f} so the ground reads at this distance.", font=f(FONT, 12), fill=(190, 180, 160))
    V.convert('RGB').save(os.path.join(OUT, z + '-view.jpg'), quality=86)
    return dict(zone=z, exag=exag, vex=vex, ci=ci)

def dash(d, pts, fill, width, on, off):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        L = math.hypot(x1 - x0, y1 - y0); n = int(L // (on + off)) + 1
        for i in range(n):
            a, b = i * (on + off) / max(L, 1e-6), min(1, (i * (on + off) + on) / max(L, 1e-6))
            if a >= 1: break
            d.line([(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a), (x0 + (x1 - x0) * b, y0 + (y1 - y0) * b)], fill=fill, width=width)

def halo(d, xy, s, font, fill):
    x, y = xy
    for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)): d.text((x + dx, y + dy), s, font=font, fill=(20, 18, 16))
    d.text(xy, s, font=font, fill=fill)

if __name__ == '__main__':
    for z in ONLY:
        print(zone(z))
