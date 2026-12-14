#!/bin/bash
# bake.sh <creature>: photograph its 116 frames in Godot, then give them the game's drawn look
set -e
cd "$(dirname "$0")"; C=$1; OUT=../../game/art/baked; mkdir -p "$OUT" /tmp/bake-$C
xvfb-run -a -s "-screen 0 1280x720x24" "$GODOT" --path . --rendering-method forward_plus --script res://bake.gd -- "$C" /tmp/bake-$C 2>&1 | grep -v "ALSA\|audio\|^$\|at: \|snd_" || true
python3 post.py /tmp/bake-$C "$OUT/$C.png"
