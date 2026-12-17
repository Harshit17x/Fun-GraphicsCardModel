/**
 * gpuCardHelpers.js — Shared procedural texture, geometry and sub-assembly
 * helpers used by the RTX 4090 and RTX 5090 Founders Edition card builders.
 */

import * as THREE from "three";

// ---------------------------------------------------------------------------
// Procedural Hardware Texture Helpers
// ---------------------------------------------------------------------------

export function brushedMetalTexture(baseHex = "#c7bfb0", streakAlpha = 0.08, repeatX = 1, repeatY = 1) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    const shade = Math.random() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${shade},${shade},${shade},${(Math.random() * streakAlpha).toFixed(3)})`;
    ctx.fillRect(0, y, 512, 1);
  }
  // Occasional longer bright hairline catching studio light
  for (let i = 0; i < 26; i++) {
    const y = Math.random() * 512;
    const x = Math.random() * 380;
    ctx.fillStyle = `rgba(255,255,255,${(Math.random() * streakAlpha * 1.4).toFixed(3)})`;
    ctx.fillRect(x, y, 80 + Math.random() * 130, 1);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  return tex;
}

export function brushedRoughnessTexture(baseGray = 150, streakAlpha = 0.22, repeatX = 1, repeatY = 1) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = `rgb(${baseGray},${baseGray},${baseGray})`;
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    const shade = Math.random() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${shade},${shade},${shade},${(Math.random() * streakAlpha).toFixed(3)})`;
    ctx.fillRect(0, y, 512, 1);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

// ---------------------------------------------------------------------------
// Custom Extruded Geometry Helpers (Real Industrial Profiles)
// ---------------------------------------------------------------------------

export function createRoundedFrameGeometry(outerW, outerH, cornerR, borderW, depth, bevelSize = 0.04) {
  const makeRoundedRect = (w, h, r) => {
    const hw = w / 2;
    const hh = h / 2;
    const s = new THREE.Shape();
    s.moveTo(-hw + r, -hh);
    s.lineTo(hw - r, -hh);
    s.quadraticCurveTo(hw, -hh, hw, -hh + r);
    s.lineTo(hw, hh - r);
    s.quadraticCurveTo(hw, hh, hw - r, hh);
    s.lineTo(-hw + r, hh);
    s.quadraticCurveTo(-hw, hh, -hw, hh - r);
    s.lineTo(-hw, -hh + r);
    s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    return s;
  };

  const outer = makeRoundedRect(outerW, outerH, cornerR);
  const inner = makeRoundedRect(
    outerW - borderW * 2,
    outerH - borderW * 2,
    Math.max(0.08, cornerR - borderW * 0.7)
  );
  outer.holes.push(inner);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 2,
    curveSegments: 20,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -depth / 2, 0);
  return geo;
}

export function createSweptFanBladeGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0.0, 0.4);
  s.quadraticCurveTo(0.3, 0.86, 0.37, 1.57);
  s.lineTo(0.035, 1.6);
  s.quadraticCurveTo(-0.16, 1.02, -0.19, 0.44);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.042,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 1,
    curveSegments: 10,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

// ---------------------------------------------------------------------------
// Mesh & Fan Sub-Assembly Helpers
// ---------------------------------------------------------------------------

export function addMesh(parent, geometry, material, position = [0, 0, 0], rotation = [0, 0, 0]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * 120mm-class swept-blade axial fan with metallic spinner cap and optional
 * LED halo ring. Returns a group with userData { bladeGroup, isFront }.
 */
export function createAxialFan({
  parent,
  palette,
  bladeGeo,
  isFront = true,
  bladeCount = 7,
  scale = 1.0,
  capTexture = null,
  ledRingMaterial = null,
  accentRingMaterial = null,
}) {
  const fanGroup = new THREE.Group();
  parent.add(fanGroup);

  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.66 * scale, 0.055 * scale, 14, 64),
    palette.fanBlade
  );
  outerRing.rotation.x = Math.PI / 2;
  outerRing.castShadow = true;
  fanGroup.add(outerRing);

  const housingRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.75 * scale, 0.034 * scale, 10, 64),
    palette.fanHousing || palette.matteCharcoal
  );
  housingRim.rotation.x = Math.PI / 2;
  housingRim.position.y = isFront ? 0.03 : -0.03;
  fanGroup.add(housingRim);

  if (ledRingMaterial) {
    const ledRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.79 * scale, 0.028 * scale, 10, 72),
      ledRingMaterial
    );
    ledRing.rotation.x = Math.PI / 2;
    ledRing.position.y = 0.02;
    fanGroup.add(ledRing);
  }

  const bladeGroup = new THREE.Group();
  fanGroup.add(bladeGroup);

  for (let i = 0; i < bladeCount; i++) {
    const angle = (i / bladeCount) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.y = angle;
    const blade = new THREE.Mesh(bladeGeo, palette.fanBlade);
    blade.rotation.z = isFront ? 0.29 : -0.29;
    blade.position.y = -0.02;
    blade.scale.setScalar(scale);
    blade.castShadow = true;
    blade.receiveShadow = true;
    pivot.add(blade);
    bladeGroup.add(pivot);
  }

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55 * scale, 0.58 * scale, 0.22 * scale, 44),
    palette.matteCharcoal
  );
  hub.castShadow = true;
  hub.receiveShadow = true;
  fanGroup.add(hub);

  // Machined aluminum spinner bezel
  const capRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.465 * scale, 0.022 * scale, 12, 40),
    accentRingMaterial || palette.champagne
  );
  capRing.rotation.x = Math.PI / 2;
  capRing.position.y = (isFront ? 1 : -1) * 0.112 * scale;
  fanGroup.add(capRing);

  const capY = (isFront ? 1 : -1) * 0.108 * scale;
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.445 * scale, 0.445 * scale, 0.042 * scale, 44),
    palette.fanHubMetal
  );
  cap.position.y = capY;
  cap.castShadow = true;
  fanGroup.add(cap);

  if (capTexture) {
    const capFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.42 * scale, 44),
      palette.fanCap || palette.fanHubMetal
    );
    capFace.rotation.x = isFront ? -Math.PI / 2 : Math.PI / 2;
    capFace.position.y = capY + (isFront ? 1 : -1) * 0.023 * scale;
    fanGroup.add(capFace);
  }

  // Three subtle curved stator blades under the rotor for depth
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.35;
    const strut = new THREE.Mesh(
      new THREE.BoxGeometry(0.075 * scale, 0.05 * scale, 1.12 * scale),
      palette.anodizedDark
    );
    strut.position.set(Math.sin(a) * 0.86 * scale, (isFront ? -1 : 1) * 0.06 * scale, Math.cos(a) * 0.86 * scale);
    strut.rotation.y = a;
    fanGroup.add(strut);
  }

  fanGroup.userData = { bladeGroup, isFront };
  return fanGroup;
}

/**
 * Adds an InstancedMesh of small Torx-style perimeter screws.
 */
export function addScrewRing(parent, material, positions, topY = 0.13) {
  const screwGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.036, 10);
  const inst = new THREE.InstancedMesh(screwGeo, material, positions.length);
  const dummy = new THREE.Object3D();
  positions.forEach(([x, z], i) => {
    dummy.position.set(x, topY, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  });
  inst.instanceMatrix.needsUpdate = true;
  parent.add(inst);

  // Dark recessed centers read as Torx sockets
  const socketMat = new THREE.MeshBasicMaterial({ color: 0x05070a });
  const socketGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.04, 6);
  const sockets = new THREE.InstancedMesh(socketGeo, socketMat, positions.length);
  positions.forEach(([x, z], i) => {
    dummy.position.set(x, topY + 0.002, z);
    dummy.updateMatrix();
    sockets.setMatrixAt(i, dummy.matrix);
  });
  sockets.instanceMatrix.needsUpdate = true;
  parent.add(sockets);
  return inst;
}
