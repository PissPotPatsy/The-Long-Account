#!/usr/bin/env python3
"""Give baked frames the game's drawn look, then lay them out as the game's sheet.

usage: post.py <frames_dir> <out.png>

What art.js does to a figure, done here to a photograph of one:
  - hard edges: a pixel is either the figure or nothing (alpha at one half);
  - five tones: each pixel's brightness is stepped to one of five levels, its hue kept, with the same 2 by 2
    ordered dither art.js uses on its fine grid (DITH = -0.1, 0.035, 0.1, -0.035);
  - the dark outline: every empty pixel beside the figure, up, down, left or right, is #101116.
Frames are laid 16 to a row, 8 rows, in the order bake.gd wrote them.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

COLS, ROWS = 16, 8
DITH = np.array([[-0.1, 0.035], [0.1, -0.035]])
OUTLINE = np.array([0x10, 0x11, 0x16], dtype=np.uint8)


def look(im: Image.Image) -> np.ndarray:
    a = np.asarray(im.convert("RGBA")).astype(np.float32) / 255.0
    rgb, alpha = a[..., :3], a[..., 3]
    solid = alpha >= 0.5
    rgb = np.where(alpha[..., None] > 0, rgb / np.maximum(alpha[..., None], 1e-4), 0)      # undo the premultiplied edge
    lum = rgb @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
    h, w = lum.shape
    d = np.tile(DITH, (h // 2 + 1, w // 2 + 1))[:h, :w]
    lvl = np.clip(np.floor(lum * 5.0 + 0.5 + d * 1.6), 0, 5) / 5.0      # five steps with the fine grid's dither
    lvl = np.maximum(lvl, 0.12)
    out = np.clip(rgb * (lvl / np.maximum(lum, 1e-3))[..., None], 0, 1)
    px = np.zeros((h, w, 4), dtype=np.uint8)
    px[..., :3] = (out * 255).astype(np.uint8)
    px[..., 3] = np.where(solid, 255, 0)
    near = np.zeros_like(solid)
    near[1:, :] |= solid[:-1, :]
    near[:-1, :] |= solid[1:, :]
    near[:, 1:] |= solid[:, :-1]
    near[:, :-1] |= solid[:, 1:]
    edge = near & ~solid
    px[edge, :3] = OUTLINE
    px[edge, 3] = 255
    return px


def main() -> None:
    src, dst = Path(sys.argv[1]), Path(sys.argv[2])
    meta = json.loads((src / "meta.json").read_text())
    fw, fh, n = meta["fw"], meta["fh"], meta["frames"]
    sheet = np.zeros((fh * ROWS, fw * COLS, 4), dtype=np.uint8)
    for i in range(n):
        f = look(Image.open(src / f"f{i:03d}.png"))
        r, c = divmod(i, COLS)
        sheet[r * fh:(r + 1) * fh, c * fw:(c + 1) * fw] = f
    Image.fromarray(sheet, "RGBA").save(dst)
    (dst.with_suffix(".json")).write_text(json.dumps({"fw": fw, "fh": fh, "frames": n, "stride": meta.get("stride")}) + "\n")
    print(f"sheet {dst} {fw}x{fh} x{n}")


if __name__ == "__main__":
    main()
