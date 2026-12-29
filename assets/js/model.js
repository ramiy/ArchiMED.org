// BodyParts3D / Anatomography © DBCLS, adapted by OrganUI, repacked here.
// CC BY-SA 2.1 Japan. See /about/#credits and assets/models/README.md.
const vertex = `
  attribute vec3 position;
  attribute vec3 normal;
  attribute float group;
  uniform vec2 angle;
  uniform float scale;
  varying vec3 n;
  varying float kind;
  varying vec3 point;
  void main(){
    float s=sin(angle.x), c=cos(angle.x), a=cos(angle.y), b=sin(angle.y);
    mat3 rot=mat3(c,b*s,-a*s, 0.,a,b, s,-b*c,a*c);
    vec3 p=position/16000.;
    p.y+=.12;
    if(group==1. || group==3.) p.y-=.12;
    point=p;
    vec3 eye=rot*p;
    gl_Position=vec4(eye.x*.8*scale,eye.y*scale,-eye.z*.3,1.);
    n=rot*normal;
    kind=group;
  }`;
const fragment = `
  precision mediump float;
  varying vec3 n;
  varying vec3 point;
  varying float kind;
  uniform float layer;
  void main(){
    if(layer==2. && point.x>0.) discard;
    vec3 N=normalize(n);
    float rim=pow(1.-abs(N.z),2.);
    float diffuse=max(dot(N,normalize(vec3(-.45,.75,.65))),0.);
    float reflected=pow(max(dot(N,normalize(vec3(-.25,.4,.9))),0.),18.);
    float light=diffuse*.58+reflected*.35;
    if(kind<1.5){
      vec3 color=vec3(.25,.57,.82)+vec3(.98,.8,.53)*light+vec3(.1,.5,.65)*rim;
      gl_FragColor=vec4(color,1.);
    }else{
      float fade=1.-smoothstep(.65,1.42,point.y);
      float glow=.24+light*.64+rim*.8;
      gl_FragColor=vec4(vec3(.05,.64,1.)*glow,fade*(.47+.43*rim));
    }
  }`;

async function geometry() {
  const response = await fetch(new URL("../models/jaw.bin.gz", import.meta.url));
  if (!response.ok) throw Error("Model missing");
  let data = await response.arrayBuffer();
  // Some hosts decode .gz through Content-Encoding before fetch resolves.
  if (new Uint8Array(data)[0] === 31) {
    const decoded = new Blob([data]).stream().pipeThrough(new DecompressionStream("gzip"));
    data = await new Response(decoded).arrayBuffer();
  }
  const count = new DataView(data).getUint32(0, true);
  if (count !== 30032 || data.byteLength !== 4 + count * 10 + 167526 * 2) throw Error("Model format");
  return { vertices: new Uint8Array(data, 4, count * 10), faces: new Uint16Array(data, 4 + count * 10) };
}

function renderer(gl, mesh) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    throw Error("Shaders unavailable");
  }
  gl.useProgram(program);
  function upload(target, data) {
    const buffer = gl.createBuffer();
    gl.bindBuffer(target, buffer);
    gl.bufferData(target, data, gl.STATIC_DRAW);
    return buffer;
  }
  const vertices = upload(gl.ARRAY_BUFFER, mesh.vertices);
  const indices = upload(gl.ELEMENT_ARRAY_BUFFER, mesh.faces);
  for (const [name, size, type, offset] of [
    ["position", 3, gl.SHORT, 0],
    ["normal", 3, gl.BYTE, 6],
    ["group", 1, gl.UNSIGNED_BYTE, 9],
  ]) {
    const id = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(id);
    gl.vertexAttribPointer(id, size, type, name === "normal", 10, offset);
  }
  const uniform = (name) => gl.getUniformLocation(program, name);
  const angle = uniform("angle"),
    scale = uniform("scale"),
    layer = uniform("layer");
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return {
    draw(yaw, pitch, zoom, view) {
      const pixelRatio = Math.min(2, devicePixelRatio);
      const width = Math.min(1600, Math.round(gl.canvas.clientWidth * pixelRatio));
      if (width !== gl.canvas.width) {
        gl.canvas.width = width;
        gl.canvas.height = Math.round(width * 0.8);
      }
      gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(angle, yaw, pitch);
      gl.uniform1f(scale, zoom);
      gl.uniform1f(layer, view);
      gl.disable(gl.BLEND);
      gl.drawElements(gl.TRIANGLES, 119232, gl.UNSIGNED_SHORT, 0);
      if (view !== 1) {
        gl.enable(gl.BLEND);
        gl.drawElements(gl.TRIANGLES, 48294, gl.UNSIGNED_SHORT, 119232 * 2);
      }
    },
    dispose() {
      gl.deleteBuffer(vertices);
      gl.deleteBuffer(indices);
      gl.useProgram(null);
      gl.deleteProgram(program);
    },
  };
}

export async function openModel(root) {
  const canvas = root.querySelector("canvas");
  const image = root.querySelector("img");
  const start = root.querySelector(".launch");
  const controls = root.querySelector(".toolset");
  const note = root.querySelector(".model-note");
  const mesh = await geometry();
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
  if (!gl) throw Error("WebGL unavailable");
  const model = renderer(gl, mesh);
  const listener = new AbortController();
  const options = { signal: listener.signal };
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let yaw, pitch, zoom, layer, frame, drag;
  let visible = true;
  const names = ["Full jaw", "Teeth only", "Half section"];
  function reset() {
    yaw = -0.78;
    pitch = 0.14;
    zoom = 0.67;
    layer = 0;
  }
  function render() {
    frame = 0;
    if (!visible || document.hidden) return;
    const turn = motion.matches ? 0 : Math.min(0.75, scrollY / 720);
    model.draw(yaw + turn, pitch, zoom, layer);
  }
  function request() {
    if (!frame && visible) frame = requestAnimationFrame(render);
  }
  function message() {
    note.textContent = names[layer] + " · Drag or use the arrows to rotate";
  }
  const visibility = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    request();
  });
  const resize = new ResizeObserver(request);
  function close() {
    listener.abort();
    visibility.disconnect();
    resize.disconnect();
    cancelAnimationFrame(frame);
    model.dispose();
    image.hidden = start.hidden = false;
    controls.hidden = canvas.hidden = true;
    note.textContent = "";
    start.focus({ preventScroll: true });
  }
  controls.addEventListener(
    "click",
    (e) => {
      const action = e.target.closest("button")?.dataset.action;
      if (action === "close") return close();
      if (action === "left") yaw -= 0.35;
      if (action === "right") yaw += 0.35;
      if (action === "plus") zoom = Math.min(1.65, zoom + 0.14);
      if (action === "minus") zoom = Math.max(0.4, zoom - 0.14);
      if (action === "layers") layer = (layer + 1) % 3;
      if (action === "rotate") reset();
      message();
      request();
    },
    options,
  );
  root.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") close();
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
        if (e.key === "ArrowUp") pitch -= 0.18;
        if (e.key === "ArrowDown") pitch += 0.18;
        if (e.key === "ArrowLeft") yaw -= 0.26;
        if (e.key === "ArrowRight") yaw += 0.26;
        request();
      }
    },
    options,
  );
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      canvas.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, y: e.clientY, yaw, pitch };
    },
    options,
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (!drag || !canvas.hasPointerCapture(e.pointerId)) return;
      yaw = drag.yaw + (e.clientX - drag.x) * 0.012;
      pitch = drag.pitch + (e.clientY - drag.y) * 0.01;
      request();
    },
    options,
  );
  canvas.addEventListener(
    "lostpointercapture",
    () => {
      drag = null;
    },
    options,
  );
  canvas.addEventListener(
    "webglcontextlost",
    (e) => {
      e.preventDefault();
      close();
      note.textContent = "3D paused. Showing the illustration.";
    },
    options,
  );
  window.addEventListener("scroll", request, { passive: true, ...options });
  document.addEventListener("visibilitychange", request, options);
  resize.observe(canvas);
  visibility.observe(root);
  image.hidden = start.hidden = true;
  controls.hidden = canvas.hidden = false;
  reset();
  render();
  message();
  controls.querySelector("button").focus({ preventScroll: true });
}
