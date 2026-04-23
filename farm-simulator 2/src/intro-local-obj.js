/**
 * intro-local-obj.js
 * Canvas 2D fallback renderer — draws farm OBJ models without WebGL.
 * Shares MODEL_LAYOUT from scene3d.js so the two never drift apart.
 */

// Re-use the same layout defined in scene3d so both files stay in sync.
// If scene3d.js is not available, the FALLBACK_LAYOUT below is used instead.
let INTRO_LAYOUT;
try {
  const mod = await import("./scene3d.js");
  INTRO_LAYOUT = mod.MODEL_LAYOUT.map((item) => ({
    ...item,
    file: `${item.name}.obj`,
  }));
} catch {
  // scene3d.js unavailable — use local fallback copy
  INTRO_LAYOUT = null;
}

const FALLBACK_LAYOUT = [
  // ── Front row
  { file: "SmallBarn.obj",    targetHeight: 4.5, position: [-16, 0,  2], rotationY: 0, palette: { body: "#d63a2a", roof: "#4a4a4a", trim: "#ffffff" } },
  { file: "Silo.obj",         targetHeight: 6.5, position: [-13, 0, -5], rotationY: 0, palette: { body: "#e85a3a", roof: "#f4f4f4" } },
  { file: "Silo_House.obj",   targetHeight: 5.8, position: [ -9, 0, -5], rotationY: 0, palette: { body: "#9db18d", roof: "#556b44" } },
  { file: "Barn.obj",         targetHeight: 5.8, position: [ -7, 0,  3], rotationY: 0, palette: { body: "#d63a2a", roof: "#4a4a4a", trim: "#ffffff" } },
  { file: "animal-pig",       targetHeight: 1.0, position: [-14, 0, 12], rotationY: 0.2, palette: { body: "#f5c4d0" }, isAnimal: true },
  { file: "animal-pig",       targetHeight: 0.8, position: [-15, 0, 11], rotationY: -0.5, palette: { body: "#f5c4d0" }, isAnimal: true },
  { file: "animal-pig",       targetHeight: 0.9, position: [-13, 0, 12.5], rotationY: 0.8, palette: { body: "#f5c4d0" }, isAnimal: true },
  { file: "TowerWindmill.obj",targetHeight: 8.5, position: [ -2, 0, -4], rotationY: 0, palette: { body: "#b08f61", roof: "#5c4f3e" }, spin: true },
  { file: "animal-cow",       targetHeight: 1.6, position: [ -4, 0, 14], rotationY: 0.1, palette: { body: "#4a3428" }, isAnimal: true },
  { file: "animal-cow",       targetHeight: 1.4, position: [ -5, 0, 13], rotationY: -0.2, palette: { body: "#4a3428" }, isAnimal: true },
  { file: "animal-cow",       targetHeight: 1.5, position: [ -2.5, 0, 14.5], rotationY: 0.5, palette: { body: "#4a3428" }, isAnimal: true },
  { file: "animal-cow",       targetHeight: 1.2, position: [ -4.5, 0, 15], rotationY: -0.8, palette: { body: "#4a3428" }, isAnimal: true },
  { file: "BigBarn.obj",      targetHeight: 7.2, position: [  3, 0,  4], rotationY: 0, palette: { body: "#d63a2a", roof: "#4a4a4a", trim: "#ffffff" } },
  { file: "animal-sheep",     targetHeight: 1.1, position: [  5, 0, 12], rotationY: -0.3, palette: { body: "#f0f0e8" }, isAnimal: true },
  { file: "animal-sheep",     targetHeight: 0.9, position: [  4.5, 0, 11], rotationY: 0.4, palette: { body: "#f0f0e8" }, isAnimal: true },
  { file: "animal-sheep",     targetHeight: 1.0, position: [  6, 0, 12.5], rotationY: -0.1, palette: { body: "#f0f0e8" }, isAnimal: true },
  { file: "animal-sheep",     targetHeight: 0.8, position: [  5.5, 0, 10.5], rotationY: 0.6, palette: { body: "#f0f0e8" }, isAnimal: true },
  { file: "Well.obj",         targetHeight: 2.5, position: [  9, 0,  5], rotationY: 0, palette: { body: "#8f7c66", roof: "#a64937" } },
  { file: "animal-duck",      targetHeight: 0.5, position: [ 12, 0, 14], rotationY: 0.2, palette: { body: "#f8f8f0" }, isAnimal: true },
  { file: "animal-duck",      targetHeight: 0.4, position: [ 11.5, 0, 13.5], rotationY: 0.8, palette: { body: "#f8f8f0" }, isAnimal: true },
  { file: "animal-duck",      targetHeight: 0.5, position: [ 12.5, 0, 14.5], rotationY: -0.4, palette: { body: "#f8f8f0" }, isAnimal: true },
  { file: "animal-duck",      targetHeight: 0.45, position: [ 11.2, 0, 14.2], rotationY: 1.2, palette: { body: "#f8f8f0" }, isAnimal: true },
  { file: "animal-duck",      targetHeight: 0.4, position: [ 12.8, 0, 13.6], rotationY: -0.8, palette: { body: "#f8f8f0" }, isAnimal: true },
  { file: "ChickenCoop.obj",  targetHeight: 3.2, position: [ 11, 0,  6], rotationY: 0, palette: { body: "#c84832", roof: "#4a4a4a", trim: "#ffffff" } },
  { file: "animal-chicken",   targetHeight: 0.6, position: [ 19, 0, 12], rotationY: -0.2, palette: { body: "#8b5a3c" }, isAnimal: true },
  { file: "animal-chicken",   targetHeight: 0.5, position: [ 18.5, 0, 11.5], rotationY: 1.5, palette: { body: "#8b5a3c" }, isAnimal: true },
  { file: "animal-chicken",   targetHeight: 0.55, position: [ 19.5, 0, 12.5], rotationY: -1.0, palette: { body: "#8b5a3c" }, isAnimal: true },
  { file: "animal-chicken",   targetHeight: 0.45, position: [ 20, 0, 11], rotationY: 0.5, palette: { body: "#8b5a3c" }, isAnimal: true },
  { file: "animal-chicken",   targetHeight: 0.6, position: [ 18.2, 0, 12.6], rotationY: 2.1, palette: { body: "#8b5a3c" }, isAnimal: true },
  { file: "Windmill.obj",     targetHeight: 7.8, position: [ 14, 0, -3], rotationY: 0, palette: { body: "#9a8a6f", roof: "#4a4a4a" }, spin: true },
  { file: "WaterTower.obj",   targetHeight: 7.5, position: [ 18, 0, -3], rotationY: 0, palette: { body: "#b89a7a", roof: "#6e5d4a" } },
  { file: "OpenBarn.obj",     targetHeight: 6.2, position: [ 22, 0,  4], rotationY: 0, palette: { body: "#d63a2a", roof: "#4a4a4a", trim: "#ffffff" } },

  // ── Back row (doubles the scene depth at Z = -11)
  { file: "OpenBarn.obj",     targetHeight: 6.2, position: [-19, 0, -11], rotationY: 0, palette: { body: "#c84020", roof: "#3d3d3d", trim: "#f0f0f0" } },
  { file: "Silo_House.obj",   targetHeight: 5.8, position: [-12, 0, -11], rotationY: 0, palette: { body: "#8ab07e", roof: "#4a5e35" } },
  { file: "Barn.obj",         targetHeight: 5.8, position: [ -5, 0, -11], rotationY: 0, palette: { body: "#bf3525", roof: "#424242", trim: "#f8f8f8" } },
  { file: "TowerWindmill.obj",targetHeight: 8.5, position: [  2, 0, -11], rotationY: 0, palette: { body: "#c4a26e", roof: "#6e5f4a" }, spin: true },
  { file: "SmallBarn.obj",    targetHeight: 4.5, position: [  8, 0, -11], rotationY: 0, palette: { body: "#d63a2a", roof: "#4a4a4a", trim: "#ffffff" } },
  { file: "WaterTower.obj",   targetHeight: 7.5, position: [ 15, 0, -11], rotationY: 0, palette: { body: "#c4a87a", roof: "#7a6a52" } },
  { file: "Windmill.obj",     targetHeight: 7.8, position: [ 22, 0, -11], rotationY: 0, palette: { body: "#8a7a5f", roof: "#4a4a4a" }, spin: true },
  { file: "trees9.obj",       targetHeight: 12.0, position: [-48, 0, -11], rotationY: 0, isTree: true },
  { file: "trees9.obj",       targetHeight: 14.0, position: [-35, 0,  -8], rotationY: 1.2, isTree: true },
  { file: "trees9.obj",       targetHeight: 11.0, position: [-45, 0,   0], rotationY: -0.8, isTree: true },
  { file: "trees9.obj",       targetHeight: 13.5, position: [-32, 0,   4], rotationY: 0.5, isTree: true },
  { file: "trees9.obj",       targetHeight: 12.5, position: [-42, 0,  10], rotationY: 2.1, isTree: true },
  { file: "trees9.obj",       targetHeight: 13.0, position: [ 40, 0, -11], rotationY: 1.5, isTree: true },
];

// Fence line constants (mirror scene3d.js values)
const FENCE_Z       =  9;   // front fence — in front of buildings
const FENCE_Z_BACK  = -2;   // back fence  — between front and back rows
const FENCE_START_X = -50;
const FENCE_END_X   =  50;

const LAYOUT = INTRO_LAYOUT ?? FALLBACK_LAYOUT;
const OBJ_BASE_PATH = "./assets/imported/quaternius/OBJ/";

// ─── Math helpers ────────────────────────────────────────────────────────────

function hexToRgb(hex) {
  const n = hex.replace("#", "");
  const s = n.length === 3
    ? `${n[0]}${n[0]}${n[1]}${n[1]}${n[2]}${n[2]}`
    : n;
  const v = Number.parseInt(s, 16);
  if (!Number.isFinite(v)) return { r: 170, g: 170, b: 170 };
  return { r: (v >> 16) & 255, g: (v >> 8) & 255, b: v & 255 };
}

function shadeRgb(rgb, lum) {
  const c = Math.max(0, Math.min(1.2, lum));
  return `rgb(${Math.round(rgb.r * c)},${Math.round(rgb.g * c)},${Math.round(rgb.b * c)})`;
}

const sub  = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
const dot  = (a, b) =>  a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const cross = (a, b) => [
  a[1]*b[2] - a[2]*b[1],
  a[2]*b[0] - a[0]*b[2],
  a[0]*b[1] - a[1]*b[0],
];
function normalize(v) {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0]/len, v[1]/len, v[2]/len];
}
function rotateY(v, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [v[0]*c - v[2]*s, v[1], v[0]*s + v[2]*c];
}

// ─── OBJ parsing / loading ───────────────────────────────────────────────────

function parseObj(text) {
  const vertices = [];
  const faces    = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line[0] === "#") continue;

    if (line.startsWith("v ")) {
      const p = line.split(/\s+/);
      if (p.length >= 4)
        vertices.push([+p[1] || 0, +p[2] || 0, +p[3] || 0]);
      continue;
    }

    if (line.startsWith("f ")) {
      const parts   = line.split(/\s+/).slice(1);
      const indices = [];
      for (const part of parts) {
        const raw = Number.parseInt(part.split("/")[0], 10);
        if (!Number.isFinite(raw)) continue;
        const idx = raw < 0 ? vertices.length + raw : raw - 1;
        if (idx >= 0 && idx < vertices.length) indices.push(idx);
      }
      for (let i = 1; i < indices.length - 1; i++)
        faces.push([indices[0], indices[i], indices[i + 1]]);
    }
  }
  return { vertices, faces };
}

function normalizeMesh(mesh, targetHeight) {
  const min = [ Infinity,  Infinity,  Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const v of mesh.vertices) {
    for (let i = 0; i < 3; i++) {
      if (v[i] < min[i]) min[i] = v[i];
      if (v[i] > max[i]) max[i] = v[i];
    }
  }
  const cx    = (min[0] + max[0]) * 0.5;
  const cz    = (min[2] + max[2]) * 0.5;
  const scale = targetHeight / Math.max(0.001, max[1] - min[1]);
  return {
    vertices: mesh.vertices.map((v) => [
      (v[0] - cx)    * scale,
      (v[1] - min[1]) * scale,
      (v[2] - cz)    * scale,
    ]),
    faces: mesh.faces,
  };
}

function createAnimalMesh(targetHeight) {
  const bodyWidth  = targetHeight * 0.55;
  const bodyDepth  = targetHeight * 0.9;   // animals are longer than they are tall
  const bodyHeight = targetHeight * 0.55;
  const legHeight  = targetHeight * 0.35;
  const headSize   = targetHeight * 0.32;

  const vertices = [];
  const faces    = [];

  // Body — sits on top of legs, so y starts at legHeight
  const hw = bodyWidth  / 2;
  const hd = bodyDepth  / 2;
  const bh = bodyHeight;
  const ly = legHeight;
  vertices.push(
    [-hw, ly,      -hd], [ hw, ly,      -hd], [ hw, ly,       hd], [-hw, ly,       hd], // bottom
    [-hw, ly + bh, -hd], [ hw, ly + bh, -hd], [ hw, ly + bh,  hd], [-hw, ly + bh,  hd], // top
  );
  faces.push(
    [0,2,1],[0,3,2],   // bottom
    [4,5,6],[4,6,7],   // top
    [0,1,5],[0,5,4],   // front (-Z)
    [3,6,2],[3,7,6],   // back  (+Z) -- note winding
    [0,4,7],[0,7,3],   // left
    [1,2,6],[1,6,5],   // right
  );

  // Head — forward in -Z, at upper body height
  const headY   = ly + bh * 0.65;
  const headFwd = hd + headSize * 0.4;   // in front of body along -Z
  const hs      = headSize / 2;
  const b       = vertices.length;
  vertices.push(
    [-hs, headY - hs, -headFwd - hs], [ hs, headY - hs, -headFwd - hs],
    [ hs, headY - hs, -headFwd + hs], [-hs, headY - hs, -headFwd + hs],
    [-hs, headY + hs, -headFwd - hs], [ hs, headY + hs, -headFwd - hs],
    [ hs, headY + hs, -headFwd + hs], [-hs, headY + hs, -headFwd + hs],
  );
  faces.push(
    [b,b+2,b+1],[b,b+3,b+2],
    [b+4,b+5,b+6],[b+4,b+6,b+7],
    [b,b+1,b+5],[b,b+5,b+4],
    [b+3,b+6,b+2],[b+3,b+7,b+6],
    [b,b+4,b+7],[b,b+7,b+3],
    [b+1,b+2,b+6],[b+1,b+6,b+5],
  );

  // Four legs
  const legW = bodyWidth * 0.18;
  const lh   = legW / 2;
  const legPositions = [
    [-hw * 0.55, -hd * 0.5],
    [ hw * 0.55, -hd * 0.5],
    [-hw * 0.55,  hd * 0.5],
    [ hw * 0.55,  hd * 0.5],
  ];
  for (const [lx, lz] of legPositions) {
    const lb = vertices.length;
    vertices.push(
      [lx-lh, 0,       lz-lh], [lx+lh, 0,       lz-lh],
      [lx+lh, 0,       lz+lh], [lx-lh, 0,       lz+lh],
      [lx-lh, legHeight, lz-lh], [lx+lh, legHeight, lz-lh],
      [lx+lh, legHeight, lz+lh], [lx-lh, legHeight, lz+lh],
    );
    faces.push(
      [lb,lb+1,lb+5],[lb,lb+5,lb+4],
      [lb+1,lb+2,lb+6],[lb+1,lb+6,lb+5],
      [lb+2,lb+3,lb+7],[lb+2,lb+7,lb+6],
      [lb+3,lb,lb+4],[lb+3,lb+4,lb+7],
      [lb+4,lb+5,lb+6],[lb+4,lb+6,lb+7],
    );
  }

  return { vertices, faces };
}

function createTreeMesh(targetHeight) {
  const trunkW = targetHeight * 0.15;
  const trunkH = targetHeight * 0.4;
  const leavesW = targetHeight * 0.6;
  const leavesH = targetHeight * 0.6;
  
  const vertices = [];
  const faces = [];
  
  const tw = trunkW / 2;
  vertices.push(
    [-tw, 0, -tw], [tw, 0, -tw], [tw, 0, tw], [-tw, 0, tw],
    [-tw, trunkH, -tw], [tw, trunkH, -tw], [tw, trunkH, tw], [-tw, trunkH, tw]
  );
  faces.push(
    [0,2,1],[0,3,2], [4,5,6],[4,6,7],
    [0,1,5],[0,5,4], [3,6,2],[3,7,6],
    [0,4,7],[0,7,3], [1,2,6],[1,6,5]
  );
  
  const lw = leavesW / 2;
  const b = vertices.length;
  vertices.push(
    [-lw, trunkH, -lw], [lw, trunkH, -lw], [lw, trunkH, lw], [-lw, trunkH, lw],
    [-lw, trunkH + leavesH, -lw], [lw, trunkH + leavesH, -lw], [lw, trunkH + leavesH, lw], [-lw, trunkH + leavesH, lw]
  );
  faces.push(
    [b,b+2,b+1],[b,b+3,b+2], [b+4,b+5,b+6],[b+4,b+6,b+7],
    [b,b+1,b+5],[b,b+5,b+4], [b+3,b+6,b+2],[b+3,b+7,b+6],
    [b,b+4,b+7],[b,b+7,b+3], [b+1,b+2,b+6],[b+1,b+6,b+5]
  );
  
  return { vertices, faces };
}

async function loadMesh(file, targetHeight) {
  const res = await fetch(`${OBJ_BASE_PATH}${file}`);
  if (!res.ok) throw new Error(`HTTP ${res.status} loading ${file}`);
  return normalizeMesh(parseObj(await res.text()), targetHeight);
}

// ─── Drawing helpers ─────────────────────────────────────────────────────────

function drawBackdrop(ctx, w, h) {
  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0,    "#85c5f5");
  sky.addColorStop(0.48, "#c8e8fc");
  sky.addColorStop(1,    "#cce8ad");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Sun disc
  const sunX = w * 0.72, sunY = h * 0.18;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, h * 0.12);
  sunGrad.addColorStop(0,   "rgba(255,240,160,0.85)");
  sunGrad.addColorStop(0.4, "rgba(255,220,100,0.35)");
  sunGrad.addColorStop(1,   "rgba(255,200, 60,0)");
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, w, h);

  // Ground plane — horizon matches the 3D camera projection (lookAt Y=2, camY=14 → ~57%)
  ctx.fillStyle = "rgba(90,145,60,0.4)";
  ctx.fillRect(0, h * 0.57, w, h * 0.43);

  // Dirt path — a horizontal lane running parallel to the fence line (along X axis).
  // The path is at world Z=11, fence is at Z=9. Camera pans along X axis.
  // We draw a horizontal strip across the screen at a fixed Y position.
  // Being just outside the fence, it renders slightly lower on the screen than the fence.
  const pathY      = h * 0.70;   // vertical position on screen (below horizon and fence)
  const pathHeight = h * 0.035;  // thickness of the path strip
  ctx.fillStyle = "rgba(185,155,90,0.75)";
  ctx.fillRect(0, pathY - pathHeight / 2, w, pathHeight);

  // Wheel ruts — two horizontal lines within the path
  const rutHeight = pathHeight * 0.18;
  for (const offset of [-0.3, 0.3]) {
    ctx.fillStyle = "rgba(155,120,60,0.5)";
    ctx.fillRect(0, pathY + offset * pathHeight - rutHeight / 2, w, rutHeight);
  }
}

function drawLoadingState(ctx, w, h, message, loaded, total) {
  drawBackdrop(ctx, w, h);

  // Panel
  const px = w * 0.26, py = h * 0.36, pw = w * 0.48, ph = h * 0.26;
  ctx.fillStyle = "rgba(255,255,255,0.88)";
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = "rgba(25,54,36,0.25)";
  ctx.lineWidth = 1;
  ctx.strokeRect(px, py, pw, ph);

  ctx.fillStyle = "#1e3d28";
  ctx.font = "bold 18px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Building 3D scene…", w * 0.5, py + ph * 0.34);

  ctx.font = "13px Trebuchet MS, sans-serif";
  ctx.fillStyle = "#3a5c40";
  ctx.fillText(message, w * 0.5, py + ph * 0.58);

  // Progress bar
  if (total > 0) {
    const bx = px + pw * 0.1, by = py + ph * 0.74;
    const bw = pw * 0.8,      bh = 8;
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = "#4a8c5c";
    ctx.fillRect(bx, by, bw * (loaded / total), bh);
  }

  ctx.textAlign = "left";
}

// ─── Camera sequences (mirrors scene3d.js) ───────────────────────────────────

/** Three-phase sweep: left → right → left → ease to centre and hold */
function getCinematicPanCamera(frameTime) {
  const t = Math.min(1, frameTime / 18000);
  function smooth(x) { return x * x * (3 - 2 * x); }

  let trackX;
  if (t < 0.4) {
    trackX = -20 + 42 * smooth(t / 0.4);         // ←→ left → right
  } else if (t < 0.8) {
    trackX = 22 - 42 * smooth((t - 0.4) / 0.4);  // →← right → left
  } else {
    trackX = -20 + 20 * smooth((t - 0.8) / 0.2); // ease back to centre
  }
  return { pos: [trackX - 8, 8, 22], target: [trackX, 1, 0] };
}

function ease(t) { return t * t * (3 - 2 * t); }

function getAlternateCinematicCamera(frameTime) {
  const t = (frameTime * 0.00015) % 1;

  if (t < 0.3) {
    const p = ease(t / 0.3);
    return {
      pos:    [18 - p*6, 4 + p*8, 5 - p*3],
      target: [11.2 - p*8, 4 + p, -1.5 - p*3],
    };
  }
  if (t < 0.55) {
    const p     = (t - 0.3) / 0.25;
    const angle = Math.PI * 0.3 + p * Math.PI * 0.6;
    const r     = 20 - p * 2;
    return {
      pos:    [Math.cos(angle)*r, 11 + Math.sin(p*Math.PI)*3, Math.sin(angle)*r],
      target: [-2 + p*4, 3.5 - p, -2 + p*2],
    };
  }
  if (t < 0.8) {
    const p = 1 - (1 - (t-0.55)/0.25) ** 2;
    return {
      pos:    [-18 + p*5, 14 - p*6, 12 - p*18],
      target: [-8.5 + p*3, 4 - p*1.5, -9 + p*4],
    };
  }
  const p = ease((t - 0.8) / 0.2);
  return {
    pos:    [-13 + p*13, 8 + p*10, -6 + p*27],
    target: [-5.5 + p*5.5, 2.5 + p*0.5, -5 + p*5],
  };
}

// ─── Public API ──────────────────────────────────────────────────────────────

export function initFallbackObjIntro(canvas) {
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return { renderFrame: () => {}, renderIntroFrame: () => {}, resize: () => {}, dispose: () => {} };

  // ── State ──
  const state = {
    loading:        true,
    failed:         false,
    loadingMessage: "Loading OBJ files…",
    loadedCount:    0,
    models:         [],
  };

  // Delta-time windmill accumulator
  let windAccum    = 0;
  let lastFrameTs  = 0;

  // ── Asset loading ──
  // Load fence tile once, then tile it across the scene to build a continuous line.
  async function loadFenceTiles() {
    const fenceMesh = await loadMesh("Fence.obj", 1.8);
    let minX = Infinity, maxX = -Infinity;
    for (const v of fenceMesh.vertices) {
      if (v[0] < minX) minX = v[0];
      if (v[0] > maxX) maxX = v[0];
    }
    const tileWidth = Math.max(0.5, maxX - minX);
    const tiles = [];
    // Tile fence along both the front (Z=9) and back (Z=-2) fence lines
    for (const fz of [FENCE_Z, FENCE_Z_BACK]) {
      let x = FENCE_START_X;
      while (x <= FENCE_END_X) {
        tiles.push({
          file: "Fence.obj",
          targetHeight: 1.8,
          position: [x + tileWidth * 0.5, 0, fz],
          rotationY: 0,
          paletteRgb: { body: { r: 230, g: 230, b: 225 } },
          mesh: fenceMesh,
        });
        x += tileWidth;
      }
    }
    
    // Add side (vertical) fences
    for (const fx of [FENCE_START_X, FENCE_END_X]) {
      let z = FENCE_Z_BACK;
      while (z <= FENCE_Z) {
        tiles.push({
          file: "Fence.obj",
          targetHeight: 1.8,
          position: [fx, 0, z + tileWidth * 0.5],
          rotationY: Math.PI / 2,
          paletteRgb: { body: { r: 230, g: 230, b: 225 } },
          mesh: fenceMesh,
        });
        z += tileWidth;
      }
    }
    
    return tiles;
  }

  Promise.all([
    loadFenceTiles().catch(() => []),
    ...LAYOUT.map(async (layout) => {
      const file = layout.file ?? `${layout.name}.obj`;
      state.loadingMessage = `Loading ${file}…`;

      let mesh;
      
      // For animals and trees, create simple geometric shapes instead of loading huge OBJs
      if (layout.isAnimal) {
       mesh = normalizeMesh(createAnimalMesh(layout.targetHeight), layout.targetHeight);
      } else if (layout.isTree) {
       mesh = normalizeMesh(createTreeMesh(layout.targetHeight), layout.targetHeight);
      } else {
        mesh = await loadMesh(file, layout.targetHeight);
      }

      const paletteRgb = {};
      if (layout.palette) {
        if (layout.palette.body) paletteRgb.body = hexToRgb(layout.palette.body);
        if (layout.palette.roof) paletteRgb.roof = hexToRgb(layout.palette.roof);
        if (layout.palette.trim) paletteRgb.trim = hexToRgb(layout.palette.trim);
      }

      state.loadedCount += 1;
      const items = [{ ...layout, file, paletteRgb, mesh }];

      // Procedurally add blades for windmills so we don't spin the whole building
      if ((layout.name || "").toLowerCase().includes("windmill")) {
        const span = layout.targetHeight * 0.38;
        const width = layout.targetHeight * 0.05;
        const hubY = layout.targetHeight * 0.75;
        const hubZ = layout.targetHeight * 0.2; // pushed forward so it doesn't clip the tower
        const verts = [
          [-width, hubY - span, hubZ], [width, hubY - span, hubZ], [width, hubY + span, hubZ], [-width, hubY + span, hubZ],
          [-span, hubY - width, hubZ], [span, hubY - width, hubZ], [span, hubY + width, hubZ], [-span, hubY + width, hubZ]
        ];
        const faces = [
          [0,1,2], [0,2,3], [0,2,1], [0,3,2],
          [4,5,6], [4,6,7], [4,6,5], [4,7,6]
        ];
        items.push({
          position: layout.position,
          rotationY: layout.rotationY,
          isBlade: true,
          hubY,
          mesh: { vertices: verts, faces },
          paletteRgb: { body: { r: 50, g: 45, b: 40 } }
        });
      }
      return items;
    }),
  ])
    .then(([fenceTiles, ...models]) => {
      state.models  = [...fenceTiles, ...models.flat()];
      state.loading = false;
    })
    .catch((err) => {
      console.error("Local OBJ loading failed", err);
      state.loading        = false;
      state.failed         = true;
      state.loadingMessage = "Could not load assets.";
    });

  // ── Resize via ResizeObserver ──
  function applySize() {
    const w = canvas.clientWidth  || canvas.width;
    const h = canvas.clientHeight || canvas.height;
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width  = w;
      canvas.height = h;
    }
  }

  applySize();
  const resizeObserver = new ResizeObserver(applySize);
  resizeObserver.observe(canvas);

  // ── Core rasteriser ──
  function rasterise(frameTime, getCamera) {
    const w = canvas.width;
    const h = canvas.height;

    if (state.loading || state.failed) {
      drawLoadingState(ctx, w, h, state.loadingMessage, state.loadedCount, LAYOUT.length);
      return;
    }

    drawBackdrop(ctx, w, h);

    // Delta-time windmill rotation
    const dt     = Math.min(frameTime - lastFrameTs, 100);
    lastFrameTs  = frameTime;
    windAccum   += dt * 0.002;  // match scene3d.js speed: ~2 rad/s

    const { pos: cameraPos, target } = getCamera(frameTime);
    const forward  = normalize(sub(target, cameraPos));
    const right    = normalize(cross(forward, [0, 1, 0]));
    const up       = cross(right, forward);
    const lightDir = normalize([0.5, 0.9, 0.28]);
    const focal    = Math.min(w, h) * 1.08;
    const near     = 0.2;
    const cx       = w * 0.5;
    const cy       = h * 0.57;

    const polygons = [];

    for (const model of state.models) {
      const rotY = model.rotationY;

      const worldVerts = model.mesh.vertices.map((v) => {
        let vx = v[0], vy = v[1], vz = v[2];
        if (model.isBlade) {
          // Spin blades around the Z axis relative to their hub
          const ca = Math.cos(-windAccum), sa = Math.sin(-windAccum);
          const ox = vx, oy = vy - model.hubY;
          vx = ox * ca - oy * sa;
          vy = ox * sa + oy * ca + model.hubY;
        }
        const r = rotateY([vx, vy, vz], rotY);
        return [r[0] + model.position[0], r[1] + model.position[1], r[2] + model.position[2]];
      });

      for (const face of model.mesh.faces) {
        const w1 = worldVerts[face[0]];
        const w2 = worldVerts[face[1]];
        const w3 = worldVerts[face[2]];
        if (!w1 || !w2 || !w3) continue;

        const c1 = sub(w1, cameraPos);
        const c2 = sub(w2, cameraPos);
        const c3 = sub(w3, cameraPos);

        const z1 = dot(c1, forward);
        const z2 = dot(c2, forward);
        const z3 = dot(c3, forward);
        if (z1 < near || z2 < near || z3 < near) continue;

        const pts = [
          [cx + (dot(c1, right) * focal) / z1, cy - (dot(c1, up) * focal) / z1],
          [cx + (dot(c2, right) * focal) / z2, cy - (dot(c2, up) * focal) / z2],
          [cx + (dot(c3, right) * focal) / z3, cy - (dot(c3, up) * focal) / z3],
        ];

        const normal = normalize(cross(sub(w2, w1), sub(w3, w1)));

        // ── Back-face culling: skip triangles facing away from the camera ──
        // This eliminates dark interior-frame faces that bleed through exterior walls.
        const faceToCamera = sub(cameraPos, w1);
        if (dot(normal, faceToCamera) <= 0) continue;

        const lum    = Math.max(0.30, Math.min(1.18, dot(normal, lightDir) * 0.70 + 0.45));

        // Colour selection heuristic
        const p           = model.paletteRgb ?? {};
        let   faceColor   = p.body ?? { r: 170, g: 170, b: 170 };
        const avgY        = (w1[1] + w2[1] + w3[1]) / 3;
        const heightRatio = (avgY - model.position[1]) / model.targetHeight;

       if (model.isAnimal) {
  faceColor = p.body ?? { r: 200, g: 180, b: 170 };
} else if (model.isTree) {
  faceColor = avgY > model.targetHeight * 0.35 ? { r: 76, g: 130, b: 64 } : { r: 92, g: 64, b: 51 };
} else if (model.file?.includes("Silo")) {
  if (heightRatio > 0.72 && p.roof) faceColor = p.roof;
} else if (model.file?.includes("Barn") || model.file?.includes("Coop")) {
  if (normal[1] > 0.5 && p.roof)         faceColor = p.roof;
  else if (heightRatio < 0.12 && p.trim)  faceColor = p.trim;
} else if (p.roof && normal[1] > 0.7) {
  faceColor = p.roof;
}

        polygons.push({ pts, depth: (z1 + z2 + z3) / 3, fill: shadeRgb(faceColor, lum) });
      }
    }

    // Painter's algorithm
    polygons.sort((a, b) => b.depth - a.depth);

    for (const poly of polygons) {
      ctx.beginPath();
      ctx.moveTo(poly.pts[0][0], poly.pts[0][1]);
      ctx.lineTo(poly.pts[1][0], poly.pts[1][1]);
      ctx.lineTo(poly.pts[2][0], poly.pts[2][1]);
      ctx.closePath();
      ctx.fillStyle = poly.fill;
      ctx.fill();
      // Stroke matches fill — prevents hairline pixel gaps without showing a wireframe skeleton
      ctx.strokeStyle = poly.fill;
      ctx.lineWidth   = 0.7;
      ctx.stroke();
    }
  }

  function renderIntroFrame(frameTime = 0) {
    rasterise(frameTime, getCinematicPanCamera);
  }

  function renderAlternateIntro(frameTime = 0) {
    rasterise(frameTime, getAlternateCinematicCamera);
  }

  function dispose() {
    resizeObserver.disconnect();
  }

  return {
    /** Default entry-point — stable left→right cinematic pan */
    renderFrame:          renderIntroFrame,
    renderIntroFrame,
    renderAlternateIntro,
    resize:  applySize,
    dispose,
    get isLoaded()    { return !state.loading && !state.failed; },
    get loadedCount() { return state.loadedCount; },
    get totalCount()  { return LAYOUT.length; },
  };
}