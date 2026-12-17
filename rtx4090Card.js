/**
 * rtx4090Card.js — Photorealistic NVIDIA GeForce RTX 4090 Founders Edition (Three.js)
 *
 * Built from real hardware teardown proportions:
 * - Extruded chamfered titanium-champagne figure-8 perimeter frame with Torx fasteners
 * - Matte charcoal left shroud plate with brushed PBR "RTX 4090" faceplate & fin wedges
 * - 7-blade swept-profile 120mm axial intake & counter-rotating rear exhaust fans
 * - 96-fin dark anodized radiator stack rendered in 1 draw call via InstancedMesh + 4 copper heat pipes
 * - Matte-black V-notched PCB with trace artwork, mirror AD102 die, 12 labelled GDDR6X chips,
 *   LR22 VRM chokes, polymer capacitors, SMD arrays, and gold test pads
 * - Die-cast thermal midplate with silicone thermal pads, PBR X-truss backplate,
 *   stainless steel triple-slot I/O bracket, gold PCIe 4.0 x16 fingers, and 12VHPWR header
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
// Procedural Micro-Brushed & Engraved Hardware Textures
// ---------------------------------------------------------------------------

function createRtx4090FaceplateTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 768;
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 1024, 768);
  grad.addColorStop(0, "#22262c");
  grad.addColorStop(0.5, "#181b20");
  grad.addColorStop(1, "#111317");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 768);

  // Fine horizontal brushed anodizing + micro speckle
  for (let y = 0; y < 768; y += 2) {
    const bright = Math.random() > 0.5;
    ctx.fillStyle = `rgba(${bright ? 255 : 0},${bright ? 255 : 0},${bright ? 255 : 0},${(Math.random() * 0.035).toFixed(3)})`;
    ctx.fillRect(0, y, 1024, 1);
  }
  for (let i = 0; i < 5200; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 768;
    ctx.fillStyle = `rgba(255,255,255,${(Math.random() * 0.03).toFixed(3)})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Inset machined border
  ctx.strokeStyle = "rgba(203, 213, 225, 0.28)";
  ctx.lineWidth = 3;
  ctx.strokeRect(46, 46, 932, 676);
  ctx.strokeStyle = "rgba(8, 10, 14, 0.85)";
  ctx.lineWidth = 5;
  ctx.strokeRect(56, 56, 912, 656);

  // Corner registration ticks
  ctx.fillStyle = "rgba(118, 185, 0, 0.9)";
  ctx.fillRect(78, 78, 44, 5);
  ctx.fillRect(902, 78, 44, 5);
  ctx.fillRect(78, 685, 44, 5);
  ctx.fillRect(902, 685, 44, 5);

  // Engraved shadow + bright title
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 104px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
  ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
  ctx.fillText("RTX 4090", 516, 376);
  ctx.fillStyle = "#e2e8f0";
  ctx.fillText("RTX 4090", 512, 370);

  ctx.font = "600 24px 'JetBrains Mono', monospace";
  ctx.fillStyle = "rgba(203, 213, 225, 0.72)";
  ctx.fillText("F O U N D E R S   E D I T I O N", 512, 462);

  ctx.fillStyle = "rgba(118, 185, 0, 0.95)";
  ctx.fillRect(412, 498, 200, 4);

  ctx.font = "500 17px 'JetBrains Mono', monospace";
  ctx.fillStyle = "rgba(148, 163, 184, 0.65)";
  ctx.fillText("24 GB GDDR6X  ·  ADA LOVELACE", 512, 530);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createRtx4090FaceplateBumpTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#3a3a3a";
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = "#101010";
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 28, 456, 328);

  ctx.fillStyle = "#e8e8e8";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 52px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
  ctx.fillText("RTX 4090", 256, 184);
  ctx.font = "600 12px 'JetBrains Mono', monospace";
  ctx.fillText("FOUNDERS EDITION", 256, 232);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function createGeforceEdgeLogoTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 128;
  const ctx = c.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, "#171a1f");
  grad.addColorStop(0.5, "#0b0d11");
  grad.addColorStop(1, "#14171c");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 128);

  // Subtle glass sheen
  const sheen = ctx.createLinearGradient(0, 0, 1024, 128);
  sheen.addColorStop(0.2, "rgba(255,255,255,0)");
  sheen.addColorStop(0.45, "rgba(255,255,255,0.09)");
  sheen.addColorStop(0.55, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 1024, 128);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "600 56px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("GEFORCE RTX", 512, 58);

  // Green edge-light underline
  ctx.fillStyle = "#76b900";
  ctx.fillRect(250, 102, 524, 5);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createGpuDieTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, "#1b232f");
  grad.addColorStop(0.3, "#324254");
  grad.addColorStop(0.55, "#19212b");
  grad.addColorStop(0.8, "#2c3c48");
  grad.addColorStop(1, "#3a4a52");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Hierarchical floorplan grid (SM clusters)
  ctx.strokeStyle = "rgba(148, 197, 210, 0.16)";
  ctx.lineWidth = 1;
  for (let i = 24; i < 488; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 24);
    ctx.lineTo(i, 488);
    ctx.moveTo(24, i);
    ctx.lineTo(488, i);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(168, 214, 226, 0.34)";
  ctx.lineWidth = 2;
  for (let i = 24; i <= 488; i += 116) {
    ctx.beginPath();
    ctx.moveTo(i, 24);
    ctx.lineTo(i, 488);
    ctx.moveTo(24, i);
    ctx.lineTo(488, i);
    ctx.stroke();
  }

  // Diagonal dicing reflections
  ctx.fillStyle = "rgba(186, 230, 253, 0.06)";
  ctx.beginPath();
  ctx.moveTo(24, 260);
  ctx.lineTo(300, 24);
  ctx.lineTo(380, 24);
  ctx.lineTo(24, 350);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(226, 232, 240, 0.85)";
  ctx.font = "700 32px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("NVIDIA", 256, 232);
  ctx.font = "500 19px 'JetBrains Mono', monospace";
  ctx.fillStyle = "rgba(186, 198, 212, 0.82)";
  ctx.fillText("AD102-300-A1", 256, 270);
  ctx.font = "500 12px 'JetBrains Mono', monospace";
  ctx.fillStyle = "rgba(148, 163, 184, 0.6)";
  ctx.fillText("TAIWAN 2245A1 · 16384 CUDA", 256, 296);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createBackplateTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 1024, 512);
  grad.addColorStop(0, "#1b1e23");
  grad.addColorStop(0.5, "#14171b");
  grad.addColorStop(1, "#101216");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  for (let y = 0; y < 512; y += 2) {
    const bright = Math.random() > 0.5;
    ctx.fillStyle = `rgba(${bright ? 255 : 0},${bright ? 255 : 0},${bright ? 255 : 0},${(Math.random() * 0.03).toFixed(3)})`;
    ctx.fillRect(0, y, 1024, 1);
  }

  // Inset border
  ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, 972, 460);

  // Stamped X-truss reinforcement (double-line)
  ctx.lineCap = "round";
  [["rgba(8, 10, 13, 0.85)", 12], ["rgba(196, 186, 168, 0.6)", 5]].forEach(([color, width]) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(318, 34);
    ctx.lineTo(706, 478);
    ctx.moveTo(706, 34);
    ctx.lineTo(318, 478);
    ctx.stroke();
  });

  ctx.fillStyle = "rgba(226, 232, 240, 0.82)";
  ctx.font = "700 38px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("RTX 4090", 512, 416);
  ctx.font = "500 15px 'JetBrains Mono', monospace";
  ctx.fillStyle = "rgba(148, 163, 184, 0.72)";
  ctx.fillText("FOUNDERS EDITION  ·  24 GB GDDR6X  ·  450 W", 512, 450);

  // Corner registration marks
  ctx.strokeStyle = "rgba(118, 185, 0, 0.75)";
  ctx.lineWidth = 3;
  [[46, 46, 1, 1], [978, 46, -1, 1], [46, 466, 1, -1], [978, 466, -1, -1]].forEach(([x, y, sx, sy]) => {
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

function createBackplateBumpTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#3a3a3a";
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = "#d8d8d8";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(159, 17);
  ctx.lineTo(353, 239);
  ctx.moveTo(353, 17);
  ctx.lineTo(159, 239);
  ctx.stroke();
  ctx.fillStyle = "#e8e8e8";
  ctx.font = "700 20px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("RTX 4090", 256, 210);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function createPcbTraceTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#0b1116";
  ctx.fillRect(0, 0, 512, 512);

  // Multi-layer copper trace routing
  const layers = ["rgba(28, 74, 58, 0.75)", "rgba(18, 52, 42, 0.9)", "rgba(44, 96, 72, 0.55)"];
  for (let l = 0; l < 3; l++) {
    ctx.strokeStyle = layers[l];
    ctx.lineWidth = 2 + l;
    for (let i = 0; i < 26; i++) {
      const y0 = (i / 26) * 512 + (l * 7);
      const x0 = (i * 53 + l * 89) % 460;
      ctx.beginPath();
      ctx.moveTo(x0, 0);
      ctx.lineTo(x0, y0);
      ctx.lineTo(x0 + 46, y0 + 46);
      ctx.lineTo(x0 + 46, 512);
      ctx.stroke();
    }
  }

  // Vias and test pads
  for (let i = 0; i < 90; i++) {
    const x = (i * 131 + 37) % 500;
    const y = (i * 197 + 91) % 500;
    ctx.fillStyle = "rgba(182, 146, 74, 0.5)";
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#05080b";
    ctx.beginPath();
    ctx.arc(x, y, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Silkscreen component outlines
  ctx.strokeStyle = "rgba(226, 232, 240, 0.28)";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 12; i++) {
    ctx.strokeRect(30 + (i % 4) * 118, 36 + Math.floor(i / 4) * 150, 74, 42);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(0.5, 0.5);
  tex.anisotropy = 4;
  return tex;
}

function createFanCapTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");

  const grad = ctx.createRadialGradient(96, 88, 8, 128, 128, 128);
  grad.addColorStop(0, "#c8cdd5");
  grad.addColorStop(0.5, "#7c8490");
  grad.addColorStop(1, "#4c535d");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  for (let r = 26; r < 128; r += 10) {
    ctx.lineWidth = r % 20 === 6 ? 2 : 1;
    ctx.beginPath();
    ctx.arc(128, 128, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "#181b20";
  ctx.beginPath();
  ctx.arc(128, 128, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(226, 232, 240, 0.55)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(128, 128, 62, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#e5e7eb";
  ctx.font = "700 26px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("RTX", 128, 122);
  ctx.font = "600 11px 'JetBrains Mono', monospace";
  ctx.fillStyle = "rgba(148, 163, 184, 0.9)";
  ctx.fillText("4090", 128, 146);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createVramLabelTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#20242b";
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = "#2a2f37";
  ctx.fillRect(8, 8, 112, 112);
  ctx.fillStyle = "rgba(226, 232, 240, 0.82)";
  ctx.textAlign = "center";
  ctx.font = "700 15px 'JetBrains Mono', monospace";
  ctx.fillText("MICRON", 64, 46);
  ctx.font = "600 12px 'JetBrains Mono', monospace";
  ctx.fillStyle = "rgba(186, 198, 212, 0.75)";
  ctx.fillText("D8BZC", 64, 68);
  ctx.fillText("2GU47", 64, 86);
  ctx.fillStyle = "rgba(118, 185, 0, 0.85)";
  ctx.fillRect(40, 100, 48, 3);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------------------------------------------------------------------------
// Custom Extruded Geometry Helpers (Real Industrial Profiles)
// ---------------------------------------------------------------------------

function createVNotchedPcbGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-3.55, -2.02);
  s.lineTo(2.95, -2.02);
  s.lineTo(3.45, -1.42);
  s.lineTo(2.35, 0.0);
  s.lineTo(3.45, 1.42);
  s.lineTo(2.95, 2.02);
  s.lineTo(-3.55, 2.02);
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
// Main Photorealistic RTX 4090 Card Builder
// ---------------------------------------------------------------------------

export function createRtx4090Card({ RoundedBoxGeometry }) {
  const interactiveMeshes = [];
  const groupTransformData = new Map();

  const brushedChampagneTex = brushedMetalTexture("#cac2b2", 0.09, 2, 2);
  const brushedChampagneRough = brushedRoughnessTexture(128, 0.26, 2, 2);
  const brushedDarkTex = brushedMetalTexture("#2a2e35", 0.07, 2, 2);
  const brushedDarkRough = brushedRoughnessTexture(168, 0.24, 2, 2);
  const fanCapTex = createFanCapTexture();

  const palette = {
    champagne: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: brushedChampagneTex,
      roughnessMap: brushedChampagneRough,
      metalness: 0.9,
      roughness: 0.34,
      clearcoat: 0.22,
      clearcoatRoughness: 0.42,
      envMapIntensity: 1.15,
    }),
    matteCharcoal: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: brushedDarkTex,
      roughnessMap: brushedDarkRough,
      metalness: 0.46,
      roughness: 0.52,
      envMapIntensity: 0.95,
    }),
    anodizedDark: new THREE.MeshStandardMaterial({
      color: 0x242932,
      metalness: 0.78,
      roughness: 0.32,
      envMapIntensity: 1.05,
    }),
    finAnodized: new THREE.MeshStandardMaterial({
      color: 0x3d444f,
      metalness: 0.88,
      roughness: 0.26,
      envMapIntensity: 1.15,
    }),
    copper: new THREE.MeshStandardMaterial({
      color: 0xd97845,
      metalness: 0.96,
      roughness: 0.16,
      envMapIntensity: 1.3,
    }),
    nickelChamber: new THREE.MeshStandardMaterial({
      color: 0xc8ced6,
      metalness: 0.94,
      roughness: 0.18,
      envMapIntensity: 1.25,
    }),
    pcbBlack: new THREE.MeshStandardMaterial({
      color: 0x14171c,
      metalness: 0.2,
      roughness: 0.46,
    }),
    pcbBoard: new THREE.MeshStandardMaterial({
      map: createPcbTraceTexture(),
      metalness: 0.3,
      roughness: 0.42,
      envMapIntensity: 0.6,
    }),
    substrateTeal: new THREE.MeshStandardMaterial({
      color: 0x16423c,
      metalness: 0.28,
      roughness: 0.4,
    }),
    siliconDie: new THREE.MeshPhysicalMaterial({
      map: createGpuDieTexture(),
      metalness: 0.92,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.45,
    }),
    vramChip: new THREE.MeshStandardMaterial({
      color: 0x1e2127,
      metalness: 0.38,
      roughness: 0.36,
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
    gold: new THREE.MeshStandardMaterial({
      color: 0xe2b148,
      metalness: 0.96,
      roughness: 0.16,
      envMapIntensity: 1.3,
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
      color: 0x1d2128,
      metalness: 0.44,
      roughness: 0.28,
      envMapIntensity: 1.1,
    }),
    fanHousing: new THREE.MeshStandardMaterial({
      color: 0x15181d,
      metalness: 0.4,
      roughness: 0.4,
    }),
    fanHubMetal: new THREE.MeshStandardMaterial({
      color: 0x9aa4b0,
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
    rtxFaceplate: new THREE.MeshPhysicalMaterial({
      map: createRtx4090FaceplateTexture(),
      bumpMap: createRtx4090FaceplateBumpTexture(),
      bumpScale: 0.02,
      metalness: 0.56,
      roughness: 0.4,
      clearcoat: 0.4,
      clearcoatRoughness: 0.28,
      envMapIntensity: 1.0,
    }),
    bpPlateMat: new THREE.MeshStandardMaterial({
      map: createBackplateTexture(),
      bumpMap: createBackplateBumpTexture(),
      bumpScale: 0.02,
      metalness: 0.72,
      roughness: 0.44,
      envMapIntensity: 0.95,
      side: THREE.DoubleSide,
    }),
    geforceGlow: (() => {
      const logo = createGeforceEdgeLogoTexture();
      return new THREE.MeshStandardMaterial({
        map: logo,
        emissiveMap: logo,
        emissive: 0xffffff,
        emissiveIntensity: 1.25,
        metalness: 0.3,
        roughness: 0.24,
        side: THREE.DoubleSide,
      });
    })(),
    greenGlow: new THREE.MeshStandardMaterial({
      color: 0x223508,
      emissive: 0x7ac412,
      emissiveIntensity: 1.8,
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
  card.name = "RTX4090_FoundersEdition";

  // PART 1: FRONT SHROUD
  const part1 = new THREE.Group();
  part1.position.set(0, 0.96, 0);
  card.add(part1);
  rememberPartTransform(part1, [0, 4.4, 0.3], [-14.0, 0, 0]);

  const outerRimGeo = createRoundedFrameGeometry(10.0, 4.46, 0.72, 0.26, 0.26);
  addMesh(part1, outerRimGeo, palette.champagne, [0, 0, 0]);
  // Dark inner gasket ring
  addMesh(
    part1,
    createRoundedFrameGeometry(9.42, 3.9, 0.6, 0.055, 0.2, 0.025),
    palette.anodizedDark,
    [0, -0.03, 0]
  );

  const leftPlateShape = new THREE.Shape();
  leftPlateShape.moveTo(-4.62, -1.86);
  leftPlateShape.lineTo(-1.8, -1.86);
  leftPlateShape.lineTo(-0.08, 0.0);
  leftPlateShape.lineTo(-1.8, 1.86);
  leftPlateShape.lineTo(-4.62, 1.86);
  leftPlateShape.quadraticCurveTo(-4.68, 1.86, -4.68, 1.6);
  leftPlateShape.lineTo(-4.68, -1.6);
  leftPlateShape.quadraticCurveTo(-4.68, -1.86, -4.62, -1.86);
  const leftPlateGeo = new THREE.ExtrudeGeometry(leftPlateShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  leftPlateGeo.rotateX(-Math.PI / 2);
  addMesh(part1, leftPlateGeo, palette.matteCharcoal, [0, -0.04, 0]);

  const rtxPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(3.3, 2.42),
    palette.rtxFaceplate
  );
  rtxPlate.rotation.x = -Math.PI / 2;
  rtxPlate.position.set(-2.7, 0.138, 0);
  rtxPlate.receiveShadow = true;
  part1.add(rtxPlate);

  // Machined champagne bezel around the engraved faceplate
  addMesh(part1, new RoundedBoxGeometry(3.42, 0.055, 0.055, 2, 0.018), palette.champagne, [-2.7, 0.132, 1.25]);
  addMesh(part1, new RoundedBoxGeometry(3.42, 0.055, 0.055, 2, 0.018), palette.champagne, [-2.7, 0.132, -1.25]);
  addMesh(part1, new RoundedBoxGeometry(0.055, 0.055, 2.54, 2, 0.018), palette.champagne, [-4.36, 0.132, 0]);
  addMesh(part1, new RoundedBoxGeometry(0.055, 0.055, 2.54, 2, 0.018), palette.champagne, [-1.04, 0.132, 0]);

  const makeWedge = (signZ) => {
    const s = new THREE.Shape();
    s.moveTo(-1.45, signZ * 1.94);
    s.lineTo(1.45, signZ * 1.94);
    s.lineTo(0.0, signZ * 0.26);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 1,
    });
    g.rotateX(-Math.PI / 2);
    return g;
  };
  addMesh(part1, makeWedge(1), palette.matteCharcoal, [0, -0.04, 0]);
  addMesh(part1, makeWedge(-1), palette.matteCharcoal, [0, -0.04, 0]);

  addMesh(part1, new RoundedBoxGeometry(0.18, 0.24, 5.15, 2, 0.04), palette.champagne, [0, 0.04, 0], [0, 0.72, 0]);
  addMesh(part1, new RoundedBoxGeometry(0.18, 0.24, 5.15, 2, 0.04), palette.champagne, [0, 0.04, 0], [0, -0.72, 0]);

  const fanTrim = new THREE.Mesh(new THREE.TorusGeometry(1.76, 0.06, 16, 64), palette.champagne);
  fanTrim.rotation.x = Math.PI / 2;
  fanTrim.position.set(2.45, 0.08, 0);
  fanTrim.castShadow = true;
  part1.add(fanTrim);

  const fanTrimInner = new THREE.Mesh(new THREE.TorusGeometry(1.86, 0.036, 10, 64), palette.anodizedDark);
  fanTrimInner.rotation.x = Math.PI / 2;
  fanTrimInner.position.set(2.45, 0.075, 0);
  part1.add(fanTrimInner);

  // Signature green edge-light accent on the left flank
  addMesh(part1, new THREE.BoxGeometry(0.035, 0.05, 2.35), palette.greenGlow, [-4.76, 0.1, 0]);
  addMesh(part1, new RoundedBoxGeometry(0.09, 0.1, 2.5, 2, 0.02), palette.champagne, [-4.8, 0.06, 0]);

  addScrewRing(
    part1,
    palette.steel,
    [
      [-4.45, 2.1], [-2.25, 2.1], [0, 2.1], [2.25, 2.1], [4.45, 2.1],
      [-4.45, -2.1], [-2.25, -2.1], [0, -2.1], [2.25, -2.1], [4.45, -2.1],
    ],
    0.172
  );

  part1.userData = { partKey: "frontShroud", partNum: 1 };

  // PART 2: AXIAL FAN
  const part2 = new THREE.Group();
  part2.position.set(2.45, 0.82, 0);
  card.add(part2);
  rememberPartTransform(part2, [2.45, 3.4, 0.2], [-10.0, 0, 0]);

  const frontFan = createAxialFan({
    parent: part2,
    palette,
    bladeGeo,
    isFront: true,
    bladeCount: 7,
    scale: 1.0,
    capTexture: fanCapTex,
    accentRingMaterial: palette.champagne,
  });
  part2.userData = { fan: frontFan, partKey: "frontFan", partNum: 2 };

  // PART 3: FAN FRAME
  const part3 = new THREE.Group();
  part3.position.set(2.45, 0.54, 0);
  card.add(part3);
  rememberPartTransform(part3, [2.45, 2.4, 0.1], [-6.0, 0, 0]);

  addMesh(part3, new THREE.CylinderGeometry(1.8, 1.8, 0.16, 48, 1, true), palette.anodizedDark, [0, 0, 0]);
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    addMesh(
      part3,
      new THREE.BoxGeometry(0.09, 0.07, 1.72),
      palette.anodizedDark,
      [Math.sin(angle) * 0.85, 0, Math.cos(angle) * 0.85],
      [0, angle, 0]
    );
  }
  addMesh(part3, new THREE.CylinderGeometry(0.64, 0.64, 0.16, 32), palette.matteCharcoal, [0, 0, 0]);
  addMesh(part3, new THREE.TorusGeometry(0.48, 0.04, 12, 36), palette.copper, [0, 0, 0], [Math.PI / 2, 0, 0]);
  addMesh(part3, new THREE.TorusGeometry(0.6, 0.022, 10, 36), palette.greenGlow, [0, 0.085, 0], [Math.PI / 2, 0, 0]);

  part3.userData = { partKey: "fanFrame", partNum: 3 };

  // PART 4: VAPOR CHAMBER HEATSINK (96 Instanced Fins + 4 Sintered Copper Heat Pipes)
  const part4 = new THREE.Group();
  part4.position.set(0, 0.2, 0);
  card.add(part4);
  rememberPartTransform(part4, [0, 1.4, 0], [-2.0, 0, 0]);

  addMesh(part4, new RoundedBoxGeometry(4.4, 0.2, 3.85, 2, 0.06), palette.nickelChamber, [-1.85, -0.22, 0]);
  addMesh(part4, new RoundedBoxGeometry(2.5, 0.18, 2.34, 3, 0.05), palette.nickelChamber, [-0.55, -0.13, 0]);

  // Four die-spring mounting screws around the vapor chamber cold plate
  [
    [-1.58, 0.86], [0.48, 0.86], [-1.58, -0.86], [0.48, -0.86],
  ].forEach(([sx, sz]) => {
    addMesh(part4, new THREE.CylinderGeometry(0.065, 0.065, 0.1, 12), palette.steel, [sx, 0.0, sz]);
    addMesh(part4, new THREE.CylinderGeometry(0.03, 0.03, 0.12, 8), palette.anodizedDark, [sx, 0.0, sz]);
  });

  const finCount = 96;
  const finGeo = new THREE.BoxGeometry(0.03, 0.98, 4.1);
  const finInstanced = new THREE.InstancedMesh(finGeo, palette.finAnodized, finCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < finCount; i++) {
    const x = -4.55 + i * (9.1 / (finCount - 1));
    dummy.position.set(x, 0.3, 0);
    const scaleY = Math.abs(x) < 0.7 ? 0.9 : 1.0;
    dummy.scale.set(1, scaleY, 1);
    dummy.updateMatrix();
    finInstanced.setMatrixAt(i, dummy.matrix);
  }
  finInstanced.instanceMatrix.needsUpdate = true;
  finInstanced.castShadow = true;
  part4.add(finInstanced);

  // Fin stack top rails
  addMesh(part4, new RoundedBoxGeometry(9.18, 0.07, 0.14, 2, 0.025), palette.finAnodized, [-0.02, 0.79, 2.02]);
  addMesh(part4, new RoundedBoxGeometry(9.18, 0.07, 0.14, 2, 0.025), palette.finAnodized, [-0.02, 0.79, -2.02]);
  addMesh(part4, new RoundedBoxGeometry(0.16, 0.1, 3.95, 2, 0.03), palette.steel, [-4.56, 0.76, 0]);
  addMesh(part4, new RoundedBoxGeometry(0.16, 0.1, 3.95, 2, 0.03), palette.steel, [4.5, 0.76, 0]);

  const pipeOffsetsZ = [-1.35, -0.45, 0.45, 1.35];
  pipeOffsetsZ.forEach((zOff, idx) => {
    const bendZ = idx < 2 ? zOff - 0.18 : zOff + 0.18;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.2, -0.14, zOff * 0.65),
      new THREE.Vector3(-1.8, -0.14, zOff * 0.72),
      new THREE.Vector3(0.4, 0.02, bendZ),
      new THREE.Vector3(2.4, 0.12, bendZ),
      new THREE.Vector3(4.3, 0.12, zOff * 0.92),
    ]);
    const tubeGeo = new THREE.TubeGeometry(curve, 28, 0.11, 12, false);
    addMesh(part4, tubeGeo, palette.copper, [0, 0, 0]);
  });
  // Solder manifolds clamping the heat pipes
  addMesh(part4, new RoundedBoxGeometry(0.42, 0.09, 3.0, 2, 0.03), palette.copper, [-1.8, 0.0, 0]);
  addMesh(part4, new RoundedBoxGeometry(0.42, 0.09, 3.0, 2, 0.03), palette.copper, [2.42, 0.14, 0]);

  part4.userData = { partKey: "heatsink", partNum: 4 };

  // PART 5: MATTE-BLACK V-NOTCHED PCB, AD102 DIE & 24GB GDDR6X
  const part5 = new THREE.Group();
  part5.position.set(-1.15, -0.06, 0);
  card.add(part5);
  rememberPartTransform(part5, [-1.15, 0.2, 0], [2.0, 0, 0]);

  addMesh(part5, createVNotchedPcbGeometry(), palette.pcbBoard, [0, 0, 0]);

  addMesh(part5, new RoundedBoxGeometry(1.96, 0.055, 1.96, 2, 0.03), palette.substrateTeal, [-0.55, 0.072, 0]);
  addMesh(part5, createRoundedFrameGeometry(1.8, 1.8, 0.16, 0.14, 0.08, 0.02), palette.steel, [-0.55, 0.088, 0]);
  addMesh(part5, new RoundedBoxGeometry(1.22, 0.1, 1.38, 2, 0.02), palette.siliconDie, [-0.55, 0.108, 0]);

  // Die-side decoupling capacitors
  [[-1.22, -0.9], [-1.22, 0.9], [0.12, -0.9], [0.12, 0.9], [-1.22, 0], [0.12, 0]].forEach(([cx, cz]) => {
    addMesh(part5, new THREE.BoxGeometry(0.1, 0.05, 0.18), palette.smdTan, [cx, 0.105, cz]);
  });

  const vramCoords = [
    [-1.85, -1.15], [-1.85, -0.38], [-1.85, 0.38], [-1.85, 1.15],
    [0.75, -1.15], [0.75, -0.38], [0.75, 0.38], [0.75, 1.15],
    [-0.95, -1.48], [-0.15, -1.48],
    [-0.95, 1.48], [-0.15, 1.48],
  ];
  const vramInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.46, 0.055, 0.58),
    palette.vramChip,
    vramCoords.length
  );
  const vramLabels = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.36, 0.46),
    new THREE.MeshStandardMaterial({ map: createVramLabelTexture(), metalness: 0.3, roughness: 0.45 }),
    vramCoords.length
  );
  vramCoords.forEach(([vx, vz], idx) => {
    dummy.position.set(vx, 0.08, vz);
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    vramInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(vx, 0.111, vz);
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.updateMatrix();
    vramLabels.setMatrixAt(idx, dummy.matrix);
  });
  vramInst.instanceMatrix.needsUpdate = true;
  vramLabels.instanceMatrix.needsUpdate = true;
  part5.add(vramInst);
  part5.add(vramLabels);

  const chokeInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.32, 0.16, 0.28),
    palette.chokeGray,
    20
  );
  for (let i = 0; i < 10; i++) {
    const z = -1.62 + i * 0.36;
    dummy.position.set(-2.55, 0.12, z);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    chokeInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(1.48, 0.12, z);
    dummy.updateMatrix();
    chokeInst.setMatrixAt(i + 10, dummy.matrix);
  }
  chokeInst.instanceMatrix.needsUpdate = true;
  part5.add(chokeInst);

  const capInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.18, 12),
    palette.capacitorSilver,
    16
  );
  for (let i = 0; i < 8; i++) {
    const z = -1.4 + i * 0.4;
    dummy.position.set(-2.98, 0.13, z);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    capInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(1.92, 0.13, z);
    dummy.updateMatrix();
    capInst.setMatrixAt(i + 8, dummy.matrix);
  }
  capInst.instanceMatrix.needsUpdate = true;
  part5.add(capInst);

  // SMD resistor / MLCC arrays and gold test pads
  const smdPositions = [];
  for (let i = 0; i < 8; i++) {
    smdPositions.push([-3.28, -1.5 + i * 0.42]);
    smdPositions.push([2.25, -1.5 + i * 0.42]);
    smdPositions.push([-1.0 + i * 0.36, 1.78]);
    smdPositions.push([-1.0 + i * 0.36, -1.78]);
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
  for (let i = 0; i < 10; i++) padCoords.push([-3.38, -1.35 + i * 0.3]);
  const padInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.025, 0.09), palette.gold, padCoords.length);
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
  part6.position.set(-1.15, -0.26, 0);
  card.add(part6);
  rememberPartTransform(part6, [-1.15, -1.1, 0], [6.0, 0, 0]);

  addMesh(part6, new RoundedBoxGeometry(7.2, 0.14, 4.18, 2, 0.06), palette.anodizedDark, [0, 0, 0]);
  addMesh(part6, new RoundedBoxGeometry(6.6, 0.05, 0.12, 2, 0.02), palette.finAnodized, [0, 0.085, 1.68]);
  addMesh(part6, new RoundedBoxGeometry(6.6, 0.05, 0.12, 2, 0.02), palette.finAnodized, [0, 0.085, -1.68]);

  const pads = [
    [-1.85, 0.09, -0.75], [-1.85, 0.09, 0.75],
    [0.75, 0.09, -0.75], [0.75, 0.09, 0.75],
    [1.48, 0.09, 0], [-2.55, 0.09, 0],
    [-1.85, 0.09, 0], [0.75, 0.09, 0],
    [-0.55, 0.09, -1.05], [-0.55, 0.09, 1.05],
  ];
  pads.forEach(([px, py, pz]) => {
    addMesh(part6, new THREE.BoxGeometry(0.45, 0.04, 1.25), palette.thermalPad, [px, py, pz]);
  });
  [[-3.3, 1.8], [3.3, 1.8], [-3.3, -1.8], [3.3, -1.8]].forEach(([sx, sz]) => {
    addMesh(part6, new THREE.CylinderGeometry(0.11, 0.11, 0.2, 12), palette.steel, [sx, 0.04, sz]);
  });

  part6.userData = { partKey: "thermalPlate", partNum: 6 };

  // PART 7: ANODIZED BACKPLATE & SPRING-STEEL X-CLAMP
  const part7 = new THREE.Group();
  part7.position.set(0, -0.68, 0);
  card.add(part7);
  rememberPartTransform(part7, [0, -2.4, -0.1], [10.0, 0, 0]);

  addMesh(part7, new RoundedBoxGeometry(9.8, 0.13, 4.38, 3, 0.18), palette.matteCharcoal, [0, 0, 0]);

  const bpPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(9.4, 4.05),
    palette.bpPlateMat
  );
  bpPlate.rotation.x = Math.PI / 2;
  bpPlate.position.set(0, -0.072, 0);
  bpPlate.receiveShadow = true;
  part7.add(bpPlate);

  addMesh(part7, new THREE.BoxGeometry(1.65, 0.07, 0.2), palette.steel, [-1.7, -0.09, 0], [0, 0.785, 0]);
  addMesh(part7, new THREE.BoxGeometry(1.65, 0.07, 0.2), palette.steel, [-1.7, -0.09, 0], [0, -0.785, 0]);
  [
    [-2.15, -0.8, 0.45], [-1.25, -0.8, -0.45], [-1.25, -0.8, 0.45], [-2.15, -0.8, -0.45],
  ].forEach(([sx, , sz]) => {
    addMesh(part7, new THREE.CylinderGeometry(0.075, 0.075, 0.07, 12), palette.steel, [sx, -0.125, sz]);
    addMesh(part7, new THREE.CylinderGeometry(0.032, 0.032, 0.08, 8), palette.gold, [sx, -0.13, sz]);
  });

  addMesh(part7, new THREE.CylinderGeometry(1.74, 1.74, 0.18, 48), palette.anodizedDark, [2.45, 0, 0]);
  const ventRing = new THREE.Mesh(new THREE.TorusGeometry(1.64, 0.055, 12, 64), palette.champagne);
  ventRing.rotation.x = Math.PI / 2;
  ventRing.position.set(2.45, -0.088, 0);
  part7.add(ventRing);

  addScrewRing(
    part7,
    palette.steel,
    [
      [-4.55, 1.92], [-2.3, 1.98], [0, 1.98], [4.55, 1.92], [4.55, 0], [4.55, -1.92],
      [-4.55, -1.92], [-2.3, -1.98], [0, -1.98], [-4.55, 0], [0.72, 1.98], [4.18, 1.92],
    ],
    -0.086
  );

  part7.userData = { partKey: "backplate", partNum: 7 };

  // PART 8: REAR SHROUD & FLOW-THROUGH EXHAUST FAN
  const part8 = new THREE.Group();
  part8.position.set(0, -0.96, 0);
  card.add(part8);
  rememberPartTransform(part8, [0, -4.0, -0.2], [14.0, 0, 0]);

  const rearRimGeo = createRoundedFrameGeometry(10.0, 4.46, 0.72, 0.26, 0.22);
  addMesh(part8, rearRimGeo, palette.champagne, [0, 0, 0]);
  addMesh(
    part8,
    createRoundedFrameGeometry(9.42, 3.9, 0.6, 0.055, 0.16, 0.025),
    palette.anodizedDark,
    [0, 0.025, 0]
  );

  const rearFan = createAxialFan({
    parent: part8,
    palette,
    bladeGeo,
    isFront: false,
    bladeCount: 7,
    scale: 1.0,
    capTexture: fanCapTex,
    accentRingMaterial: palette.champagne,
  });
  rearFan.position.set(2.45, -0.02, 0);

  for (let i = 0; i < 9; i++) {
    addMesh(part8, new THREE.BoxGeometry(0.08, 0.2, 3.85), palette.champagne, [-4.1 + i * 0.46, 0, 0]);
  }
  // Horizontal grille tie-bar across the exhaust fins
  addMesh(part8, new RoundedBoxGeometry(3.96, 0.06, 0.11, 2, 0.02), palette.anodizedDark, [-2.26, 0.085, 0]);
  // Rear fan trim ring
  const rearFanRing = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.05, 14, 64), palette.anodizedDark);
  rearFanRing.rotation.x = Math.PI / 2;
  rearFanRing.position.set(2.45, 0.0, 0);
  part8.add(rearFanRing);

  addScrewRing(
    part8,
    palette.steel,
    [
      [-4.45, 2.1], [-2.25, 2.1], [0, 2.1], [4.45, 2.1], [-4.45, -2.1], [0, -2.1], [4.45, -2.1],
    ],
    -0.152
  );

  part8.userData = { rearFan, partKey: "rearShroud", partNum: 8 };

  // EXTERIOR INTERFACES: I/O Bracket, PCIe 4.0 x16, 12VHPWR
  const bracket = new THREE.Group();
  bracket.position.set(-5.06, -0.14, 0);
  card.add(bracket);
  rememberPartTransform(bracket, [-7.2, 0, 0], [-17.5, 0, 0]);

  addMesh(bracket, new RoundedBoxGeometry(0.12, 2.38, 4.3, 2, 0.04), palette.steel, [0, 0, 0]);
  addMesh(bracket, new RoundedBoxGeometry(0.1, 0.4, 0.55, 2, 0.02), palette.steel, [0, 1.32, 1.2]);
  addMesh(bracket, new THREE.BoxGeometry(0.13, 0.2, 0.18), palette.darkRecess, [0, 1.36, 1.2]);

  [-1.35, -0.45, 0.45, 1.35].forEach((z, idx) => {
    // Port shell, recessed cavity and connector tongue
    addMesh(bracket, new RoundedBoxGeometry(0.26, 0.4, 0.66, 2, 0.03), palette.steel, [0.06, -0.42, z]);
    addMesh(bracket, new THREE.BoxGeometry(0.07, 0.24, 0.48), palette.darkRecess, [-0.07, -0.42, z]);
    if (idx === 3) {
      // HDMI 2.1a port: gold-plated tongue
      addMesh(bracket, new THREE.BoxGeometry(0.05, 0.075, 0.4), palette.gold, [-0.1, -0.42, z]);
    } else {
      // DisplayPort 1.4a ports: dark tongue with gold contact strip
      addMesh(bracket, new THREE.BoxGeometry(0.05, 0.1, 0.42), palette.anodizedDark, [-0.1, -0.42, z]);
      addMesh(bracket, new THREE.BoxGeometry(0.03, 0.04, 0.34), palette.gold, [-0.125, -0.42, z]);
    }
  });

  // Hexagonal exhaust vent slots above the I/O ports
  const ventInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.07, 0.1, 0.32),
    palette.darkRecess,
    12
  );
  let ventIdx = 0;
  [-0.72, 0, 0.72].forEach((vz) => {
    [0.26, 0.5, 0.74, 0.98].forEach((vy) => {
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
  pcie.position.set(0.45, -0.22, 2.3);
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

  // Glossy side branding bar + illuminated GEFORCE RTX logo
  addMesh(topBar, new RoundedBoxGeometry(3.68, 0.5, 0.1, 2, 0.025), palette.matteCharcoal, [1.68, 0.12, -0.015]);
  const logoPlate = new THREE.Mesh(new THREE.PlaneGeometry(3.44, 0.44), palette.geforceGlow);
  logoPlate.rotation.y = Math.PI;
  logoPlate.position.set(1.7, 0.12, -0.072);
  topBar.add(logoPlate);
  addMesh(topBar, new THREE.BoxGeometry(3.2, 0.028, 0.03), palette.greenGlow, [1.7, -0.165, -0.06]);

  // 16-pin 12VHPWR connector with 12 power pins + 4 sense pins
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

export default createRtx4090Card;
