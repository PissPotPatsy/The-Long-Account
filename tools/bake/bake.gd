extends SceneTree
# Photographs one creature's 116 frames into separate PNGs, in the game's sheet order.
# usage: godot --path tools/bake --script res://bake.gd -- <creature> <out_dir>
# The camera: orthographic, 1.5 cm to the pixel, looking at the creature's right side from 12 degrees above (new),
# so the ridge of its back shows; the creature faces +x (screen right). Its feet stand 10 px above the frame's foot
# and 4 px left of its middle, which is where region.js puts a figure on its card.
const PX := 0.015
const ANIM := [["idle", 16], ["ready", 16], ["walk", 22], ["attack", 20], ["hurt", 18], ["fall", 24]]

func _init() -> void:
	var args := OS.get_cmdline_user_args()
	var who: String = args[0]
	var out: String = args[1]
	DirAccess.make_dir_recursive_absolute(out)
	var C: Variant = load("res://creatures/%s.gd" % who).new()
	var vp := SubViewport.new()
	vp.size = Vector2i(C.FW, C.FH)
	vp.transparent_bg = true
	vp.msaa_3d = Viewport.MSAA_DISABLED
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	vp.own_world_3d = true
	get_root().add_child(vp)
	var stage := Node3D.new()
	vp.add_child(stage)
	var env := WorldEnvironment.new()
	env.environment = Environment.new()
	env.environment.background_mode = Environment.BG_CLEAR_COLOR
	env.environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.environment.ambient_light_color = Color(0.62, 0.62, 0.66)
	env.environment.ambient_light_energy = 0.55
	env.environment.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	stage.add_child(env)
	var key := DirectionalLight3D.new()     # the game's light: from the upper left, a little in front (art.js LX, LY)
	stage.add_child(key)
	key.look_at_from_position(Vector3(-0.62, 0.78, 0.45), Vector3.ZERO)
	key.light_energy = 1.25
	key.light_color = Color(1.0, 0.95, 0.86)
	key.shadow_enabled = true
	var cam := Camera3D.new()
	stage.add_child(cam)
	cam.projection = Camera3D.PROJECTION_ORTHOGONAL
	cam.size = C.FH * PX
	cam.keep_aspect = Camera3D.KEEP_HEIGHT
	var th := deg_to_rad(12.0)
	var fwd := Vector3(0, -sin(th), -cos(th))
	var up := Vector3(0, cos(th), -sin(th))
	var centre: Vector3 = Vector3(4 * PX, 0, 0) + up * ((C.FH / 2.0 - 10.0) * PX)
	cam.look_at_from_position(centre - fwd * 20.0, centre, up)
	cam.far = 60.0
	var body: Node3D = C.build()
	stage.add_child(body)
	var i := 0
	for a in ANIM:
		var n: int = a[1]
		for k in n:
			var t := float(k) / n if a[0] in ["idle", "ready", "walk"] else float(k) / (n - 1)
			C.pose(a[0], t)
			await RenderingServer.frame_post_draw
			await RenderingServer.frame_post_draw
			var img := vp.get_texture().get_image()
			img.save_png("%s/f%03d.png" % [out, i])
			i += 1
	var meta := FileAccess.open(out + "/meta.json", FileAccess.WRITE)
	meta.store_string(JSON.stringify({"fw": C.FW, "fh": C.FH, "frames": i, "stride": C.STRIDE}))
	meta.close()
	print("baked %d frames of %s at %dx%d" % [i, who, C.FW, C.FH])
	quit()
