/**
 * rtx5090Card.js — Photorealistic NVIDIA GeForce RTX 5090 Founders Edition (Three.js)
 *
 * Built from the real 2-slot (304 × 137 × 40 mm) Blackwell FE design:
 * - Rounded gunmetal "exoskeleton" frame with a machined silver streamliner inlay
 * - Twin 7-blade front axial intake fans with white-lit inlet rings and a central spine
 * - Twin flow-through exhaust impellers recessed behind circular cutouts in the rear frame
 * - Dense 112-fin nickel-plated fin stack with a full-width vapor chamber and 5 heat pipes
 * - V-notched matte PCB with GB202-300 silicon die, 16× GDDR7 (32 GB) chips, 24 chokes,
 *   polymer capacitors, SMD arrays and gold test pads
 * - Die-cast thermal midplate with silicone pads, rounded gunmetal backplate with stamped
 *   X-truss, twin mesh flow-through vents and spring-steel X-clamp
 * - 2-slot stainless I/O bracket with 3× DisplayPort 2.1b + HDMI 2.1b, gold PCIe 5.0 x16
 *   fingers, and the recessed angled 12V-2×6 power connector with white "GEFORCE RTX 5090"
 *   illuminated edge logo
 */

import * as THREE from "three";
import {
  brushedMetalTexture,
  brushedRoughnessTexture,
  createRoundedFrameGeometry,
  createSweptFanBladeGeometry,
  addMesh,
  createAxialFan,
  addScrewRing,
} from "./gpuCardHelpers.js?v=26";

// ---------------------------------------------------------------------------
// Procedural Hardware Textures (RTX 5090 FE)
// ---------------------------------------------------------------------------

function createGeforce5090EdgeLogoTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 128;
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, "#15181d");
  grad.addColorStop(0.5, "#08090c");
  grad.addColorStop(1, "#101318");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 128);

  const sheen = ctx.createLinearGradient(0, 0, 1024, 128);
  sheen.addColorStop(0.2, "rgba(255,255,255,0)");
  sheen.addColorStop(0.45, "rgba(220,240,255,0.10)");
  sheen.addColorStop(0.55, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 1024, 128);

  ctx.fillStyle = "#f8fbff";
  ctx.font = "600 54px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("GEFORCE RTX 5090", 512, 56);

  // Cool-white edge-light underline (5090 FE signature)
  const glow = ctx.createLinearGradient(210, 0, 814, 0);
  glow.addColorStop(0, "rgba(190, 226, 255, 0.15)");
  glow.addColorStop(0.5, "#eaf6ff");
  glow.addColorStop(1, "rgba(190, 226, 255, 0.15)");
  ctx.fillStyle = glow;
  ctx.fillRect(230, 101, 564, 5);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createGb202DieTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, "#141b24");
  grad.addColorStop(0.28, "#2b3a4a");
  grad.addColorStop(0.52, "#121922");
  grad.addColorStop(0.78, "#273744");
  grad.addColorStop(1, "#33434e");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // GB202 floorplan: 170 SM clusters in a denser hierarchical grid
  ctx.strokeStyle = "rgba(150, 200, 214, 0.14)";
  ctx.lineWidth = 1;
  for (let i = 20; i < 492; i += 12) {
    ctx.beginPath();
    ctx.moveTo(i, 20);
    ctx.lineTo(i, 492);
    ctx.moveTo(20, i);
    ctx.lineTo(492, i);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(172, 220, 232, 0.36)";
  ctx.lineWidth = 2;
  for (let i = 20; i <= 492; i += 94) {
    ctx.beginPath();
    ctx.moveTo(i, 20);
    ctx.lineTo(i, 492);
    ctx.moveTo(20, i);
    ctx.lineTo(492, i);
    ctx.stroke();
  }

  // Dicing reflections across the polished die
  ctx.fillStyle = "rgba(186, 230, 253, 0.055)";
  ctx.beginPath();
  ctx.moveTo(20, 250);
  ctx.lineTo(286, 20);
  ctx.lineTo(372, 20);
  ctx.lineTo(20, 344);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(230, 240, 250, 0.88)";
  ctx.font = "700 34px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("NVIDIA", 256, 228);
  ctx.font = "500 20px 'JetBrains Mono', monospace";
  ctx.fillStyle = "rgba(188, 202, 216, 0.85)";
  ctx.fillText("GB202-300-A1", 256, 268);
  ctx.font = "500 12px 'JetBrains Mono', monospace";
  ctx.fillStyle = "rgba(150, 168, 184, 0.62)";
  ctx.fillText("TAIWAN 2501A1 · 21760 CUDA", 256, 296);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createGddr7LabelTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#191d22";
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = "#242a31";
  ctx.fillRect(8, 8, 112, 112);
  ctx.fillStyle = "rgba(230, 238, 248, 0.85)";
  ctx.textAlign = "center";
  ctx.font = "700 15px 'JetBrains Mono', monospace";
  ctx.fillText("MICRON", 64, 44);
  ctx.font = "600 12px 'JetBrains Mono', monospace";
  ctx.fillStyle = "rgba(190, 202, 216, 0.78)";
  ctx.fillText("D8BSC", 64, 66);
  ctx.font = "600 10px 'JetBrains Mono', monospace";
  ctx.fillText("GDDR7 · 2GB", 64, 86);
  ctx.fillStyle = "rgba(226, 244, 255, 0.9)";
  ctx.fillRect(38, 100, 52, 3);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPcbTraceTexture5090() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#090e13";
  ctx.fillRect(0, 0, 512, 512);

  // PCIe 5.0 multi-layer copper routing with cool-blue solder mask accents
  const layers = ["rgba(26, 62, 70, 0.8)", "rgba(16, 44, 52, 0.92)", "rgba(40, 86, 96, 0.55)"];
  for (let l = 0; l < 3; l++) {
    ctx.strokeStyle = layers[l];
    ctx.lineWidth = 2 + l;
    for (let i = 0; i < 30; i++) {
      const y0 = (i / 30) * 512 + l * 6;
      const x0 = (i * 47 + l * 83) % 470;
      ctx.beginPath();
      ctx.moveTo(x0, 0);
      ctx.lineTo(x0, y0);
      ctx.lineTo(x0 + 42, y0 + 42);
      ctx.lineTo(x0 + 42, 512);
      ctx.stroke();
    }
  }

  for (let i = 0; i < 104; i++) {
    const x = (i * 127 + 31) % 500;
    const y = (i * 191 + 83) % 500;
    ctx.fillStyle = "rgba(184, 150, 78, 0.52)";
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#04070a";
    ctx.beginPath();
    ctx.arc(x, y, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = "rgba(226, 236, 246, 0.24)";
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 14; i++) {
    ctx.strokeRect(24 + (i % 4) * 120, 28 + Math.floor(i / 4) * 156, 78, 44);
  }

  ctx.fillStyle = "rgba(214, 232, 244, 0.3)";
  ctx.font = "600 14px 'JetBrains Mono', monospace";
  ctx.fillText("RTX 5090 · PG144", 30, 486);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(0.5, 0.5);
  tex.anisotropy = 4;
  return tex;
}

function createBackplate5090Texture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 1024, 512);
  grad.addColorStop(0, "#191d23");
  grad.addColorStop(0.5, "#111419");
  grad.addColorStop(1, "#0c0f13");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  for (let y = 0; y < 512; y += 2) {
    const bright = Math.random() > 0.5;
    ctx.fillStyle = `rgba(${bright ? 255 : 0},${bright ? 255 : 0},${bright ? 255 : 0},${(Math.random() * 0.028).toFixed(3)})`;
    ctx.fillRect(0, y, 1024, 1);
  }

  // Inset border + flow-through chevrons flanking the twin vent cutouts
  ctx.strokeStyle = "rgba(158, 172, 188, 0.2)";
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, 976, 464);

  ctx.strokeStyle = "rgba(120, 136, 152, 0.22)";
  ctx.lineWidth = 2;
  [326, 698].forEach((cx) => {
    [128, 176, 224].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, 256, r, 0, Math.PI * 2);
      ctx.stroke();
    });
  });

  // Stamped reinforcement X-truss
  ctx.lineCap = "round";
  [["rgba(6, 8, 11, 0.9)", 12], ["rgba(176, 184, 196, 0.42)", 4]].forEach(([color, width]) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(356, 40);
    ctx.lineTo(668, 472);
    ctx.moveTo(668, 40);
    ctx.lineTo(356, 472);
    ctx.stroke();
  });

  ctx.fillStyle = "rgba(236, 244, 252, 0.86)";
  ctx.font = "700 38px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("RTX 5090", 512, 408);
  ctx.font = "500 15px 'JetBrains Mono', monospace";
  ctx.fillStyle = "rgba(158, 174, 190, 0.74)";
  ctx.fillText("FOUNDERS EDITION  ·  32 GB GDDR7  ·  575 W", 512, 442);

  ctx.strokeStyle = "rgba(224, 240, 255, 0.72)";
  ctx.lineWidth = 3;
  [[44, 44, 1, 1], [980, 44, -1, 1], [44, 468, 1, -1], [980, 468, -1, -1]].forEach(([x, y, sx, sy]) => {
    ctx.beginPath();
    ctx.moveTo(x + 26 * sx, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + 26 * sy);
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createBackplate5090BumpTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#3a3a3a";
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = "#d0d0d0";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(178, 20);
  ctx.lineTo(334, 236);
  ctx.moveTo(334, 20);
  ctx.lineTo(178, 236);
  ctx.stroke();
  ctx.fillStyle = "#e8e8e8";
  ctx.font = "700 20px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("RTX 5090", 256, 206);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function createFanCap5090Texture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");

  const grad = ctx.createRadialGradient(92, 84, 8, 128, 128, 128);
  grad.addColorStop(0, "#c4cad2");
  grad.addColorStop(0.5, "#767e8a");
  grad.addColorStop(1, "#3f4650");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  for (let r = 26; r < 128; r += 10) {
    ctx.lineWidth = r % 20 === 6 ? 2 : 1;
    ctx.beginPath();
    ctx.arc(128, 128, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "#12151a";
  ctx.beginPath();
  ctx.arc(128, 128, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(230, 244, 255, 0.6)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(128, 128, 62, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#eef6ff";
  ctx.font = "700 26px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("RTX", 128, 122);
  ctx.font = "600 11px 'JetBrains Mono', monospace";
  ctx.fillStyle = "rgba(168, 186, 204, 0.92)";
  ctx.fillText("5090", 128, 146);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createFlowThroughVentTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");

  const grad = ctx.createRadialGradient(256, 256, 16, 256, 256, 256);
  grad.addColorStop(0, "#181d24");
  grad.addColorStop(0.7, "#0e1217");
  grad.addColorStop(1, "#080b0f");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Perforated mesh behind the flow-through opening
  for (let r = 18; r < 252; r += 11) {
    ctx.strokeStyle = `rgba(140, 154, 170, ${0.1 + (1 - r / 252) * 0.16})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(150, 166, 182, 0.3)";
  for (let a = 0; a < 16; a++) {
    const ang = (a / 16) * Math.PI * 2;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(ang) * 44, 256 + Math.sin(ang) * 44);
    ctx.lineTo(256 + Math.cos(ang) * 248, 256 + Math.sin(ang) * 248);
    ctx.stroke();
  }

  ctx.fillStyle = "#0a0d11";
  ctx.beginPath();
  ctx.arc(256, 256, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(200, 216, 232, 0.45)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 256, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(190, 206, 222, 0.35)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(256, 256, 252, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// ---------------------------------------------------------------------------
// Custom Extruded Geometry Helpers (Real Industrial Profiles)
// ---------------------------------------------------------------------------

function createRoundedPlateGeometry(w, d, cornerR, thickness, bevelSize = 0.03) {
  const hw = w / 2;
  const hd = d / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + cornerR, -hd);
  s.lineTo(hw - cornerR, -hd);
  s.quadraticCurveTo(hw, -hd, hw, -hd + cornerR);
  s.lineTo(hw, hd - cornerR);
  s.quadraticCurveTo(hw, hd, hw - cornerR, hd);
  s.lineTo(-hw + cornerR, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - cornerR);
  s.lineTo(-hw, -hd + cornerR);
  s.quadraticCurveTo(-hw, -hd, -hw + cornerR, -hd);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 2,
    curveSegments: 28,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -thickness / 2, 0);
  return geo;
}

function createTwinFlowThroughFrameGeometry(w, d, cornerR, thickness, bevelSize = 0.03) {
  const hw = w / 2;
  const hd = d / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + cornerR, -hd);
  s.lineTo(hw - cornerR, -hd);
  s.quadraticCurveTo(hw, -hd, hw, -hd + cornerR);
  s.lineTo(hw, hd - cornerR);
  s.quadraticCurveTo(hw, hd, hw - cornerR, hd);
  s.lineTo(-hw + cornerR, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - cornerR);
  s.lineTo(-hw, -hd + cornerR);
  s.quadraticCurveTo(-hw, -hd, -hw + cornerR, -hd);

  [-2.42, 2.42].forEach((cx) => {
    const hole = new THREE.Path();
    hole.absarc(cx, 0, 1.8, 0, Math.PI * 2, true);
    s.holes.push(hole);
  });

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 2,
    curveSegments: 32,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -thickness / 2, 0);
  return geo;
}

function createVNotchedPcbGeometry5090() {
  const s = new THREE.Shape();
  s.moveTo(-3.6, -2.02);
  s.lineTo(3.0, -2.02);
  s.lineTo(3.6, -1.3);
  s.lineTo(3.15, 0.0);
  s.lineTo(3.6, 1.3);
  s.lineTo(3.0, 2.02);
  s.lineTo(-3.6, 2.02);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -0.055, 0);
  return geo;
}

// ---------------------------------------------------------------------------
// Main Photorealistic RTX 5090 Card Builder
// ---------------------------------------------------------------------------

export function createRtx5090Card({ RoundedBoxGeometry }) {
  const interactiveMeshes = [];
  const groupTransformData = new Map();

  const brushedGunmetalTex = brushedMetalTexture("#2b2f36", 0.07, 2, 2);
  const brushedGunmetalRough = brushedRoughnessTexture(170, 0.24, 2, 2);
  const brushedSilverTex = brushedMetalTexture("#c9ced6", 0.08, 2, 2);
  const brushedSilverRough = brushedRoughnessTexture(122, 0.24, 2, 2);
  const fanCapTex = createFanCap5090Texture();
  const backplateTex = createBackplate5090Texture();
  const backplateBump = createBackplate5090BumpTexture();
  const ventTex = createFlowThroughVentTexture();

  const palette = {
    exoskeleton: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: brushedGunmetalTex,
      roughnessMap: brushedGunmetalRough,
      metalness: 0.84,
      roughness: 0.34,
      clearcoat: 0.3,
      clearcoatRoughness: 0.4,
      envMapIntensity: 1.1,
    }),
    gunmetal: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: brushedGunmetalTex,
      roughnessMap: brushedGunmetalRough,
      metalness: 0.7,
      roughness: 0.42,
      envMapIntensity: 1.0,
    }),
    silver: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: brushedSilverTex,
      roughnessMap: brushedSilverRough,
      metalness: 0.93,
      roughness: 0.25,
      clearcoat: 0.24,
      clearcoatRoughness: 0.32,
      envMapIntensity: 1.2,
    }),
    matteCharcoal: new THREE.MeshStandardMaterial({
      color: 0x181b20,
      metalness: 0.44,
      roughness: 0.5,
      envMapIntensity: 0.95,
    }),
    anodizedDark: new THREE.MeshStandardMaterial({
      color: 0x232830,
      metalness: 0.8,
      roughness: 0.32,
      envMapIntensity: 1.05,
    }),
    finAnodized: new THREE.MeshStandardMaterial({
      color: 0x4a515c,
      metalness: 0.88,
      roughness: 0.27,
      envMapIntensity: 1.15,
    }),
    nickelChamber: new THREE.MeshStandardMaterial({
      color: 0xcbd1d9,
      metalness: 0.95,
      roughness: 0.17,
      envMapIntensity: 1.28,
    }),
    copper: new THREE.MeshStandardMaterial({
      color: 0xd97845,
      metalness: 0.96,
      roughness: 0.17,
      envMapIntensity: 1.3,
    }),
    gold: new THREE.MeshStandardMaterial({
      color: 0xe2b148,
      metalness: 0.96,
      roughness: 0.16,
      envMapIntensity: 1.3,
    }),
    pcbBlack: new THREE.MeshStandardMaterial({
      color: 0x12161b,
      metalness: 0.2,
      roughness: 0.46,
    }),
    pcbBoard: new THREE.MeshStandardMaterial({
      map: createPcbTraceTexture5090(),
      metalness: 0.32,
      roughness: 0.4,
      envMapIntensity: 0.6,
    }),
    substrateTeal: new THREE.MeshStandardMaterial({
      color: 0x153e3a,
      metalness: 0.28,
      roughness: 0.4,
    }),
    siliconDie: new THREE.MeshPhysicalMaterial({
      map: createGb202DieTexture(),
      metalness: 0.92,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.5,
    }),
    vramChip: new THREE.MeshStandardMaterial({
      color: 0x171a1f,
      metalness: 0.4,
      roughness: 0.34,
    }),
    chokeGray: new THREE.MeshStandardMaterial({
      color: 0x454b54,
      metalness: 0.58,
      roughness: 0.4,
    }),
    capacitorSilver: new THREE.MeshStandardMaterial({
      color: 0xd4dae2,
      metalness: 0.92,
      roughness: 0.18,
    }),
    smdTan: new THREE.MeshStandardMaterial({
      color: 0xb08a62,
      metalness: 0.18,
      roughness: 0.55,
    }),
    thermalPad: new THREE.MeshStandardMaterial({
      color: 0x4c8ea8,
      metalness: 0.05,
      roughness: 0.82,
    }),
    steel: new THREE.MeshStandardMaterial({
      color: 0xb8c0ca,
      metalness: 0.94,
      roughness: 0.2,
      envMapIntensity: 1.25,
    }),
    fanBlade: new THREE.MeshStandardMaterial({
      color: 0x171a20,
      metalness: 0.5,
      roughness: 0.26,
      envMapIntensity: 1.1,
    }),
    fanHousing: new THREE.MeshStandardMaterial({
      color: 0x14171c,
      metalness: 0.42,
      roughness: 0.4,
    }),
    fanHubMetal: new THREE.MeshStandardMaterial({
      color: 0x98a2ae,
      metalness: 0.92,
      roughness: 0.18,
      envMapIntensity: 1.25,
    }),
    fanCap: new THREE.MeshStandardMaterial({
      map: fanCapTex,
      metalness: 0.82,
      roughness: 0.28,
      envMapIntensity: 1.2,
    }),
    backplateMat: new THREE.MeshStandardMaterial({
      map: backplateTex,
      bumpMap: backplateBump,
      bumpScale: 0.02,
      metalness: 0.72,
      roughness: 0.44,
      envMapIntensity: 0.95,
      side: THREE.DoubleSide,
    }),
    ventGrille: new THREE.MeshStandardMaterial({
      map: ventTex,
      metalness: 0.48,
      roughness: 0.5,
      envMapIntensity: 0.8,
      side: THREE.DoubleSide,
    }),
    edgeLogo: (() => {
      const logo = createGeforce5090EdgeLogoTexture();
      return new THREE.MeshStandardMaterial({
        map: logo,
        emissiveMap: logo,
        emissive: 0xffffff,
        emissiveIntensity: 1.35,
        metalness: 0.3,
        roughness: 0.22,
        side: THREE.DoubleSide,
      });
    })(),
    whiteGlow: new THREE.MeshStandardMaterial({
      color: 0x1b2630,
      emissive: 0xdff2ff,
      emissiveIntensity: 2.2,
      roughness: 0.35,
      metalness: 0.2,
    }),
    whiteGlowSoft: new THREE.MeshStandardMaterial({
      color: 0x223040,
      emissive: 0xa9d8ff,
      emissiveIntensity: 1.35,
      roughness: 0.4,
      metalness: 0.2,
    }),
    darkRecess: new THREE.MeshStandardMaterial({
      color: 0x05070a,
      metalness: 0.3,
      roughness: 0.75,
    }),
  };

  const bladeGeo = createSweptFanBladeGeometry();

  function rememberPartTransform(object, stackPos, linearPos) {
    groupTransformData.set(object, {
      normal: object.position.clone(),
      stack: new THREE.Vector3(...stackPos),
      linear: new THREE.Vector3(...linearPos),
    });
  }

  const card = new THREE.Group();
  card.name = "RTX5090_FoundersEdition";

  // PART 1: FRONT EXOSKELETON SHROUD
  const part1 = new THREE.Group();
  part1.position.set(0, 0.78, 0);
  card.add(part1);
  rememberPartTransform(part1, [0, 4.4, 0.3], [-14.0, 0, 0]);

  addMesh(
    part1,
    createRoundedFrameGeometry(10.0, 4.46, 1.02, 0.3, 0.22, 0.05),
    palette.exoskeleton,
    [0, 0, 0]
  );
  addMesh(
    part1,
    createTwinFlowThroughFrameGeometry(9.34, 3.8, 0.84, 0.062, 0.16, 0.025),
    palette.silver,
    [0, -0.015, 0]
  );

  // Twin machined fan trim rings with white-lit inlet halos
  [-2.42, 2.42].forEach((fx) => {
    const trim = new THREE.Mesh(new THREE.TorusGeometry(1.82, 0.07, 16, 72), palette.silver);
    trim.rotation.x = Math.PI / 2;
    trim.position.set(fx, 0.075, 0);
    trim.castShadow = true;
    part1.add(trim);

    const lip = new THREE.Mesh(new THREE.TorusGeometry(1.93, 0.035, 10, 72), palette.anodizedDark);
    lip.rotation.x = Math.PI / 2;
    lip.position.set(fx, 0.06, 0);
    part1.add(lip);

    const halo = new THREE.Mesh(new THREE.TorusGeometry(1.885, 0.022, 8, 80), palette.whiteGlowSoft);
    halo.rotation.x = Math.PI / 2;
    halo.position.set(fx, 0.055, 0);
    part1.add(halo);
  });

  // Central streamliner spine between the two fan ducts
  addMesh(part1, new RoundedBoxGeometry(0.74, 0.2, 3.9, 3, 0.09), palette.exoskeleton, [0, 0.02, 0]);
  addMesh(part1, new RoundedBoxGeometry(0.2, 0.22, 3.5, 2, 0.07), palette.silver, [0, 0.045, 0]);
  addMesh(part1, new THREE.BoxGeometry(0.045, 0.035, 3.1), palette.whiteGlow, [0, 0.162, 0]);

  // Cool-white signature edge light on both flanks
  [-4.86, 4.86].forEach((sx) => {
    addMesh(part1, new THREE.BoxGeometry(0.05, 0.05, 2.4), palette.whiteGlow, [sx, 0.06, 0]);
    addMesh(
      part1,
      new RoundedBoxGeometry(0.09, 0.11, 2.6, 2, 0.025),
      palette.silver,
      [sx - Math.sign(sx) * 0.035, 0.02, 0]
    );
  });

  addScrewRing(
    part1,
    palette.steel,
    [
      [-4.5, 2.08], [-2.42, 2.08], [0, 2.08], [2.42, 2.08], [4.5, 2.08],
      [-4.5, -2.08], [-2.42, -2.08], [0, -2.08], [2.42, -2.08], [4.5, -2.08],
    ],
    0.16
  );

  part1.userData = { partKey: "frontShroud", partNum: 1 };

  // PART 2: TWIN AXIAL FLOW INTAKE FANS
  const part2 = new THREE.Group();
  part2.position.set(0, 0.66, 0);
  card.add(part2);
  rememberPartTransform(part2, [0, 3.4, 0.2], [-10.0, 0, 0]);

  const frontFans = [];
  [-2.42, 2.42].forEach((fx) => {
    const fan = createAxialFan({
      parent: part2,
      palette,
      bladeGeo,
      isFront: true,
      bladeCount: 7,
      scale: 1.02,
      capTexture: fanCapTex,
      accentRingMaterial: palette.silver,
    });
    fan.position.set(fx, 0, 0);
    frontFans.push(fan);
  });

  part2.userData = { fan: frontFans[1], fans: frontFans, partKey: "frontFan", partNum: 2 };

  // PART 3: TWIN CAST FAN FRAME
  const part3 = new THREE.Group();
  part3.position.set(0, 0.42, 0);
  card.add(part3);
  rememberPartTransform(part3, [0, 2.4, 0.1], [-6.0, 0, 0]);

  [-2.42, 2.42].forEach((fx) => {
    addMesh(part3, new THREE.CylinderGeometry(1.84, 1.84, 0.15, 56, 1, true), palette.anodizedDark, [fx, 0, 0]);
    addMesh(part3, new THREE.CylinderGeometry(0.66, 0.66, 0.15, 36), palette.matteCharcoal, [fx, 0, 0]);
    addMesh(part3, new THREE.TorusGeometry(0.5, 0.04, 12, 40), palette.copper, [fx, 0.005, 0], [Math.PI / 2, 0, 0]);
    addMesh(part3, new THREE.TorusGeometry(0.62, 0.02, 10, 40), palette.whiteGlowSoft, [fx, 0.08, 0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
      addMesh(
        part3,
        new THREE.BoxGeometry(0.09, 0.07, 1.5),
        palette.anodizedDark,
        [fx + Math.sin(angle) * 0.82, 0, Math.cos(angle) * 0.82],
        [0, angle, 0]
      );
    }
  });
  addMesh(part3, new RoundedBoxGeometry(1.1, 0.08, 3.5, 2, 0.03), palette.matteCharcoal, [0, 0.02, 0]);

  part3.userData = { partKey: "fanFrame", partNum: 3 };

  // GDDR7 placement ring shared by the PCB and the thermal midplate
  const gddrCoords = [
    [-2.2, -1.5], [-1.4, -1.5], [-0.6, -1.5], [0.2, -1.5], [1.0, -1.5],
    [-2.2, 1.5], [-1.4, 1.5], [-0.6, 1.5], [0.2, 1.5], [1.0, 1.5],
    [-2.35, -0.6], [-2.35, 0], [-2.35, 0.6],
    [1.15, -0.6], [1.15, 0], [1.15, 0.6],
  ];

  const dummy = new THREE.Object3D();

  // PART 4: VAPOR CHAMBER HEATSINK (112 Instanced Fins + 5 Heat Pipes)
  const part4 = new THREE.Group();
  part4.position.set(0, 0.16, 0);
  card.add(part4);
  rememberPartTransform(part4, [0, 1.4, 0], [-2.0, 0, 0]);

  addMesh(part4, new RoundedBoxGeometry(4.5, 0.18, 3.85, 2, 0.06), palette.nickelChamber, [-1.85, -0.2, 0]);
  addMesh(part4, new RoundedBoxGeometry(2.7, 0.16, 2.55, 3, 0.05), palette.nickelChamber, [-0.55, -0.12, 0]);

  // Four die-spring mounting screws around the vapor chamber cold plate
  [
    [-1.58, 0.86], [0.48, 0.86], [-1.58, -0.86], [0.48, -0.86],
  ].forEach(([sx, sz]) => {
    addMesh(part4, new THREE.CylinderGeometry(0.065, 0.065, 0.1, 12), palette.steel, [sx, 0.0, sz]);
    addMesh(part4, new THREE.CylinderGeometry(0.03, 0.03, 0.12, 8), palette.anodizedDark, [sx, 0.0, sz]);
  });

  // Fin stack stops below the fan rotor plane (world Y ~0.55) so the twin
  // front impellers stay visible through the flow-through openings instead of
  // being buried behind fin edges poking through the shroud.
  const finCount = 112;
  const finGeo = new THREE.BoxGeometry(0.026, 0.52, 4.12);
  const finInstanced = new THREE.InstancedMesh(finGeo, palette.finAnodized, finCount);
  for (let i = 0; i < finCount; i++) {
    const x = -4.55 + i * (9.1 / (finCount - 1));
    dummy.position.set(x, 0.12, 0);
    const scaleY = Math.abs(x) < 0.7 ? 0.88 : 1.0;
    dummy.scale.set(1, scaleY, 1);
    dummy.updateMatrix();
    finInstanced.setMatrixAt(i, dummy.matrix);
  }
  finInstanced.instanceMatrix.needsUpdate = true;
  finInstanced.castShadow = true;
  part4.add(finInstanced);

  // Fin stack top rails
  addMesh(part4, new RoundedBoxGeometry(9.18, 0.07, 0.14, 2, 0.025), palette.finAnodized, [-0.02, 0.35, 2.02]);
  addMesh(part4, new RoundedBoxGeometry(9.18, 0.07, 0.14, 2, 0.025), palette.finAnodized, [-0.02, 0.35, -2.02]);
  addMesh(part4, new RoundedBoxGeometry(0.16, 0.1, 3.95, 2, 0.03), palette.steel, [-4.56, 0.33, 0]);
  addMesh(part4, new RoundedBoxGeometry(0.16, 0.1, 3.95, 2, 0.03), palette.steel, [4.5, 0.33, 0]);

  // Five sintered copper heat pipes sweeping across the fin stack
  const pipeOffsetsZ = [-1.5, -0.75, 0, 0.75, 1.5];
  pipeOffsetsZ.forEach((zOff, idx) => {
    const bendZ = idx < 2 ? zOff - 0.16 : idx > 2 ? zOff + 0.16 : zOff;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.2, -0.14, zOff * 0.65),
      new THREE.Vector3(-1.8, -0.14, zOff * 0.72),
      new THREE.Vector3(0.4, 0.02, bendZ),
      new THREE.Vector3(2.4, 0.1, bendZ),
      new THREE.Vector3(4.3, 0.1, zOff * 0.92),
    ]);
    const tubeGeo = new THREE.TubeGeometry(curve, 28, 0.1, 12, false);
    addMesh(part4, tubeGeo, palette.copper, [0, 0, 0]);
  });
  // Solder manifolds clamping the heat pipes
  addMesh(part4, new RoundedBoxGeometry(0.42, 0.09, 3.1, 2, 0.03), palette.copper, [-1.8, 0.0, 0]);
  addMesh(part4, new RoundedBoxGeometry(0.42, 0.09, 3.1, 2, 0.03), palette.copper, [2.42, 0.12, 0]);

  part4.userData = { partKey: "heatsink", partNum: 4 };

  // PART 5: V-NOTCHED PCB, GB202-300 DIE & 32GB GDDR7
  const part5 = new THREE.Group();
  part5.position.set(-1.15, -0.04, 0);
  card.add(part5);
  rememberPartTransform(part5, [-1.15, 0.2, 0], [2.0, 0, 0]);

  addMesh(part5, createVNotchedPcbGeometry5090(), palette.pcbBoard, [0, 0, 0]);

  // GB202 package: larger substrate, stiffener frame and polished die
  addMesh(part5, new RoundedBoxGeometry(2.24, 0.055, 2.24, 2, 0.03), palette.substrateTeal, [-0.55, 0.07, 0]);
  addMesh(part5, createRoundedFrameGeometry(2.06, 2.06, 0.16, 0.16, 0.14, 0.02), palette.steel, [-0.55, 0.086, 0]);
  addMesh(part5, new RoundedBoxGeometry(1.46, 0.1, 1.58, 2, 0.02), palette.siliconDie, [-0.55, 0.106, 0]);

  // Die-side decoupling capacitors
  [[-1.36, -0.98], [-1.36, 0.98], [0.26, -0.98], [0.26, 0.98], [-1.36, 0], [0.26, 0]].forEach(([cx, cz]) => {
    addMesh(part5, new THREE.BoxGeometry(0.1, 0.05, 0.18), palette.smdTan, [cx, 0.1, cz]);
  });

  const vramInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.46, 0.055, 0.58),
    palette.vramChip,
    gddrCoords.length
  );
  const vramLabels = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.36, 0.46),
    new THREE.MeshStandardMaterial({ map: createGddr7LabelTexture(), metalness: 0.3, roughness: 0.45 }),
    gddrCoords.length
  );
  gddrCoords.forEach(([vx, vz], idx) => {
    dummy.position.set(vx, 0.078, vz);
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    vramInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(vx, 0.109, vz);
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.updateMatrix();
    vramLabels.setMatrixAt(idx, dummy.matrix);
  });
  vramInst.instanceMatrix.needsUpdate = true;
  vramLabels.instanceMatrix.needsUpdate = true;
  part5.add(vramInst);
  part5.add(vramLabels);

  // 24 power-stage chokes flanking the GPU package
  const chokeInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.3, 0.16, 0.28),
    palette.chokeGray,
    24
  );
  for (let i = 0; i < 12; i++) {
    const z = -1.65 + i * 0.3;
    dummy.position.set(-2.82, 0.12, z);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    chokeInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(1.66, 0.12, z);
    dummy.updateMatrix();
    chokeInst.setMatrixAt(i + 12, dummy.matrix);
  }
  chokeInst.instanceMatrix.needsUpdate = true;
  part5.add(chokeInst);

  // Solid polymer capacitor bank
  const capInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.085, 0.085, 0.18, 12),
    palette.capacitorSilver,
    18
  );
  for (let i = 0; i < 9; i++) {
    const z = -1.4 + i * 0.35;
    dummy.position.set(-3.2, 0.13, z);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    capInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(2.04, 0.13, z);
    dummy.updateMatrix();
    capInst.setMatrixAt(i + 9, dummy.matrix);
  }
  capInst.instanceMatrix.needsUpdate = true;
  part5.add(capInst);

  // SMD resistor / MLCC arrays and gold test pads
  const smdPositions = [];
  for (let i = 0; i < 8; i++) {
    smdPositions.push([-3.34, -1.5 + i * 0.42]);
    smdPositions.push([2.3, -1.5 + i * 0.42]);
    smdPositions.push([-1.1 + i * 0.36, 1.8]);
    smdPositions.push([-1.1 + i * 0.36, -1.8]);
  }
  const smdInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.13, 0.045, 0.075),
    palette.smdTan,
    smdPositions.length
  );
  smdPositions.forEach(([sx, sz], i) => {
    dummy.position.set(sx, 0.075, sz);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    smdInst.setMatrixAt(i, dummy.matrix);
  });
  smdInst.instanceMatrix.needsUpdate = true;
  part5.add(smdInst);

  const padCoords = [];
  for (let i = 0; i < 12; i++) padCoords.push([-3.42, -1.5 + i * 0.27]);
  const padInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.025, 0.08), palette.gold, padCoords.length);
  padCoords.forEach(([px, pz], i) => {
    dummy.position.set(px, 0.075, pz);
    dummy.updateMatrix();
    padInst.setMatrixAt(i, dummy.matrix);
  });
  padInst.instanceMatrix.needsUpdate = true;
  part5.add(padInst);

  part5.userData = { partKey: "pcb", partNum: 5 };

  // PART 6: DIE-CAST THERMAL MIDPLATE & SILICONE PADS
  const part6 = new THREE.Group();
  part6.position.set(-1.15, -0.24, 0);
  card.add(part6);
  rememberPartTransform(part6, [-1.15, -1.1, 0], [6.0, 0, 0]);

  addMesh(part6, new RoundedBoxGeometry(7.2, 0.14, 4.18, 2, 0.06), palette.anodizedDark, [0, 0, 0]);
  addMesh(part6, new RoundedBoxGeometry(6.6, 0.05, 0.12, 2, 0.02), palette.finAnodized, [0, 0.085, 1.68]);
  addMesh(part6, new RoundedBoxGeometry(6.6, 0.05, 0.12, 2, 0.02), palette.finAnodized, [0, 0.085, -1.68]);

  // Memory and VRM thermal pads mirroring the PCB layout
  gddrCoords.forEach(([px, pz]) => {
    addMesh(part6, new THREE.BoxGeometry(0.46, 0.04, 0.58), palette.thermalPad, [px, 0.08, pz]);
  });
  addMesh(part6, new THREE.BoxGeometry(1.9, 0.04, 2.0), palette.thermalPad, [-0.55, 0.08, 0]);
  [-2.82, 1.66].forEach((vx) => {
    addMesh(part6, new THREE.BoxGeometry(0.34, 0.04, 3.2), palette.thermalPad, [vx, 0.08, 0]);
  });
  [[-3.3, 1.8], [3.3, 1.8], [-3.3, -1.8], [3.3, -1.8]].forEach(([sx, sz]) => {
    addMesh(part6, new THREE.CylinderGeometry(0.11, 0.11, 0.2, 12), palette.steel, [sx, 0.04, sz]);
  });

  part6.userData = { partKey: "thermalPlate", partNum: 6 };

  // PART 7: BACKPLATE WITH TWIN FLOW-THROUGH VENTS
  const part7 = new THREE.Group();
  part7.position.set(0, -0.54, 0);
  card.add(part7);
  rememberPartTransform(part7, [0, -2.4, -0.1], [10.0, 0, 0]);

  addMesh(part7, new RoundedBoxGeometry(9.8, 0.12, 4.38, 3, 0.18), palette.matteCharcoal, [0, 0, 0]);

  const bpPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(9.4, 4.05),
    palette.backplateMat
  );
  bpPlate.rotation.x = Math.PI / 2;
  bpPlate.position.set(0, -0.064, 0);
  bpPlate.receiveShadow = true;
  part7.add(bpPlate);

  // Twin circular flow-through openings with machined trim rings
  [-2.42, 2.42].forEach((vx) => {
    const vent = new THREE.Mesh(new THREE.CircleGeometry(1.52, 56), palette.ventGrille);
    vent.rotation.x = Math.PI / 2;
    vent.position.set(vx, -0.068, 0);
    part7.add(vent);

    const trim = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.05, 12, 64), palette.steel);
    trim.rotation.x = Math.PI / 2;
    trim.position.set(vx, -0.078, 0);
    part7.add(trim);

    // Protective cross bars over the vent
    for (let i = -1; i <= 1; i++) {
      addMesh(part7, new THREE.BoxGeometry(2.96, 0.025, 0.045), palette.anodizedDark, [vx, -0.082, i * 0.62]);
    }
  });

  // Central stiffening spine
  addMesh(part7, new RoundedBoxGeometry(0.34, 0.06, 4.0, 2, 0.03), palette.steel, [0, -0.075, 0]);

  addScrewRing(
    part7,
    palette.steel,
    [
      [-4.55, 1.92], [-2.42, 1.98], [0, 1.98], [2.42, 1.98], [4.55, 1.92],
      [-4.55, 0], [4.55, 0],
      [-4.55, -1.92], [-2.42, -1.98], [0, -1.98], [2.42, -1.98], [4.55, -1.92],
    ],
    -0.078
  );

  part7.userData = { partKey: "backplate", partNum: 7 };

  // PART 8: REAR FLOW-THROUGH EXHAUST FRAME
  const part8 = new THREE.Group();
  part8.position.set(0, -0.76, 0);
  card.add(part8);
  rememberPartTransform(part8, [0, -4.0, -0.2], [14.0, 0, 0]);

  addMesh(
    part8,
    createTwinFlowThroughFrameGeometry(10.0, 4.46, 0.72, 0.26, 0.22),
    palette.gunmetal,
    [0, 0, 0]
  );

  [-2.42, 2.42].forEach((vx) => {
    const trim = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.045, 12, 72), palette.silver);
    trim.rotation.x = Math.PI / 2;
    trim.position.set(vx, -0.14, 0);
    part8.add(trim);
  });

  // Recessed flow accelerator visible through the left opening
  const rearFan = createAxialFan({
    parent: part8,
    palette,
    bladeGeo,
    isFront: false,
    bladeCount: 9,
    scale: 0.94,
    capTexture: fanCapTex,
    accentRingMaterial: palette.silver,
  });
  rearFan.position.set(-2.42, -0.02, 0);

  // Exhaust grille bars across the right opening
  for (let i = -1; i <= 1; i++) {
    addMesh(part8, new THREE.BoxGeometry(3.0, 0.035, 0.05), palette.anodizedDark, [2.42, 0.0, i * 0.62]);
  }

  addScrewRing(
    part8,
    palette.steel,
    [
      [-4.45, 2.1], [-2.42, 2.12], [0, 2.12], [2.42, 2.12], [4.45, 2.1],
      [-4.45, -2.1], [-2.42, -2.12], [0, -2.12], [2.42, -2.12], [4.45, -2.1],
    ],
    -0.15
  );

  part8.userData = { rearFan, partKey: "rearShroud", partNum: 8 };

  // EXTERIOR INTERFACES: 2-slot I/O Bracket, PCIe 5.0 x16, 12V-2x6
  const bracket = new THREE.Group();
  bracket.position.set(-5.06, -0.12, 0);
  card.add(bracket);
  rememberPartTransform(bracket, [-7.2, 0, 0], [-17.5, 0, 0]);

  addMesh(bracket, new RoundedBoxGeometry(0.12, 1.66, 4.3, 2, 0.04), palette.steel, [0, 0, 0]);
  addMesh(bracket, new RoundedBoxGeometry(0.1, 0.34, 0.55, 2, 0.02), palette.steel, [0, 0.98, 1.2]);
  addMesh(bracket, new THREE.BoxGeometry(0.13, 0.16, 0.18), palette.darkRecess, [0, 1.0, 1.2]);

  [-1.28, -0.43, 0.43, 1.28].forEach((z, idx) => {
    // Port shell, recessed cavity and connector tongue
    addMesh(bracket, new RoundedBoxGeometry(0.26, 0.36, 0.66, 2, 0.03), palette.steel, [0.06, -0.24, z]);
    addMesh(bracket, new THREE.BoxGeometry(0.07, 0.22, 0.48), palette.darkRecess, [-0.07, -0.24, z]);
    if (idx === 3) {
      // HDMI 2.1b port: gold-plated tongue
      addMesh(bracket, new THREE.BoxGeometry(0.05, 0.07, 0.4), palette.gold, [-0.1, -0.24, z]);
    } else {
      // DisplayPort 2.1b UBR20 ports: dark tongue with gold contact strip
      addMesh(bracket, new THREE.BoxGeometry(0.05, 0.09, 0.42), palette.anodizedDark, [-0.1, -0.24, z]);
      addMesh(bracket, new THREE.BoxGeometry(0.03, 0.035, 0.34), palette.gold, [-0.125, -0.24, z]);
    }
  });

  // Exhaust vent slots above the I/O ports
  const ventInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.07, 0.09, 0.3),
    palette.darkRecess,
    12
  );
  let ventIdx = 0;
  [-0.72, 0, 0.72].forEach((vz) => {
    [0.2, 0.4, 0.6, 0.8].forEach((vy) => {
      dummy.position.set(-0.065, vy, vz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      ventInst.setMatrixAt(ventIdx++, dummy.matrix);
    });
  });
  ventInst.instanceMatrix.needsUpdate = true;
  bracket.add(ventInst);

  bracket.userData = { partKey: "bracket" };

  const pcie = new THREE.Group();
  pcie.position.set(0.45, -0.2, 2.3);
  card.add(pcie);
  rememberPartTransform(pcie, [0.45, -0.9, 3.8], [2.0, -2.5, 0]);

  addMesh(pcie, new RoundedBoxGeometry(5.1, 0.15, 0.3, 2, 0.03), palette.pcbBlack, [0, 0, 0]);
  addMesh(pcie, new RoundedBoxGeometry(0.18, 0.17, 0.34, 2, 0.025), palette.pcbBlack, [2.52, 0, 0.02]);
  addMesh(pcie, new THREE.BoxGeometry(0.12, 0.11, 0.12), palette.darkRecess, [-1.55, 0.01, 0.16]);
  const fingerInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.14, 0.035), palette.gold, 22);
  for (let i = 0; i < 22; i++) {
    dummy.position.set(-2.3 + i * 0.22, 0, 0.155);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    fingerInst.setMatrixAt(i, dummy.matrix);
  }
  fingerInst.instanceMatrix.needsUpdate = true;
  pcie.add(fingerInst);
  pcie.userData = { partKey: "pcie" };

  const topBar = new THREE.Group();
  topBar.position.set(0, 0, -2.26);
  card.add(topBar);
  rememberPartTransform(topBar, [0, 1.2, -3.8], [-2.0, 2.5, 0]);

  // Glossy side branding bar + white-lit GEFORCE RTX 5090 edge logo
  addMesh(topBar, new RoundedBoxGeometry(3.68, 0.5, 0.1, 2, 0.025), palette.matteCharcoal, [1.68, 0.12, -0.015]);
  const logoPlate = new THREE.Mesh(new THREE.PlaneGeometry(3.44, 0.44), palette.edgeLogo);
  logoPlate.rotation.y = Math.PI;
  logoPlate.position.set(1.7, 0.12, -0.072);
  topBar.add(logoPlate);
  addMesh(topBar, new THREE.BoxGeometry(3.2, 0.028, 0.03), palette.whiteGlow, [1.7, -0.165, -0.06]);

  // 12V-2x6 connector with 12 power pins + 4 sideband pins
  addMesh(topBar, new RoundedBoxGeometry(0.9, 0.38, 0.34, 2, 0.035), palette.matteCharcoal, [-0.15, 0.12, -0.09]);
  addMesh(topBar, new RoundedBoxGeometry(0.76, 0.26, 0.05, 2, 0.015), palette.darkRecess, [-0.15, 0.12, -0.262]);
  const pinInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.05, 0.04), palette.gold, 12);
  let pinIdx = 0;
  [0.165, 0.095].forEach((py) => {
    for (let i = 0; i < 6; i++) {
      dummy.position.set(-0.41 + i * 0.104, py, -0.285);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pinInst.setMatrixAt(pinIdx++, dummy.matrix);
    }
  });
  pinInst.instanceMatrix.needsUpdate = true;
  topBar.add(pinInst);
  const senseInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.03, 0.035), palette.steel, 4);
  for (let i = 0; i < 4; i++) {
    dummy.position.set(-0.27 + i * 0.08, 0.032, -0.285);
    dummy.updateMatrix();
    senseInst.setMatrixAt(i, dummy.matrix);
  }
  senseInst.instanceMatrix.needsUpdate = true;
  topBar.add(senseInst);
  topBar.userData = { partKey: "power" };

  card.userData = {
    modelId: "rtx5090",
    part1,
    part2,
    part3,
    part4,
    part5,
    part6,
    part7,
    part8,
    bracket,
    pcie,
    topBar,
  };

  const partGroupByKey = {
    frontShroud: part1,
    frontFan: part2,
    fanFrame: part3,
    heatsink: part4,
    pcb: part5,
    thermalPlate: part6,
    backplate: part7,
    rearShroud: part8,
    bracket,
    pcie,
    power: topBar,
  };

  card.traverse((child) => {
    if (child.isMesh) {
      interactiveMeshes.push(child);
      child.userData.origMaterial = child.material;
    }
  });

  return { card, partGroupByKey, interactiveMeshes, groupTransformData };
}

export default createRtx5090Card;
