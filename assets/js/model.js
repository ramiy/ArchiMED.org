// BodyParts3D / Anatomography © DBCLS, adapted by OrganUI, repacked here.
// CC BY-SA 2.1 Japan. See /about/#credits and assets/models/README.md.
import { jawBranches } from "./jaw-branches.js";
import { addImplant } from "./jaw-implant.js";

const vertex = `
  attribute vec3 position;
  attribute vec3 normal;
  attribute float group;
  attribute float radius;
  uniform float pixel;
  uniform vec2 angle;
  uniform float scale;
  varying vec3 n;
  varying float kind;
  varying vec3 point;
  varying float depth;
  varying vec3 stroke;
  void main(){
    float s=sin(angle.x), c=cos(angle.x), a=cos(angle.y), b=sin(angle.y);
    mat3 rot=mat3(c,b*s,-a*s, 0.,a,b, s,-b*c,a*c);
    point=position;
    if(group<6.){
      point/=16000.;
      if(group==0. || group==2.) point.y+=.12;
    }
    vec3 eye=rot*point;
    n=rot*normal;
    depth=eye.z;
    stroke=vec3(0.);
    if(group>=6.){
      // Keep fine branches antialiased even at phone sizes.
      float width=abs(radius)*scale/pixel;
      float edge=sign(radius)*(5.*width+1.5);
      eye.xy+=vec2(-n.y,n.x)/max(length(n.xy),.00001)*edge*pixel/scale;
      stroke=vec3(edge,width,smoothstep(.001,.009,abs(radius)));
    }
    gl_Position=vec4(eye.x*.8*scale,(eye.y+.1)*scale,-eye.z*.3,1.);
    kind=group;
  }`;
const fragment = `
  precision highp float;
  varying vec3 n;
  varying vec3 point;
  varying float depth;
  varying vec3 stroke;
  varying float kind;
  uniform float layer;
  const vec3 boneBlue=vec3(.045,.62,1.);
  // A warped cellular field anchored in model space gives the translucent
  // shell a fine, porous structure as the jaw turns.
  float lattice(vec3 p){
    p+=.22*sin(p.yzx*2.+sin(p.zxy*1.8));
    vec3 cell=floor(p);
    vec3 f=fract(p);
    float first=2., second=2.;
    for(int i=0;i<8;i++){
      vec3 corner=mod(floor(float(i)/vec3(1.,2.,4.)),2.);
      vec3 h=fract((cell+corner)*vec3(.1031,.1030,.0973));
      h+=dot(h,h.yxz+33.33);
      vec3 jitter=fract((h.xxy+h.yxx)*h.zyx)-.5;
      vec3 d=corner-f+.72*jitter;
      float dist=dot(d,d);
      second=min(second,max(first,dist));
      first=min(first,dist);
    }
    return (1.-smoothstep(0.,.25,second-first))*(1.-smoothstep(.38,.85,first));
  }
  void main(){
    if(layer==2. && point.x>0.) discard;
    float nearSide=smoothstep(-.9,.7,depth);
    if(kind>5.5){
      float r=abs(stroke.x), w=stroke.y;
      // A fine white reflection, a blue edge and a much softer outer glow.
      float core=1.-smoothstep(.06*w,.68*w+.74,r);
      float edge=1.-smoothstep(.4*w,1.4*w+.8,r);
      float halo=exp2(-4.*r*r/pow(5.*w+1.5,2.));
      float shine=1.-abs(dot(normalize(n),normalize(vec3(-.45,.75,.65))));
      float glint=.5+.5*sin(dot(point,vec3(26.,33.,41.))+sin(point.y*87.));
      float brightness=layer==2. ? .87 : .035+.965*nearSide;
      float coverage=brightness*min(1.,w*1.65)*mix(.35,1.,stroke.z);
      vec3 light=vec3(.96,1.,1.)*core*(.34+.31*shine+.25*glint);
      light+=vec3(.09,.65,1.)*(.39*edge+.32*halo);
      gl_FragColor=vec4(light*coverage,coverage*min(1.,core+.39*edge+.32*halo));
      return;
    }
    vec3 N=normalize(n);
    float rim=pow(1.-abs(N.z),2.);
    float diffuse=max(dot(N,normalize(vec3(-.45,.75,.65))),0.);
    float reflected=pow(max(dot(N,normalize(vec3(-.25,.4,.9))),0.),28.);
    if(kind>3.5){
      vec3 crown=vec3(.96,.30,.01)+vec3(.33,.46,.14)*diffuse+vec3(.42,.63,.38)*rim;
      vec3 metal=vec3(.77,.32,.02)+vec3(.65,.67,.62)*diffuse+vec3(.56,.57,.49)*rim;
      vec3 color=kind<4.5 ? crown : metal;
      gl_FragColor=vec4((color+.43*reflected)*(.58+.42*nearSide),1.);
    }else if(kind<1.5){
      vec3 color=vec3(.32,.56,.77)+vec3(.54,.39,.22)*diffuse+vec3(.43,.54,.61)*rim;
      color+=.39*reflected;
      gl_FragColor=vec4(color*(.58+.42*nearSide),1.);
    }else{
      float fade=1.-smoothstep(.45,1.23,point.y);
      // Let the thread highlights show through the nearby bone.
      float distanceToImplant=length(point-vec3(.52,-.90,.395));
      fade*=.46+.54*smoothstep(.21,.34,distanceToImplant);
      float web=lattice(point*24.)+.6*lattice(point*46.);
      web*=.62+.30*sin(12.*point.x+6.*sin(4.*point.z)+5.*point.y);
      web*=1.-.48*smoothstep(.7,1.12,abs(point.x));
      float glow=.12+diffuse*.20+rim*1.42+web*.43;
      vec3 color=boneBlue*glow+vec3(.36,.32,.37)*rim+vec3(.12,.17,.22)*web*web;
      gl_FragColor=vec4(color,fade*(.52+.36*rim+.10*web));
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
  return addImplant(new Uint8Array(data, 4, count * 10), new Uint16Array(data, 4 + count * 10));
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
  const { toothIndexCount } = mesh;
  const branches = jawBranches();
  const branchCount = branches.faces.length;
  const paths = upload(gl.ARRAY_BUFFER, branches.vertices);
  const strips = upload(gl.ELEMENT_ARRAY_BUFFER, branches.faces);
  const attribute = (name) => gl.getAttribLocation(program, name);
  const position = attribute("position"),
    normal = attribute("normal"),
    group = attribute("group"),
    radius = attribute("radius");
  for (const id of [position, normal, group]) gl.enableVertexAttribArray(id);
  function bindGeometry(detail) {
    gl.bindBuffer(gl.ARRAY_BUFFER, detail ? paths : vertices);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, detail ? strips : indices);
    if (detail) {
      gl.enableVertexAttribArray(radius);
      gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 32, 0);
      gl.vertexAttribPointer(normal, 3, gl.FLOAT, false, 32, 12);
      gl.vertexAttribPointer(group, 1, gl.FLOAT, false, 32, 24);
      gl.vertexAttribPointer(radius, 1, gl.FLOAT, false, 32, 28);
    } else {
      gl.disableVertexAttribArray(radius);
      gl.vertexAttribPointer(position, 3, gl.SHORT, false, 10, 0);
      gl.vertexAttribPointer(normal, 3, gl.BYTE, true, 10, 6);
      gl.vertexAttribPointer(group, 1, gl.UNSIGNED_BYTE, false, 10, 9);
    }
  }
  bindGeometry(false);
  const uniform = (name) => gl.getUniformLocation(program, name);
  const angle = uniform("angle"),
    scale = uniform("scale"),
    pixel = uniform("pixel"),
    layer = uniform("layer");
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  return {
    draw({ yaw, pitch, zoom, view, width }) {
      if (width !== gl.canvas.width) {
        gl.canvas.width = width;
        gl.canvas.height = Math.round(width * 0.8);
      }
      gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
      gl.uniform2f(angle, yaw, pitch);
      gl.uniform1f(scale, zoom);
      gl.uniform1f(pixel, 2 / gl.canvas.height);
      gl.uniform1f(layer, view);
      gl.disable(gl.BLEND);
      gl.drawElements(gl.TRIANGLES, toothIndexCount, gl.UNSIGNED_SHORT, 0);
      if (view !== 1) {
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        // Mark the visible bone so the network stays inside the silhouette
        // and never paints over exposed crowns, including in half section.
        gl.enable(gl.STENCIL_TEST);
        gl.stencilFunc(gl.ALWAYS, 1, 1);
        gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
        gl.drawElements(gl.TRIANGLES, 48294, gl.UNSIGNED_SHORT, toothIndexCount * 2);
        gl.stencilFunc(gl.EQUAL, 1, 1);
        gl.disable(gl.CULL_FACE);
        gl.disable(gl.DEPTH_TEST);
        // Screen the light onto the bone so intersecting branches brighten each other.
        gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_COLOR, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        bindGeometry(true);
        gl.drawElements(gl.TRIANGLES, branchCount, gl.UNSIGNED_SHORT, 0);
        bindGeometry(false);
        gl.enable(gl.DEPTH_TEST);
        gl.enable(gl.CULL_FACE);
        gl.disable(gl.STENCIL_TEST);
      }
    },
    dispose() {
      gl.deleteBuffer(vertices);
      gl.deleteBuffer(indices);
      gl.deleteBuffer(paths);
      gl.deleteBuffer(strips);
      gl.useProgram(null);
      gl.deleteProgram(program);
    },
  };
}

async function createRenderer(canvas) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, stencil: true });
  if (!gl?.getContextAttributes()?.stencil) throw Error("WebGL stencil unavailable");
  return renderer(gl, await geometry());
}

// The same module runs in the worker and provides the main-thread fallback.
if (typeof document === "undefined") {
  let model;
  self.onmessage = async ({ data }) => {
    if (data.canvas) {
      const canvas = data.canvas;
      async function start() {
        try {
          model = await createRenderer(canvas);
          self.postMessage("ready");
        } catch {
          self.postMessage("failed");
        }
      }
      canvas.addEventListener("webglcontextlost", (event) => {
        event.preventDefault();
        model?.dispose();
        model = null;
        self.postMessage("lost");
      });
      canvas.addEventListener("webglcontextrestored", start);
      await start();
    } else if (model) {
      model.draw(data);
      self.postMessage("drawn");
    }
  };
}

export async function openModel(root) {
  let canvas = root.querySelector("canvas");
  const controls = root.querySelector(".toolset");
  const note = root.querySelector(".model-note");
  let worker, model;
  if (canvas.transferControlToOffscreen && typeof Worker !== "undefined") {
    try {
      worker = new Worker(import.meta.url, { type: "module" });
      await new Promise((resolve, reject) => {
        worker.onerror = reject;
        worker.onmessage = ({ data }) => data === "ready" ? resolve() : reject();
        const offscreen = canvas.transferControlToOffscreen();
        worker.postMessage({ canvas: offscreen }, [offscreen]);
      });
    } catch {
      worker?.terminate();
      worker = null;
      // A transferred canvas cannot acquire a main-thread context.
      const replacement = canvas.cloneNode();
      canvas.replaceWith(replacement);
      canvas = replacement;
    }
  }
  if (!worker) model = await createRenderer(canvas);
  const listener = new AbortController();
  const options = { signal: listener.signal };
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let yaw, pitch, zoom, layer, frame, drag;
  let visible = true;
  let width = 0;
  let drawing = false;
  let pending = false;
  const names = ["Full jaw", "Teeth only", "Half section"];
  function reset() {
    yaw = -0.92;
    pitch = 0.07;
    zoom = 0.65;
    layer = 0;
  }
  function render() {
    frame = 0;
    if (!visible || document.hidden || !width) return;
    if (drawing) {
      pending = true;
      return;
    }
    const turn = motion.matches ? 0 : Math.min(0.75, scrollY / 720);
    const state = { yaw: yaw + turn, pitch, zoom, view: layer, width };
    if (worker) {
      drawing = true;
      worker.postMessage(state);
    } else {
      model.draw(state);
    }
  }
  function request() {
    if (!frame && visible) frame = requestAnimationFrame(render);
  }
  function message() {
    const detail = [
      "Full jaw with an amber dental implant, nerves and blood vessels",
      "Teeth only, including an amber dental implant",
      "Half section with nerves and blood vessels",
    ][layer];
    canvas.setAttribute(
      "aria-label",
      "Illustrative 3D jaw model. " + detail + ". Use the controls below or drag to rotate.",
    );
    note.textContent = names[layer] + " · Drag or use the arrows to rotate";
  }
  const visibility = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    request();
  });
  const resize = new ResizeObserver(([entry]) => {
    width = Math.min(1600, Math.round(entry.contentRect.width * Math.min(2, devicePixelRatio)));
    request();
  });
  controls.addEventListener(
    "click",
    (e) => {
      const action = e.target.closest("button")?.dataset.action;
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
  function pause() {
    controls.inert = true;
    note.textContent = "3D model paused.";
  }
  function resume() {
    controls.inert = false;
    message();
    request();
  }
  if (worker) {
    worker.onmessage = ({ data }) => {
      drawing = false;
      if (data === "lost") {
        pause();
      } else if (data === "ready") {
        resume();
      } else if (data === "failed") {
        worker.terminate();
        root.hidden = true;
      } else if (pending) {
        pending = false;
        request();
      }
    };
  } else {
    canvas.addEventListener(
      "webglcontextlost",
      (e) => {
        e.preventDefault();
        listener.abort();
        visibility.disconnect();
        resize.disconnect();
        cancelAnimationFrame(frame);
        model.dispose();
        canvas.hidden = true;
        pause();
        canvas.addEventListener(
          "webglcontextrestored",
          () => {
            openModel(root).catch(() => {
              root.hidden = true;
            });
          },
          { once: true },
        );
      },
      options,
    );
  }
  window.addEventListener("scroll", request, { passive: true, ...options });
  document.addEventListener("visibilitychange", request, options);
  resize.observe(canvas);
  visibility.observe(root);
  canvas.hidden = false;
  reset();
  resume();
}
