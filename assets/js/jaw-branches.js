// Illustrative paths in the separated jaw's coordinate system. Each row pairs
// a point on the nerve bundle with the root tip and the outer face of the root.
// One side, from the back of the jaw to the central incisor.
const upper = [
  [[0.55, 0.84, -0.09]],
  [[0.63, 0.64, -0.04]],
  [[0.68, 0.53, 0.01]],
  [
    [0.69, 0.38, 0.12],
    [0.57, 0.28, 0.07],
    [0.76, 0.01, 0.12],
  ],
  [
    [0.68, 0.36, 0.35],
    [0.57, 0.24, 0.3],
    [0.77, -0.06, 0.34],
  ],
  [
    [0.63, 0.33, 0.54],
    [0.52, 0.22, 0.49],
    [0.68, -0.1, 0.55],
  ],
  [
    [0.48, 0.39, 0.69],
    [0.48, 0.26, 0.65],
    [0.6, -0.14, 0.74],
  ],
  [
    [0.37, 0.35, 0.76],
    [0.36, 0.29, 0.76],
    [0.47, -0.14, 0.92],
  ],
  [
    [0.27, 0.227, 0.82],
    [0.23, 0.19, 0.82],
    [0.25, -0.16, 1.02],
  ],
  [
    [0.13, 0.169, 0.85],
    [0.08, 0.15, 0.85],
    [0.11, -0.18, 1.07],
  ],
];
const lower = [
  [[1.125, 0.49, -1]],
  [[1.04, 0.02, -0.74]],
  [[0.94, -0.53, -0.45]],
  [
    [0.81, -0.89, -0.14],
    [0.73, -0.82, -0.13],
    [0.84, -0.55, -0.07],
  ],
  [
    [0.66, -1.05, 0.12],
    [0.61, -0.95, 0.18],
    [0.76, -0.65, 0.24],
  ],
  [
    [0.53, -1.18, 0.26],
    [0.54, -1.12, 0.29],
    [0.64, -0.73, 0.43],
  ],
  [
    [0.42, -1.22, 0.4],
    [0.45, -1.13, 0.43],
    [0.54, -0.77, 0.6],
  ],
  [
    [0.29, -1.29, 0.57],
    [0.29, -1.25, 0.55],
    [0.4, -0.82, 0.78],
  ],
  [
    [0.16, -1.31, 0.65],
    [0.12, -1.22, 0.61],
    [0.23, -0.83, 0.89],
  ],
  [
    [0.06, -1.3, 0.67],
    [0.05, -1.23, 0.59],
    [0.07, -0.83, 0.91],
  ],
];

// Groups 0–3 belong to the original mesh, 4–5 to the implant and 6–8 to the branches.
const nerve = 6,
  vein = 7,
  artery = 8;
const offset = (p, x, y, z) => [p[0] + x, p[1] + y, p[2] + z];
const mix = (p, q, t) => p.map((v, i) => v + t * (q[i] - v));

// Catmull-Rom interpolation keeps every branch junction on its parent curve.
function spline(points, step) {
  const i = Math.floor(step);
  const t = step - i;
  const a = points[i - 1] || points[i],
    b = points[i];
  const c = points[i + 1] || b,
    d = points[i + 2] || c;
  return b.map((v, k) => {
    const start = (c[k] - a[k]) * 0.5,
      end = (d[k] - v) * 0.5;
    return v + t * (start + t * ((3 - 2 * t) * (c[k] - v) + (t - 2) * start + (t - 1) * end));
  });
}

export function jawBranches() {
  const vertices = [],
    faces = [];
  // Seeded variations keep the finer vessels stable across redraws and reopens.
  let seed = 73;
  function jitter(size) {
    seed = (seed * 16807) % 2147483647;
    return (seed / 2147483647 - 0.5) * 2 * size;
  }

  function path(points, kind, radius, side, bundle = false) {
    const steps = 6 * (points.length - 1);
    let prev = points[0],
      p = prev;
    for (let i = 0; i <= steps; i++) {
      const next = i === steps ? p : spline(points, (i + 1) / 6);
      const t = i / steps;
      const taper = bundle ? Math.min(1, t * 3.5) * (1 - t * t) : 1 - t ** 1.5;
      const width = radius * taper;
      const index = vertices.length / 8;
      // Two edges of a strip. The shader expands across the projected tangent.
      for (const sign of [-1, 1]) {
        vertices.push(
          side * p[0],
          p[1],
          p[2],
          side * (next[0] - prev[0]),
          next[1] - prev[1],
          next[2] - prev[2],
          kind,
          sign * width,
        );
      }
      if (i) faces.push(index - 2, index - 1, index, index, index - 1, index + 1);
      prev = p;
      p = next;
    }
  }

  for (const side of [-1, 1]) {
    for (const arch of [upper, lower]) {
      const dir = arch === upper ? -1 : 1;
      const trunk = arch.map(([p]) => p);
      path(trunk, nerve, 0.014, side, true);
      for (const [i, [, root, face]] of arch.entries()) {
        if (!root) continue;
        const start = spline(trunk, i - 2 / 3);
        const elbow = offset(mix(start, root, 0.6), jitter(0.02), -dir * 0.017, 0.014);
        path([start, elbow, root, mix(root, face, 0.6)], nerve, 0.007, side);
        path(
          [elbow, offset(root, 0.04, dir * 0.042, 0.027), offset(face, -0.04, 0, -0.05)],
          nerve,
          0.0035,
          side,
        );
      }
      for (const kind of [vein, artery]) {
        const sign = kind === vein ? 1 : -1;
        const vessel = trunk.map((p) =>
          offset(p, 0.022 + jitter(0.021), sign * 0.027 + jitter(0.019), 0.026 + jitter(0.023)),
        );
        path(vessel, kind, kind === artery ? 0.007 : 0.009, side, true);
        for (const [i, [, root, face]] of arch.entries()) {
          if (!root) continue;
          const start = spline(vessel, i - (kind === vein ? 1 : 2 / 3));
          const base = offset(mix(start, root, 0.68), 0.024 + jitter(0.022), dir * 0.055, 0.024);
          const mid = offset(mix(root, face, 0.54), 0.025 + jitter(0.028), jitter(0.025), 0.028);
          const end = offset(face, sign * 0.048, jitter(0.032), sign * 0.038);
          path([start, base, mid, end], kind, 0.005, side);
          for (const origin of [base, mid]) {
            const tip = offset(end, jitter(0.09), jitter(0.044), jitter(0.072));
            const fork = offset(mix(origin, tip, 0.45), jitter(0.032), jitter(0.028), jitter(0.04));
            path([origin, fork, tip], kind, 0.003, side);
          }
        }
      }
    }
    // Route the near-side offshoot below the implant tip.
    const level = side === 1 ? -1.08 : -1.04;
    path(
      [lower[4][0], [0.62, level, 0.34], [0.56, level, 0.49], [0.43, -1.12, 0.63], [0.24, -1.24, 0.74]],
      nerve,
      0.008,
      side,
    );
    path([upper[6][0], [0.39, 0.53, 0.76], [0.35, 0.75, 0.78], [0.29, 0.98, 0.84]], nerve, 0.009, side);
    const mandible = lower.map(([p]) => p);
    const maxilla = upper.map(([p]) => p);
    for (let i = 0; i < 8; i++) {
      const kind = i % 2 ? vein : artery;
      const ascending = [
        spline(mandible, 2 + i / 6),
        [0.99, -0.42, -0.48 + jitter(0.09)],
        [1.04, -0.18, -0.66 + jitter(0.1)],
        [1.08, 0.11, -0.83 + jitter(0.12)],
        [1.14, 0.48, -0.97 + jitter(0.1)],
      ];
      const lateral = [
        spline(maxilla, 3 + i / 6),
        [0.78, 0.45 + jitter(0.04), 0.28 + jitter(0.04)],
        [0.91, 0.52 + jitter(0.06), 0.3],
        [1.1, 0.49 + jitter(0.14), 0.23],
      ];
      for (const branch of [ascending, lateral]) {
        path(branch, kind, 0.003, side);
        for (let j = 1; j < branch.length - 1; j++) {
          const tip = offset(branch[j + 1], jitter(0.06), jitter(0.095), jitter(0.11));
          const fork = offset(mix(branch[j], tip, 0.5), jitter(0.025), jitter(0.03), jitter(0.035));
          path([branch[j], fork, tip], kind, 0.0018, side);
        }
      }
    }
  }

  // Fine connecting strands between neighboring roots and the main bundle.
  // Generate these last so they don't change the seeded paths above.
  for (const arch of [upper, lower]) {
    const trunk = arch.map(([p]) => p);
    for (const side of [-1, 1]) {
      for (let i = 3; i < arch.length; i++) {
        const [, root, face] = arch[i];
        for (let j = 0; j < 6; j++) {
          const start = spline(trunk, i - (j + 1) / 6);
          const end = mix(root, face, 0.14 + j * 0.08 + jitter(0.1));
          const bend = offset(mix(start, end, 0.58), jitter(0.034), jitter(0.045), jitter(0.042));
          path([start, bend, end], vein, 0.0028, side);
          if (i > 3) {
            const [, prevRoot, prevFace] = arch[i - 1];
            const tip = mix(prevRoot, prevFace, 0.29 + jitter(0.25));
            const fork = offset(mix(bend, tip, 0.5), jitter(0.032), jitter(0.045), jitter(0.032));
            path([bend, fork, tip], artery, 0.0022, side);
          }
        }
      }
    }
  }
  return { vertices: new Float32Array(vertices), faces: new Uint16Array(faces) };
}
