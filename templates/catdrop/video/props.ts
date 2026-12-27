// Yuxor V4. Metres, +Y up, +Z front. Each builder returns an independent hierarchy.
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const wood = 0xb36a37,
  edge = 0x663521,
  iron = 0x364355,
  gold = 0xefaa39,
  red = 0xd73732,
  glass = 0x83ccda,
  silver = 0xc6d3db;
const sides = [-1, 1];
type Point = [number, number, number];
function group(name: string, parent?: T.Group, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.name = name;
  g.position.set(x, y, z);
  parent?.add(g);
  return g;
}
function mesh(
  g: T.Group,
  color: number,
  geometry: T.BufferGeometry,
  x: number,
  y: number,
  z: number,
) {
  const m = new T.Mesh(
    geometry,
    new T.MeshToonMaterial({ color, side: T.DoubleSide }),
  );
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  g.add(m);
  return m;
}
function box(
  g: T.Group,
  c: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = 0,
) {
  return mesh(
    g,
    c,
    r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
    x,
    y,
    z,
  );
}
function drum(
  g: T.Group,
  c: number,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  top = r,
) {
  return mesh(g, c, new T.CylinderGeometry(top, r, h, 24), x, y, z);
}
function profile(g: T.Group, c: number, points: [number, number][]) {
  return mesh(
    g,
    c,
    new T.LatheGeometry(
      points.map(([r, y]) => new T.Vector2(r, y)),
      32,
    ),
    0,
    0,
    0,
  );
}
function slab(
  g: T.Group,
  c: number,
  points: [number, number][],
  depth: number,
) {
  const path = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
  return mesh(
    g,
    c,
    new T.ExtrudeGeometry(path, { depth, bevelEnabled: false }),
    0,
    0,
    -depth / 2,
  );
}
function rod(g: T.Group, c: number, a: Point, b: Point, r: number) {
  const v = new T.Vector3(...a),
    end = new T.Vector3(...b),
    mid = v.clone().lerp(end, 0.5);
  const m = drum(g, c, mid.x, mid.y, mid.z, r, v.distanceTo(end));
  m.quaternion.setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    end.sub(v).normalize(),
  );
  return m;
}
function vessel(name: string, r: number, h: number) {
  const g = group(name);
  profile(g, glass, [
    [0, 0],
    [r, 0],
    [r, h * 0.87],
    [r * 0.92, h * 0.87],
    [r * 0.92, h * 0.08],
    [0, h * 0.08],
  ]);
  const lid = group(name + "_lid", g, 0, h * 0.925, 0);
  drum(lid, name === "jar" ? gold : silver, 0, 0, 0, r * 1.04, h * 0.15);
  return g;
}
export function buildPetriDish(radius = 0.047, height = 0.0105) {
  return vessel("petri_dish", radius, height);
}
export function buildJar(radius = 0.028, height = 0.078) {
  return vessel("jar", radius, height);
}
export function buildTray(w = 0.4, d = 0.3, h = 0.016) {
  const g = group("tray");
  box(g, wood, 0, h * 0.2, 0, w, h * 0.4, d, 0.002);
  for (const s of sides) {
    box(g, edge, s * (w / 2 - 0.004), h / 2, 0, 0.008, h, d, 0.002);
    box(g, edge, 0, h / 2, s * (d / 2 - 0.004), w - 0.016, h, 0.008, 0.002);
  }
  return g;
}
export function buildStool(height = 0.45, radius = 0.16) {
  const g = group("stool");
  drum(g, wood, 0, height - 0.025, 0, radius, 0.05);
  for (const x of sides)
    for (const z of sides) {
      rod(
        g,
        edge,
        [x * radius * 0.65, 0, z * radius * 0.65],
        [x * radius * 0.5, height - 0.04, z * radius * 0.5],
        0.018,
      );
      rod(
        g,
        wood,
        [x * radius * 0.6, height * 0.32, z * radius * 0.6],
        [-x * radius * 0.6, height * 0.32, z * radius * 0.6],
        0.009,
      );
    }
  return g;
}
export function buildMicroscope(height = 0.29) {
  const g = group("microscope");
  box(g, iron, 0, 0.018, 0, 0.2, 0.036, 0.24, 0.014);
  rod(g, iron, [0, 0.03, -0.08], [0, 0.21, -0.08], 0.019);
  rod(g, gold, [0, 0.21, -0.08], [0, 0.21, 0.03], 0.015);
  const stage = group("microscope_stage", g, 0, 0.104, 0.035);
  box(stage, iron, 0, 0, 0, 0.16, 0.012, 0.14);
  const t = group("microscope_tube", g, 0, 0.21, 0.03);
  t.rotation.x = -0.26;
  drum(t, gold, 0, 0, 0, 0.024, 0.13);
  for (const s of sides) drum(t, iron, 0, s * 0.07, 0, 0.018, 0.024);
  drum(g, gold, 0, 0.18, -0.08, 0.026, 0.076).rotation.z = Math.PI / 2;
  g.scale.setScalar(height / 0.294);
  return g;
}
export function buildOilLamp(height = 0.28) {
  const g = group("oil_lamp");
  profile(g, gold, [
    [0, 0],
    [0.08, 0],
    [0.08, 0.015],
    [0.04, 0.025],
    [0.071, 0.058],
    [0.065, 0.08],
    [0.033, 0.097],
    [0.033, 0.112],
    [0, 0.112],
  ]);
  const chimney = group("oil_lamp_chimney", g, 0, 0.11);
  profile(chimney, 0xffe6ad, [
    [0.031, 0],
    [0.047, 0.042],
    [0.045, 0.067],
    [0.023, 0.12],
    [0.024, 0.164],
    [0.028, 0.17],
  ]);
  g.scale.setScalar(height / 0.28);
  return g;
}
export function buildLantern(height = 3.495) {
  const g = group("lantern");
  profile(g, iron, [
    [0, 0],
    [0.19, 0],
    [0.19, 0.1],
    [0.11, 0.22],
    [0.06, 2.77],
    [0.18, 2.85],
  ]);
  drum(group("lantern_glass", g), 0xffde86, 0, 3.075, 0, 0.17, 0.45, 0.21);
  for (const s of sides)
    for (const z of sides)
      rod(
        g,
        iron,
        [s * 0.12, 2.84, z * 0.12],
        [s * 0.15, 3.3, z * 0.15],
        0.012,
      );
  drum(g, iron, 0, 3.38, 0, 0.26, 0.16, 0.04);
  drum(g, gold, 0, 3.47, 0, 0.035, 0.05);
  g.scale.setScalar(height / 3.495);
  return g;
}
function crate(w: number, d: number, h: number, open: boolean) {
  const g = group("crate"),
    trim = group("crate_trim", g),
    t = 0.065 * Math.min(w, d, h);
  for (const s of sides) {
    box(g, wood, (s * (w - t)) / 2, h / 2, 0, t, h, d, 0.008);
    for (let i = 0; i < 6; i++)
      if (!open || s < 0 || i < 3)
        box(
          g,
          i % 2 ? wood : 0xd08b4d,
          0,
          ((i + 0.5) * h) / 6,
          (s * (d - t)) / 2,
          w - 2 * t,
          h * 0.16,
          t,
          0.005,
        );
    for (const x of sides)
      box(trim, edge, (x * (w - t)) / 2, h / 2, (s * d) / 2, t, h, t);
  }
  box(g, edge, 0, t / 2, 0, w, t, d);
  const lid = group("crate_lid", g, 0, h - t, -d / 2);
  box(lid, wood, 0, t / 2, d / 2, w, t, d, 0.01);
  const straps = group("crate_straps", g);
  for (const s of sides)
    box(
      straps,
      open ? red : edge,
      s * w * 0.37,
      h / 2,
      0,
      w * 0.07,
      h + 0.01,
      d + 0.018,
      0.007,
    );
  return g;
}
export function buildCrate(w = 0.8, d = 0.6, h = 0.6) {
  return crate(w, d, h, false);
}
export function buildCatCrate(w = 1.2, d = 0.85, h = 0.8) {
  return crate(w, d, h, true);
}
export function buildCargoPlane(span = 18, length = 14, height = 5) {
  const g = group("plane"),
    paint = group("plane_red", g),
    windows = group("plane_glass", g);
  const hull = profile(g, silver, [
    [0, -7],
    [0.32, -6.6],
    [0.8, -4],
    [1.51, -0.4],
    [1.51, 3.3],
    [1.46, 4.8],
    [1.3, 5.9],
    [0.92, 6.58],
    [0.43, 6.92],
    [0, 7],
  ]);
  hull.rotation.x = Math.PI / 2;
  hull.position.y = 1.51;
  const wing = slab(
    g,
    silver,
    [
      [-8.1, -0.16],
      [-8.1, -1.6],
      [0, -2.95],
      [8.1, -1.6],
      [8.1, -0.16],
      [0, 0.72],
    ],
    0.62,
  );
  wing.rotation.x = -Math.PI / 2;
  wing.position.set(0, 1.7, 0);
  box(paint, red, 0, 2, -5.55, 6.5, 0.4, 1.45, 0.19);
  const fin = slab(
    paint,
    red,
    [
      [3, 1.8],
      [5, 5],
      [6, 5],
      [6.68, 1.35],
    ],
    0.5,
  );
  fin.rotation.y = Math.PI / 2;
  fin.position.set(0, 0, 0);
  for (const s of sides) {
    box(paint, red, s * 8.46, 2, 0.92, 1.08, 0.66, 1.4, 0.22);
    box(
      windows,
      0x087d99,
      s * 0.62,
      2.26,
      5.79,
      1.14,
      0.84,
      1.2,
      0.12,
    ).rotation.set(0.36, s * 0.45, 0);
    const x = s * 3.45;
    drum(g, silver, x, 1.65, 2.04, 0.84, 3.3).rotation.x = Math.PI / 2;
    drum(paint, red, x, 1.65, 3.64, 0.87, 0.58).rotation.x = Math.PI / 2;
    const p = group(s < 0 ? "plane_prop_l" : "plane_prop_r", g, x, 1.65, 4.2);
    box(p, iron, 0, 0, 0, 0.42, 3.19, 0.22, 0.1);
    mesh(p, iron, new T.SphereGeometry(0.36, 16, 10), 0, 0, 0);
  }
  for (let i = 0; i < 5; i++)
    drum(windows, 0x087d99, 0, 1.9, 2.9 - i * 0.91, 0.24, 3.09).rotation.z =
      Math.PI / 2;
  g.scale.set(span / 18, height / 5, length / 14);
  return g;
}
export function buildMousetrap(width = 0.24) {
  const g = group("trap");
  box(g, wood, 0, 0.008, 0, 0.24, 0.016, 0.12, 0.005);
  const b = group("trap_bar", g, 0, 0.025);
  for (const s of sides)
    rod(b, iron, [0, 0, s * 0.047], [0.1, 0, s * 0.047], 0.003);
  rod(b, iron, [0.1, 0, -0.047], [0.1, 0, 0.047], 0.003);
  const spring = group("trap_spring", g);
  for (let i = -5; i <= 5; i++)
    mesh(
      spring,
      iron,
      new T.TorusGeometry(0.009, 0.002, 6, 16),
      0,
      0.028,
      i * 0.005,
    );
  box(group("trap_plate", g), silver, 0.061, 0.019, 0, 0.042, 0.006, 0.04);
  drum(group("trap_cheese", g), 0xffcb37, 0.06, 0.036, 0, 0.021, 0.028, 0.017);
  g.scale.setScalar(width / 0.24);
  return g;
}
export function buildStiltHut(width = 5, depth = 4, height = 4.5) {
  const g = group("hut"),
    trim = group("hut_trim", g),
    windows = group("hut_windows", g);
  for (const x of sides)
    for (const z of sides)
      drum(trim, edge, x * 1.9, 0.66, z * 1.45, 0.13, 1.32);
  box(trim, edge, 0, 1.27, 0, 4.6, 0.19, 3.6);
  for (let i = 0; i < 8; i++)
    box(g, i % 2 ? wood : 0xbf7843, 0, 1.49 + i * 0.24, 0, 4.2, 0.24, 3.2);
  for (const s of sides) {
    box(trim, edge, 1.36 * s, 2.4, 1.62, 0.92, 0.89, 0.09);
    box(windows, glass, 1.36 * s, 2.4, 1.68, 0.78, 0.75, 0.05);
  }
  box(
    group("hut_door", g, -0.43, 1.36, 1.62),
    edge,
    0.43,
    0.83,
    0,
    0.86,
    1.66,
    0.08,
  );
  slab(
    group("hut_roof", g),
    0xeab551,
    [
      [-2.5, 3.22],
      [0, 4.5],
      [2.5, 3.22],
    ],
    4,
  );
  g.scale.set(width / 5, height / 4.5, depth / 4);
  return g;
}
export function buildBeacon(radius = 0.21) {
  const g = group("beacon");
  drum(g, iron, 0, 0.06, 0, 0.21, 0.12, 0.15);
  drum(g, silver, 0, 0.3, 0, 0.065, 0.4);
  drum(group("beacon_light", g), red, 0, 0.65, 0, 0.14, 0.3, 0.11);
  const cage = group("beacon_cage", g);
  for (const s of sides)
    for (const z of sides)
      drum(cage, iron, 0.1 * s, 0.65, 0.1 * z, 0.011, 0.32);
  drum(cage, iron, 0, 0.8, 0, 0.17, 0.04);
  g.scale.setScalar(radius / 0.21);
  return g;
}
export function buildCrown(radius = 0.65, height = 0.86) {
  const g = group("crown"),
    gems = group("crown_gems", g);
  profile(g, gold, [
    [0.58, 0],
    [0.65, 0],
    [0.66, 0.35],
    [0.59, 0.35],
    [0.58, 0],
  ]);
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5,
      x = Math.sin(a),
      z = Math.cos(a);
    const spike = slab(
      g,
      gold,
      [
        [-0.21, 0.33],
        [0, 0.86],
        [0.21, 0.33],
      ],
      0.075,
    );
    spike.position.set(0.62 * x, 0, 0.62 * z);
    spike.rotation.y = a;
    mesh(
      i ? gems : group("crown_ruby", g),
      i ? 0x238dc6 : red,
      new T.OctahedronGeometry(0.09),
      0.65 * x,
      0.18,
      0.65 * z,
    );
  }
  g.scale.set(radius / 0.65, height / 0.86, radius / 0.65);
  return g;
}
export function buildHandSaw(width = 1.04) {
  const g = group("saw"),
    handle = group("saw_handle", g),
    studs = group("saw_studs", g);
  const teeth: [number, number][] = [];
  for (let i = 0; i < 20; i++)
    teeth.push([-0.32 + 0.042 * i, 0.05], [-0.299 + 0.042 * i, 0]);
  slab(g, silver, [...teeth, [0.52, 0.05], [0.52, 0.15], [-0.32, 0.32]], 0.016);
  for (const x of [-0.49, -0.3])
    box(handle, wood, x, 0.19, 0, 0.06, 0.36, 0.08, 0.02);
  for (const y of [0.04, 0.34])
    box(handle, wood, -0.395, y, 0, 0.19, 0.06, 0.08, 0.02);
  for (const y of [0.11, 0.24])
    drum(studs, gold, -0.3, y, 0, 0.016, 0.088).rotation.x = Math.PI / 2;
  g.scale.setScalar(width / 1.04);
  return g;
}
export function buildLewisGun(length = 1.65) {
  const g = group("lewis"),
    part = (name: string) => group(name, g);
  slab(
    part("stock"),
    wood,
    [
      [-0.75, 0.1],
      [-0.66, 0.1],
      [-0.54, 0.17],
      [-0.35, 0.18],
      [-0.35, 0.27],
      [-0.75, 0.27],
    ],
    0.08,
  );
  box(part("pad"), iron, -0.73, 0.18, 0, 0.03, 0.19, 0.1, 0.01);
  box(part("grip"), wood, -0.32, 0.105, 0, 0.09, 0.19, 0.08, 0.01).rotation.z =
    -0.33;
  const loop = part("loop");
  box(loop, iron, -0.21, 0.085, 0, 0.2, 0.018, 0.04);
  box(loop, iron, -0.12, 0.12, 0, 0.018, 0.09, 0.04);
  box(part("body"), 0x465269, -0.17, 0.22, 0, 0.45, 0.16, 0.13, 0.014);
  box(part("slide"), iron, -0.16, 0.21, 0, 0.28, 0.05, 0.15);
  drum(part("bolt"), gold, -0.24, 0.21, 0, 0.017, 0.19).rotation.x =
    Math.PI / 2;
  drum(part("jacket"), 0x6a7887, 0.41, 0.22, 0, 0.066, 0.76).rotation.z =
    Math.PI / 2;
  const collar = part("collar");
  for (const x of [0.1, 0.76])
    drum(collar, iron, x, 0.22, 0, 0.077, 0.04).rotation.z = Math.PI / 2;
  drum(part("muzzle"), iron, 0.84, 0.22, 0, 0.042, 0.12).rotation.z =
    Math.PI / 2;
  box(part("sight"), iron, 0.76, 0.32, 0, 0.03, 0.08, 0.03);
  drum(part("pan"), 0x465269, -0.07, 0.345, 0, 0.18, 0.09);
  drum(part("hub"), iron, -0.07, 0.405, 0, 0.06, 0.03);
  const ribs = part("ribs");
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    box(
      ribs,
      iron,
      -0.07 + 0.18 * Math.sin(a),
      0.345,
      0.18 * Math.cos(a),
      0.014,
      0.07,
      0.018,
    ).rotation.y = a;
  }
  g.scale.setScalar(length / 1.65);
  return g;
}

// Goddard
export function buildNell(height = 3) {
  const g = group("nell"),
    frame = group("nell_frame", g);
  for (const x of sides)
    for (const z of sides)
      drum(frame, iron, x * 0.2, 1.35, z * 0.2, 0.018, 2.7);
  for (const y of [0.04, 0.4, 1.25, 2.1, 2.65])
    mesh(
      frame,
      iron,
      new T.TorusGeometry(0.28, 0.019, 6, 24),
      0,
      y,
      0,
    ).rotation.x = Math.PI / 2;
  drum(group("nell_tank_oxy", g), silver, 0, 0.82, 0, 0.235, 0.82);
  drum(group("nell_tank_fuel", g), wood, 0, 1.68, 0, 0.235, 0.77);
  drum(group("nell_engine", g), iron, 0, 2.48, 0, 0.16, 0.8);
  profile(group("nell_nozzle", g), iron, [
    [0.09, 2.82],
    [0.24, 3],
    [0.21, 3],
    [0.07, 2.82],
  ]);
  g.scale.setScalar(height / 3);
  return g;
}
function fins(g: T.Group, r: number, w: number, h: number) {
  for (let i = 0; i < 4; i++) {
    const f = slab(
      g,
      iron,
      [
        [r - 0.1, 0],
        [r + w, 0],
        [r - 0.1, h],
      ],
      0.14,
    );
    f.position.z = 0;
    f.rotation.y = (i * Math.PI) / 2;
  }
}
export function buildSaturn(height = 110) {
  const g = group("saturn");
  for (const [i, base, top] of [
    [1, 0, 42],
    [2, 42, 70],
    [3, 70, 90],
  ]) {
    const stage = group("saturn_s" + i, g),
      dark = group(stage.name + "_dark", stage);
    drum(stage, silver, 0, (base + top) / 2, 0, 5, top - base);
    for (const y of [base + 1.1, top - 1.1])
      drum(dark, iron, 0, y, 0, 5.04, 2.15);
    if (i === 1) fins(stage, 5, 3.3, 10);
    if (i === 3) {
      drum(stage, silver, 0, 96, 0, 5, 12, 0.55);
      drum(dark, iron, 0, 106, 0, 0.38, 8, 0.12);
    }
  }
  g.scale.setScalar(height / 110);
  return g;
}
export function buildV2(height = 14) {
  const g = group("v2");
  profile(group("v2_body", g), 0x899473, [
    [0, 0],
    [0.6, 0],
    [0.85, 3],
    [0.85, 8],
    [0.62, 11],
  ]);
  fins(group("v2_fins", g), 0.68, 0.9, 3.8);
  drum(group("v2_nose", g), iron, 0, 12.5, 0, 0.62, 3, 0.02);
  g.scale.setScalar(height / 14);
  return g;
}
export function buildTelescope(height = 1.25) {
  const g = group("telescope"),
    base = group("telescope_tripod", g);
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3;
    rod(
      base,
      wood,
      [0.225 * Math.sin(a), 0.006, 0.225 * Math.cos(a)],
      [0, 1, 0],
      0.022,
    );
  }
  const tube = group("telescope_tube", g, 0, 1.04);
  tube.rotation.x = -1.13;
  drum(tube, gold, 0, 0, 0, 0.044, 0.65, 0.072);
  drum(tube, iron, 0, 0.33, 0, 0.082, 0.046);
  drum(tube, gold, 0, -0.37, 0, 0.027, 0.1);
  g.scale.setScalar(height / 1.265);
  return g;
}
export function buildGantry(height = 115) {
  const g = group("gantry"),
    frame = group("gantry_frame", g);
  for (const x of sides)
    for (const z of sides) box(frame, red, 3 * x, 57, 3 * z, 0.34, 114, 0.34);
  for (let i = 0; i < 10; i++)
    for (const s of sides) {
      const y = 11.4 * i;
      box(frame, red, 0, y + 0.12, s * 3, 6, 0.24, 0.24);
      box(frame, red, s * 3, y + 0.12, 0, 0.24, 0.24, 6);
      rod(frame, red, [-3, y + 0.12, s * 3], [3, y + 11.4, s * 3], 0.12);
      rod(frame, red, [s * 3, y + 0.12, 3], [s * 3, y + 11.4, -3], 0.12);
    }
  const arm = group("gantry_arm", g);
  for (const y of [65, 90]) box(arm, red, 0, y, 7, 2, 1.4, 11);
  box(group("gantry_crane", g), red, 0, 114.5, 0, 7, 1, 7);
  g.scale.setScalar(height / 115);
  return g;
}
