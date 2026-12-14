extends RefCounted
# The gravenback (O41): a long, low, heavy animal on four thick legs, with two short grasping forelimbs folded under
# the chest, a small head on a long jaw, grey-brown hide, and a ridge of grooved pale horn plates down its back, the
# "graven" back. A kill thief and solitary hunter of Rook's Stair's lower works (lore/rooks-stair-quarry-supplement.md).
# New, all of it beyond those words: about 3.2 m from nose to tail, 1.05 m at the shoulder, the legs set upright under
# it (not sprawled), the shoulders standing higher than the hips, a short thick tail, eleven plates, each cut with
# three grooves, and every pose. Built of simple solids: the bake gives it the game's drawn look.
const FW := 256
const FH := 160
const STRIDE := 1.8      # metres to one walk cycle (new)
const BH := 0.98         # the trunk's middle above the ground (new)
const BX := -0.16        # the trunk set back, to give the heavy head room in the frame (new)

var root: Node3D
var body: Node3D
var legs := {}           # name -> [hip, knee, foot]
var arms := []           # [shoulder, elbow, hand] near and far
var neck: Node3D
var jaw: Node3D
var tail := []

var hide_m: StandardMaterial3D
var belly_m: StandardMaterial3D
var plate_m: StandardMaterial3D
var groove_m: StandardMaterial3D
var claw_m: StandardMaterial3D
var eye_m: StandardMaterial3D

func _mat(c: Color, rough := 0.9, noise := false) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = c
	m.roughness = rough
	if noise:
		var n := NoiseTexture2D.new()
		var fn := FastNoiseLite.new()
		fn.frequency = 0.09
		n.noise = fn
		n.width = 128
		n.height = 128
		n.seamless = true
		var g := Gradient.new()
		g.set_color(0, Color(0.82, 0.8, 0.78))
		g.set_color(1, Color(1.08, 1.04, 1.0))
		n.color_ramp = g
		m.albedo_texture = n
		m.uv1_triplanar = true
		m.uv1_scale = Vector3(2.2, 2.2, 2.2)
	return m

func _mesh(parent: Node3D, mesh: Mesh, m: Material, pos := Vector3.ZERO, rot := Vector3.ZERO, sc := Vector3.ONE) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.mesh = mesh
	mi.material_override = m
	parent.add_child(mi)
	mi.position = pos
	mi.rotation = rot
	mi.scale = sc
	return mi

func _cap(r: float, h: float) -> CapsuleMesh:
	var c := CapsuleMesh.new()
	c.radius = r
	c.height = max(h, 2 * r + 0.001)
	c.radial_segments = 14
	c.rings = 6
	return c

func _cone(r0: float, r1: float, h: float) -> CylinderMesh:
	var c := CylinderMesh.new()
	c.bottom_radius = r0
	c.top_radius = r1
	c.height = h
	c.radial_segments = 12
	return c

func _sph(r: float) -> SphereMesh:
	var s := SphereMesh.new()
	s.radius = r
	s.height = 2 * r
	s.radial_segments = 16
	s.rings = 8
	return s

# a segment hanging down from its pivot (a leg): the pivot turns about z, positive swings the far end forward (+x)
func _down(parent: Node3D, at: Vector3, length: float, r: float, m: Material) -> Array:
	var p := Node3D.new()
	parent.add_child(p)
	p.position = at
	_mesh(p, _cap(r, length + 2 * r), m, Vector3(0, -length / 2.0, 0))
	var e := Node3D.new()
	p.add_child(e)
	e.position = Vector3(0, -length, 0)
	return [p, e]

# a segment lying along +x from its pivot (neck, jaw, tail when turned round): positive z turn lifts its far end
func _along(parent: Node3D, at: Vector3, length: float, r: float, m: Material, sc := Vector3.ONE) -> Array:
	var p := Node3D.new()
	parent.add_child(p)
	p.position = at
	_mesh(p, _cap(r, length + 2 * r), m, Vector3(length / 2.0, 0, 0), Vector3(0, 0, -PI / 2), sc)
	var e := Node3D.new()
	p.add_child(e)
	e.position = Vector3(length, 0, 0)
	return [p, e]

# a tapering segment lying along +x from its pivot (the tail)
func _taper(parent: Node3D, length: float, r0: float, r1: float, m: Material) -> Array:
	var p := Node3D.new()
	parent.add_child(p)
	_mesh(p, _cone(r0, r1, length + 0.04), m, Vector3(length / 2.0, 0, 0), Vector3(0, 0, -PI / 2))
	_mesh(p, _sph(r0), m)
	var e := Node3D.new()
	p.add_child(e)
	e.position = Vector3(length, 0, 0)
	return [p, e]

func build() -> Node3D:
	hide_m = _mat(Color(0.43, 0.38, 0.32), 0.95, true)
	belly_m = _mat(Color(0.55, 0.5, 0.43), 0.95, true)
	plate_m = _mat(Color(0.82, 0.78, 0.66), 0.7)
	groove_m = _mat(Color(0.34, 0.31, 0.27), 0.9)
	claw_m = _mat(Color(0.22, 0.2, 0.18), 0.6)
	eye_m = _mat(Color(0.05, 0.04, 0.04), 0.3)
	root = Node3D.new()
	body = Node3D.new()
	root.add_child(body)
	body.position = Vector3(0, BH, 0)
	# the trunk: long and heavy, the chest deeper than the haunch
	_mesh(body, _cap(0.42, 1.9), hide_m, Vector3(-0.02, 0, 0), Vector3(0, 0, -PI / 2), Vector3(1, 1, 0.92))
	_mesh(body, _sph(0.48), hide_m, Vector3(0.5, 0.02, 0), Vector3.ZERO, Vector3(1.05, 1.0, 0.9))
	_mesh(body, _sph(0.44), belly_m, Vector3(0.35, -0.16, 0), Vector3.ZERO, Vector3(1.2, 0.75, 0.82))
	_mesh(body, _sph(0.43), hide_m, Vector3(-0.62, -0.02, 0), Vector3.ZERO, Vector3(1.0, 0.95, 0.9))
	# the graven back: eleven pale horn plates down the spine, leaning back, each cut with three grooves
	for i in 11:
		var u := float(i) / 10.0
		var x := lerpf(0.78, -0.92, u)
		var hgt := 0.12 + 0.07 * sin(u * PI)
		var y := 0.38 + 0.08 * sin(clampf((x + 0.9) / 1.7, 0.0, 1.0) * PI)
		var pl := Node3D.new()
		body.add_child(pl)
		pl.position = Vector3(x, y, 0)
		pl.rotation = Vector3(0, 0, 0.12)
		var pm := PrismMesh.new()
		pm.left_to_right = 0.2
		pm.size = Vector3(0.26, hgt, 0.08)
		_mesh(pl, pm, plate_m, Vector3(0, hgt / 2.0 - 0.02, 0))
		for g in 3:
			for s in [-1, 1]:
				_mesh(pl, BoxMesh.new(), groove_m, Vector3(-0.07 + g * 0.05, hgt * (0.42 - g * 0.06), s * 0.03), Vector3(0, 0, -0.15), Vector3(0.012, hgt * (0.6 - g * 0.14), 0.03))
	# neck and head: a small skull on a long jaw, carried low
	var nk := _along(body, Vector3(0.8, 0.04, 0), 0.3, 0.27, hide_m)      # a thick neck to carry the heavy head
	neck = nk[0]
	var head := Node3D.new()
	nk[1].add_child(head)
	# O43 (the owner, 18:14): a larger head with a very muscular jaw and large teeth
	_mesh(head, _sph(0.22), hide_m, Vector3(0.04, 0.03, 0), Vector3.ZERO, Vector3(1.3, 0.95, 0.95))      # the skull, broad
	_mesh(head, BoxMesh.new(), hide_m, Vector3(0.1, 0.18, 0), Vector3(0, 0, -0.25), Vector3(0.28, 0.07, 0.3))      # the heavy brow
	for z in [0.13, -0.13]:
		_mesh(head, _sph(0.14), hide_m, Vector3(0.02, -0.07, z), Vector3.ZERO, Vector3(1.25, 1.05, 0.7))      # the jaw muscles, bulging behind the eye
	var upj := Node3D.new()
	head.add_child(upj)
	upj.position = Vector3(0.16, 0.02, 0)
	_mesh(upj, _cone(0.13, 0.055, 0.58), hide_m, Vector3(0.28, 0, 0), Vector3(0, 0, -PI / 2), Vector3(1, 0.95, 1.2))      # the upper jaw, long and deep
	for k in 6:      # large pale teeth along the upper jaw, pointing down, the front ones longest
		var tm := PrismMesh.new()
		var tl := 0.07 + 0.035 * (1.0 if k >= 4 else 0.0) + 0.01 * k
		tm.size = Vector3(0.05, tl, 0.035)
		_mesh(upj, tm, plate_m, Vector3(0.08 + k * 0.085, -0.075 - tl / 2.0 + 0.01 * k, 0.06 - 0.004 * k), Vector3(PI, 0, 0))
	var lo := Node3D.new()
	head.add_child(lo)
	lo.position = Vector3(0.1, -0.1, 0)
	_mesh(lo, _cone(0.12, 0.05, 0.54), belly_m, Vector3(0.26, -0.02, 0), Vector3(0, 0, -PI / 2), Vector3(1, 1.05, 1.15))      # the lower jaw, heavy
	_mesh(lo, _sph(0.12), hide_m, Vector3(0.0, -0.04, 0), Vector3.ZERO, Vector3(1.4, 0.9, 1.0))      # the muscle under the jaw's hinge
	for k in 5:      # and the lower teeth, pointing up
		var tm2 := PrismMesh.new()
		var tl2 := 0.065 + 0.03 * (1.0 if k >= 3 else 0.0)
		tm2.size = Vector3(0.045, tl2, 0.03)
		_mesh(lo, tm2, plate_m, Vector3(0.12 + k * 0.085, 0.06 + tl2 / 2.0 - 0.01 * k, 0.055 - 0.004 * k))
	jaw = lo
	_mesh(head, _sph(0.028), eye_m, Vector3(0.16, 0.08, 0.15))      # a small eye set deep under the brow
	# the tail: short and thick, carried low
	var t0 := Node3D.new()
	body.add_child(t0)
	t0.position = Vector3(-0.95, 0.02, 0)
	t0.rotation = Vector3(0, PI, 0)
	var a := _taper(t0, 0.3, 0.24, 0.16, hide_m)
	var b := _taper(a[1], 0.28, 0.16, 0.09, hide_m)
	var c := _taper(b[1], 0.26, 0.09, 0.015, hide_m)
	tail = [a[0], b[0], c[0]]
	# four thick legs, set upright under the body; the hind ones bend back at the hock
	for nm in ["fn", "ff", "hn", "hf"]:
		var front: bool = nm[0] == "f"
		var z := 0.27 if nm[1] == "n" else -0.27
		var m: Material = hide_m
		var hip := _down(body, Vector3(0.62 if front else -0.66, -0.16 if front else -0.1, z), 0.42 if front else 0.4, 0.16 if front else 0.18, m)
		var knee := _down(hip[1], Vector3.ZERO, 0.4 if front else 0.44, 0.115, m)
		var foot := Node3D.new()
		knee[1].add_child(foot)
		_mesh(foot, _sph(0.11), m, Vector3(0.06, 0.0, 0), Vector3.ZERO, Vector3(1.5, 0.6, 1.1))
		for k in 3:
			_mesh(foot, BoxMesh.new(), claw_m, Vector3(0.2, -0.03, (k - 1) * 0.05), Vector3(0, 0, -0.5), Vector3(0.07, 0.02, 0.018))
		legs[nm] = [hip[0], knee[0], foot]
	# two short grasping forelimbs, folded under the chest
	for z in [0.2, -0.2]:
		var s := _down(body, Vector3(0.98, -0.26, z), 0.22, 0.06, hide_m)
		var e := _down(s[1], Vector3.ZERO, 0.2, 0.05, hide_m)
		var h := Node3D.new()
		e[1].add_child(h)
		for k in 3:
			_mesh(h, BoxMesh.new(), plate_m, Vector3(0.03, -0.05, (k - 1) * 0.025), Vector3(0, 0, 0.6 - k * 0.3), Vector3(0.02, 0.1, 0.016))
		arms.append([s[0], e[0], h])
	return root

func _leg(nm: String, hip: float, knee: float, foot := 0.0) -> void:
	var L = legs[nm]
	L[0].rotation.z = hip
	L[1].rotation.z = knee
	L[2].rotation.z = foot

func _arms(sh: float, el: float, wr := 0.0) -> void:
	for A in arms:
		A[0].rotation.z = sh
		A[1].rotation.z = el
		A[2].rotation.z = wr

func _stand(bob: float) -> void:
	_leg("fn", 0.08, -0.16, 0.08)
	_leg("ff", 0.04, -0.1, 0.06)
	_leg("hn", -0.18, 0.34, -0.16)
	_leg("hf", -0.12, 0.28, -0.16)
	body.position = Vector3(BX, BH + bob, 0)
	body.rotation = Vector3(0, 0, 0.03)

func pose(anim: String, t: float) -> void:
	var w := TAU * t
	body.rotation = Vector3.ZERO
	jaw.rotation.z = 0.0
	neck.rotation.z = -0.32
	_arms(0.35, -2.3, 0.4)      # folded under the chest: the upper arm down and forward, the forearm back up against it
	for k in 3:
		tail[k].rotation = Vector3(0, 0, -0.42 + 0.12 * k)
	match anim:
		"idle", "ready":
			var rd := anim == "ready"
			_stand(0.01 * sin(w) - (0.06 if rd else 0.0))
			neck.rotation.z = -0.32 + 0.05 * sin(w + 0.6) - (0.22 if rd else 0.0)
			jaw.rotation.z = -0.12 * (0.5 + 0.5 * sin(w * 2.0)) if rd else 0.0
			if rd:
				_arms(0.7, -1.4, 0.2)      # the forelimbs half out, ready to take hold
			for k in 3:
				tail[k].rotation.y = 0.12 * sin(w + k * 0.7)
		"walk":
			# a slow four-beat walk, the legs in turn: near hind, near fore, far hind, far fore
			var ph := {"hn": 0.0, "fn": 0.25, "hf": 0.5, "ff": 0.75}
			for nm in ph:
				var p: float = TAU * (t + ph[nm])
				var swing := sin(p)
				var lift: float = max(0.0, -cos(p))      # off the ground while it swings forward
				if nm[0] == "f":
					_leg(nm, 0.06 + 0.42 * swing, -0.12 - 0.75 * lift, 0.1 + 0.3 * lift)
				else:
					_leg(nm, -0.16 + 0.4 * swing, 0.3 + 0.65 * lift, -0.15 - 0.25 * lift)
			body.position = Vector3(BX, BH + 0.022 * cos(2 * w), 0)
			body.rotation = Vector3(0.03 * sin(w), 0, 0.025 * sin(2 * w))
			neck.rotation.z = -0.34 + 0.06 * sin(2 * w + 1.0)
			for k in 3:
				tail[k].rotation.y = 0.16 * sin(w + k * 0.8)
		"attack":
			# set itself, lunge with the jaw wide and the forelimbs out, take hold, wrench back
			var wind: float = smoothstep(0.0, 0.32, t) * (1.0 - smoothstep(0.32, 0.45, t))
			var lunge: float = smoothstep(0.32, 0.5, t) * (1.0 - smoothstep(0.7, 1.0, t))
			var hold: float = smoothstep(0.5, 0.6, t) * (1.0 - smoothstep(0.8, 1.0, t))
			_stand(-0.05 * wind - 0.04 * lunge)
			body.position.x = BX - 0.12 * wind + 0.22 * lunge - 0.06 * hold
			body.rotation.z = 0.1 * wind - 0.08 * lunge
			neck.rotation.z = -0.32 + 0.45 * wind - 0.15 * lunge
			jaw.rotation.z = -0.15 * wind - 0.75 * lunge * (1.0 - hold) - 0.1 * hold
			_arms(lerpf(0.35, 1.4, lunge), lerpf(-2.3, -0.4, lunge) - 0.9 * hold, 0.4 - 0.8 * hold)
			_leg("fn", 0.08 + 0.35 * lunge, -0.16 - 0.3 * wind, 0.08)
			_leg("ff", 0.04 + 0.25 * lunge, -0.1 - 0.3 * wind, 0.06)
			_leg("hn", -0.18 - 0.25 * lunge, 0.34 + 0.25 * wind, -0.16)
			_leg("hf", -0.12 - 0.2 * lunge, 0.28 + 0.25 * wind, -0.16)
		"hurt":
			var k: float = sin(PI * min(1.0, t * 1.6)) * (1.0 - smoothstep(0.6, 1.0, t))
			_stand(0.03 * k)
			body.position.x = BX - 0.14 * k
			body.rotation.z = 0.12 * k
			body.rotation.x = 0.06 * k
			neck.rotation.z = -0.32 + 0.55 * k
			jaw.rotation.z = -0.5 * k
			_arms(0.35 + 0.5 * k, -2.3 + 1.0 * k)
			for j in 3:
				tail[j].rotation.z = -0.42 + 0.25 * k
		"fall":
			# the legs give, it goes down on its side with its legs toward us, and lies still
			var g: float = smoothstep(0.0, 0.45, t)
			var r: float = smoothstep(0.3, 0.8, t)
			_leg("fn", 0.08 + 0.4 * g, -0.16 - 1.0 * g, 0.08 + 0.5 * g)
			_leg("ff", 0.04 + 0.3 * g, -0.1 - 0.9 * g, 0.4 * g)
			_leg("hn", -0.18 - 0.3 * g, 0.34 + 0.9 * g, -0.3 * g)
			_leg("hf", -0.12 - 0.25 * g, 0.28 + 0.9 * g, -0.3 * g)
			body.position = Vector3(BX - 0.05 * g, lerpf(BH, 0.46, g) - 0.08 * r, 0.12 * r)
			body.rotation = Vector3(-1.25 * r, 0, -0.05 * g)
			neck.rotation.z = -0.32 - 0.35 * g + 0.25 * r
			jaw.rotation.z = -0.25 * r
			_arms(0.6, -1.6 + 0.6 * r)
			for j in 3:
				tail[j].rotation.z = -0.42 - 0.1 * g
