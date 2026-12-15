# Bakes the game's head from MakeHuman's base mesh and targets (CC0 since September 2020; see NOTICE.md). Run once, by hand:
#   python3 tools/bake_head.py /path/to/makehuman/makehuman/data
# It writes game/js/head-mesh.js: the head cut from the base mesh just under the chin, the two eyes' centres, and the targets that
# shape a face (sex and age, the head's form, nose, mouth, chin, cheeks, eyes, brow, forehead, ears), each kept only where it moves the head.
# The three ethnic targets are always mixed in equal thirds, so a face is never shaped by a people; who someone is comes from their own entry.
import sys, os, base64, json
import numpy as np

D = sys.argv[1].rstrip('/') + '/'
V, F, grp, G = [], [], None, {}
for line in open(D + '3dobjs/base.obj'):
    if line.startswith('v '): V.append([float(x) for x in line.split()[1:4]])
    elif line.startswith('g '): grp = line.split()[1]
    elif line.startswith('f '): G.setdefault(grp, []).append([int(t.split('/')[0]) - 1 for t in line.split()[1:]])
V = np.array(V)
body = np.array(G['body'])
quads = body[(V[body][:, :, 1] > 5.8).all(1)]
eyeL = np.unique(np.array(G['helper-l-eye'])); eyeR = np.unique(np.array(G['helper-r-eye']))
keep = np.unique(np.concatenate([quads.ravel(), eyeL, eyeR]))
remap = -np.ones(len(V), int); remap[keep] = np.arange(len(keep))
tris = np.concatenate([quads[:, [0, 1, 2]], quads[:, [0, 2, 3]]])
tris = remap[tris]
nHead = len(np.unique(remap[quads.ravel()]))
C0 = np.array([0.0, 7.284, 0.57])   # the frame: x centred, y at the eyes, z at the middle of the skull's depth

def load(name):
    t = np.zeros((len(keep), 3))
    for line in open(D + 'targets/' + name + '.target'):
        if not line.strip() or line[0] == '#': continue
        q = line.split(); i = int(q[0])
        if remap[i] >= 0: t[remap[i]] += [float(q[1]), float(q[2]), float(q[3])]
    return t

T = {}
for g in ('female', 'male'):
    for a in ('baby', 'child', 'young', 'old'):
        t = load(f'macrodetails/universal-{g}-{a}-averagemuscle-averageweight')
        for e in ('african', 'asian', 'caucasian'): t += load(f'macrodetails/{e}-{g}-{a}') / 3
        # the game sets every head back on its eyes at one size, so keep only the change of shape: take off the best whole-head
        # scale and shift (the age targets shrink the whole body and would otherwise drown the face's change in rounding)
        B0 = V[keep]; B1 = B0 + t; c0 = B0.mean(0); c1 = B1.mean(0); sg = np.sqrt(((B1 - c1) ** 2).sum() / ((B0 - c0) ** 2).sum())
        T[f'{g}-{a}'] = (B1 - c1) / sg + c0 - B0
DETAIL = ['head/head-age-decr', 'head/head-age-incr', 'head/head-fat-decr', 'head/head-fat-incr', 'head/head-oval', 'head/head-round', 'head/head-square',
  'head/head-triangular', 'head/head-invertedtriangular', 'head/head-diamond', 'head/head-rectangular', 'head/head-scale-horiz-decr', 'head/head-scale-horiz-incr',
  'head/head-scale-vert-decr', 'head/head-scale-vert-incr', 'head/head-back-scale-depth-incr',
  'nose/nose-scale-vert-decr', 'nose/nose-scale-vert-incr', 'nose/nose-scale-horiz-decr', 'nose/nose-scale-horiz-incr', 'nose/nose-scale-depth-decr', 'nose/nose-scale-depth-incr',
  'nose/nose-hump-decr', 'nose/nose-hump-incr', 'nose/nose-point-width-decr', 'nose/nose-point-width-incr', 'nose/nose-nostrils-width-decr', 'nose/nose-nostrils-width-incr',
  'nose/nose-curve-concave', 'nose/nose-curve-convex', 'nose/nose-greek-incr', 'nose/nose-flaring-incr', 'nose/nose-point-up', 'nose/nose-point-down', 'nose/nose-compression-compress',
  'mouth/mouth-scale-horiz-decr', 'mouth/mouth-scale-horiz-incr', 'mouth/mouth-upperlip-volume-decr', 'mouth/mouth-upperlip-volume-incr', 'mouth/mouth-lowerlip-volume-decr',
  'mouth/mouth-lowerlip-volume-incr', 'mouth/mouth-angles-down', 'mouth/mouth-angles-up', 'mouth/mouth-laugh-lines-in', 'mouth/mouth-laugh-lines-out', 'mouth/mouth-trans-up', 'mouth/mouth-trans-down',
  'chin/chin-prominent-decr', 'chin/chin-prominent-incr', 'chin/chin-width-decr', 'chin/chin-width-incr', 'chin/chin-height-decr', 'chin/chin-height-incr', 'chin/chin-bones-decr', 'chin/chin-bones-incr',
  'chin/chin-cleft-incr', 'chin/chin-prognathism-incr', 'chin/chin-jaw-drop-incr',
  'forehead/forehead-scale-vert-decr', 'forehead/forehead-scale-vert-incr', 'forehead/forehead-trans-backward', 'forehead/forehead-trans-forward', 'forehead/forehead-temple-decr', 'forehead/forehead-temple-incr',
  'eyebrows/eyebrows-trans-forward', 'eyebrows/eyebrows-trans-backward', 'eyebrows/eyebrows-angle-up', 'eyebrows/eyebrows-angle-down']
for n in DETAIL: T[n.split('/')[1]] = load(n)
PAIRS = ['cheek-bones-decr', 'cheek-bones-incr', 'cheek-volume-decr', 'cheek-volume-incr', 'cheek-inner-decr', 'cheek-inner-incr', 'eye-scale-decr', 'eye-scale-incr',
  'eye-trans-in', 'eye-trans-out', 'eye-trans-up', 'eye-trans-down', 'eye-bag-incr', 'eye-height2-decr', 'eye-height2-incr', 'eye-eyefold-angle-up', 'eye-eyefold-angle-down', 'eye-epicanthus-in',
  'ear-scale-decr', 'ear-scale-incr', 'ear-flap-incr', 'ear-wing-incr', 'ear-lobe-incr', 'ear-shape-pointed', 'ear-shape-round']
FOLDER = {'cheek': 'cheek', 'eye': 'eyes', 'ear': 'ears'}
for n in PAIRS: f = FOLDER[n.split('-')[0]]; T[n] = load(f'{f}/l-{n}') + load(f'{f}/r-{n}')

# where the brows lie on the skin: an inner and an outer point over each eye, the front-most vertex there
Bp = V[keep]; brows = []
for sx in (1, -1):
    for bx, by in ((0.17, 7.43), (0.46, 7.41)):
        c = np.nonzero((np.abs(Bp[:, 0] - sx * bx) < 0.05) & (np.abs(Bp[:, 1] - by) < 0.025) & (np.arange(len(keep)) < len(keep)) )[0]
        c = c[np.isin(keep[c], quads.ravel())]; brows.append(int(c[Bp[c, 2].argmax()]))
Q = 8000.0   # positions in units of 1/8000 of a MakeHuman unit (about 0.012 mm on a man)
def b64(a): return base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
out = {'n': int(len(keep)), 'head': int(nHead), 'q': Q, 'c0': C0.tolist(), 'pos': b64(np.round((V[keep] - C0) * Q).astype('<i2')), 'tri': b64(tris.astype('<u2')),
  'eyeL': b64(remap[eyeL].astype('<u2')), 'eyeR': b64(remap[eyeR].astype('<u2')), 'brows': brows, 't': {}}
for name, t in T.items():
    idx = np.nonzero(np.abs(t).max(1) > 4e-4)[0]
    if not len(idx): continue
    m = float(np.abs(t[idx]).max()); k = m / 127.0   # each target in bytes, scaled to its own largest move
    q = np.round(t / k).astype('<i1')
    if len(idx) > len(keep) * 0.45: out['t'][name] = [None, b64(q), k]   # moves most of the head: every vertex, no index
    else: out['t'][name] = [b64(idx.astype('<u2')), b64(q[idx]), k]
src = '// Built by tools/bake_head.py from MakeHuman\'s base mesh and targets (CC0; see NOTICE.md). Do not edit by hand.\nexport const HEAD = ' + json.dumps(out, separators=(',', ':')) + ';\n'
open(os.path.join(os.path.dirname(__file__), '..', 'game', 'js', 'head-mesh.js'), 'w').write(src)
print('vertices', len(keep), 'head', nHead, 'triangles', len(tris), 'targets', len(out['t']), 'bytes', len(src))
