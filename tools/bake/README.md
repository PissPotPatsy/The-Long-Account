# The bake workshop

A Godot 4.6 project that makes pictures for the game: each creature is built here as a 3D figure of simple
solids with its own poses, and photographed from the side into the game's sprite-sheet layout (16 columns by 8
rows, 116 frames: idle 16, ready 16, walk 22, attack 20, hurt 18, fall 24; 1.5 cm to the pixel, facing right,
the feet 10 px above a frame's foot and 4 px left of its middle, as `game/js/art.js` and `region.js` expect).
`post.py` then gives the frames the game's own drawn look: five tones with the 2 by 2 dither and the dark
1-pixel outline of `art.js`. The game loads the result from `game/art/baked/` as a plain PNG. No build step:
the PNG is committed.

    GODOT=/path/to/Godot_v4.6.2 tools/bake/bake.sh gravenback

Needs a display (xvfb-run) and Vulkan (mesa's lavapipe works on a machine with no graphics card).
