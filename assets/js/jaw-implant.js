// Extend the packed jaw in memory so the implant shares the teeth's depth
// test, lighting and section plane. Distances run down the premolar axis.
export function addImplant(mesh, indices) {
  const vertices = [], faces = [];
  const segments = 32;
  const tilt = 0.32;
  const c = Math.cos(tilt), s = Math.sin(tilt);
  const x = 0.52, y = -0.72, z = 0.455;

  // The lower second premolar in jaw.bin.gz. Gather the old root into
  // the base of the crown to leave a closed surface around the abutment.
  const data = new DataView(mesh.buffer, mesh.byteOffset, mesh.byteLength);
  for (let i = 13417; i < 13983; i++) {
    const offset = i * 10;
    mesh[offset + 9] = 4;
    const dy = data.getInt16(offset + 2, true) / 16000 - y;
    const dz = data.getInt16(offset + 4, true) / 16000 - z;
    const depth = -dy * c - dz * s;
    if (depth <= 0) continue;
    const t = Math.min(1, depth / 0.055);
    const dx = data.getInt16(offset, true) / 16000 - x;
    const radial = (dz * c - dy * s) * (1 - t);
    data.setInt16(offset, Math.round((x + dx * (1 - t)) * 16000), true);
    data.setInt16(offset + 2, Math.round((y - radial * s - 0.03 * t * c) * 16000), true);
    data.setInt16(offset + 4, Math.round((z + radial * c - 0.03 * t * s) * 16000), true);
  }

  // Sweep each profile ring around the axis. The helical ridges taper
  // into the shaft at both ends, leaving no seam at the last turn.
  const vertex = new Uint8Array(10);
  const view = new DataView(vertex.buffer);
  vertex[9] = 5;
  const turns = 10, pitch = 0.024, start = 0.09, end = start + turns * pitch;
  function ring(depth, radius, slope, thread = false) {
    const first = (mesh.length + vertices.length) / 10;
    for (let i = 0; i <= segments; i++) {
      const angle = (2 * Math.PI * i) / segments;
      const u = Math.cos(angle), v = Math.sin(angle);
      let d = depth, r = radius, gradient = slope;
      if (thread) {
        d = Math.max(start, Math.min(end, depth + pitch * i / segments));
        const taper = Math.min(1, (d - start) / pitch, (end - d) / pitch);
        r = 0.048 - (d - start) * 0.055 + radius * taper;
        gradient *= taper;
      }
      const normal = 127 / Math.hypot(1, gradient);
      view.setInt16(0, Math.round((x + r * u) * 16000), true);
      view.setInt16(2, Math.round((y - d * c - r * v * s) * 16000), true);
      view.setInt16(4, Math.round((z - d * s + r * v * c) * 16000), true);
      vertex[6] = Math.round(normal * u);
      vertex[7] = Math.round(normal * (gradient * c - v * s));
      vertex[8] = Math.round(normal * (gradient * s + v * c));
      vertices.push(...vertex);
      if (first > mesh.length / 10 && i) {
        const b = first + i, a = b - segments - 1;
        faces.push(a - 1, a, b - 1, b - 1, a, b);
      }
    }
  }

  // Abutment, polished collar, tapered threads and rounded tip.
  ring(-0.01, 0.042, 0);
  ring(0.038, 0.046, 0.3);
  ring(0.047, 0.067, 1);
  ring(0.055, 0.069, 0);
  ring(0.062, 0.067, -1);
  ring(0.066, 0.059, -0.6);
  ring(0.072, 0.063, 0.8);
  ring(0.082, 0.063, 0);
  for (let turn = -1; turn < turns; turn++) {
    const depth = start + pitch * turn;
    ring(depth, 0, 0, true);
    ring(depth + 0.009, 0.014, 1.5, true);
    ring(depth + 0.012, 0.014, -0.8, true);
    ring(depth + 0.021, 0, -1.5, true);
  }
  ring(end, 0.035, -0.2);
  ring(end + 0.013, 0.028, -0.6);
  ring(end + 0.023, 0.016, -1.5);
  ring(end + 0.026, 0, -100);

  const packed = new Uint8Array(mesh.length + vertices.length);
  packed.set(mesh);
  packed.set(vertices, mesh.length);
  const boneStart = 119232;
  const toothIndexCount = boneStart + faces.length;
  const combined = new Uint16Array(indices.length + faces.length);
  combined.set(indices.subarray(0, boneStart));
  combined.set(faces, boneStart);
  combined.set(indices.subarray(boneStart), toothIndexCount);
  return { vertices: packed, faces: combined, toothIndexCount };
}
