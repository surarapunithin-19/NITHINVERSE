import type { FloatingCalloutAnchor, UniverseMode } from '../types/universe';

export const PARTICLE_COUNT = 14000;
export const PHONE_PARTICLE_COUNT = 35000; // Exact 2.5x denser particle cloud on phones
export const NEURAL_EDGE_COUNT = 640;

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministic coprime stratification (gcd(37, 100) === 1) so any prefix slice
 * [0..activeCount) used by adaptive FPS scaling preserves full shape anatomy
 * across all 5 universe modes.
 */
export function getStratifiedSlot(index: number): number {
  return (index * 37) % 100;
}

export interface ModeShapeData {
  positions: Float32Array;
  intensity: Float32Array; // 0..1 brightness/core weight per particle
  edgeIndices: Uint16Array; // pairs of indices for neural lines
}

/**
 * Mode 1 — CORTEX (Reference frames 00:02, 00:07, 00:16):
 * Dense luminous 3D human brain with crisp longitudinal fissure, rich gyri ridges
 * & dark sulci valleys, lateral Sylvian crease, finely striated cerebellum, and
 * glowing descending brainstem.
 */
function generateCortexBrain(
  count: number,
  rand: () => number,
): { positions: Float32Array; intensity: Float32Array } {
  const positions = new Float32Array(count * 3);
  const intensity = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const slot = getStratifiedSlot(i);
    let x = 0;
    let y = 0;
    let z = 0;
    let bright = 0.65;

    if (slot < 76) {
      const hemi = i % 2 === 0 ? 1 : -1;
      const u = rand() * Math.PI * 2;
      const v = Math.acos(2 * rand() - 1);

      const isInnerGlow = rand() < 0.14;
      const rShell = isInnerGlow ? 0.3 + rand() * 0.55 : 0.94 + Math.pow(rand(), 0.55) * 0.07;

      const sx = Math.sin(v) * Math.cos(u);
      const sy = Math.cos(v);
      const szHemi = Math.abs(Math.sin(v) * Math.sin(u));

      x = sx * 2.58;
      y = sy * 1.78 + 0.4;

      if (y < 0.08) {
        y *= 0.5;
      }
      if (x > -0.48 && x < 1.02 && y < 0.42 && szHemi > 0.32) {
        y -= 0.21 * szHemi;
      }
      if (x < -0.55 && y < 0.32) {
        y += 0.56 * Math.min(1, (-x - 0.55) / 1.45);
      }
      const frontalTaper = x > 0.25 ? 1.0 - 0.12 * ((x - 0.25) / 2.35) : 1.0;

      const fissureOffset = 0.15;
      z = hemi * (fissureOffset + szHemi * 1.78 * frontalTaper);

      const n1 = Math.sin(x * 4.9 + y * 3.7 + z * 2.3);
      const n2 = Math.cos(z * 6.1 - x * 3.4 + y * 2.8);
      const n3 = Math.sin(y * 7.2 + z * 4.9 - x * 2.5);
      const combined = (n1 + n2 * 0.88 + n3 * 0.72) / 2.6;
      const gyrusMask = Math.pow(Math.abs(combined), 0.58);

      const sylvianDist = Math.abs((y - 0.08) - (x + 0.2) * 0.28);
      const sylvianPinch =
        x > -0.6 && x < 1.15 && szHemi > 0.45 && sylvianDist < 0.22
          ? 0.075 * (1 - sylvianDist / 0.22)
          : 0;

      const foldScale = rShell + (isInnerGlow ? 0 : (gyrusMask - 0.38) * 0.19 - sylvianPinch);
      x *= foldScale;
      y *= foldScale;
      z = hemi * (fissureOffset + Math.max(0, Math.abs(z) - fissureOffset) * foldScale);

      bright = isInnerGlow ? 0.78 : 0.22 + Math.pow(gyrusMask, 0.72) * 0.78;
    } else if (slot < 91) {
      const hemi = i % 2 === 0 ? 1 : -1;
      const u = rand() * Math.PI * 2;
      const v = Math.acos(2 * rand() - 1);
      const r = 0.8 + rand() * 0.2;

      const lx = Math.sin(v) * Math.cos(u) * 0.9;
      const ly = Math.cos(v) * 0.68;
      const lzHemi = Math.abs(Math.sin(v) * Math.sin(u));

      const folia = Math.sin(ly * 26.0);
      const ridge = 0.5 + 0.5 * folia;
      const foliaScale = r + folia * 0.052;

      x = -1.36 + lx * foliaScale;
      y = -0.8 + ly * foliaScale;
      z = hemi * (0.065 + lzHemi * 1.14 * r);
      bright = 0.42 + Math.pow(ridge, 0.75) * 0.56;
    } else {
      const t = rand();
      const angle = rand() * Math.PI * 2;
      const ponsBulge = Math.exp(-Math.pow((t - 0.28) / 0.16, 2)) * 0.14;
      const rad = (0.31 - t * 0.14 + ponsBulge) * (0.58 + rand() * 0.42);

      x = -0.52 - t * 0.4 + ponsBulge * 0.92 + Math.cos(angle) * rad;
      y = -0.46 - t * 1.88;
      z = Math.sin(angle) * rad * 0.88;
      bright = 0.56 + (1 - t * 0.42) * 0.44;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    intensity[i] = Math.min(1, Math.max(0.18, bright));
  }

  return { positions, intensity };
}

/**
 * Mode 2 — ANDROMEDA (Reference frame 00:12):
 * Wide sweeping grand spiral galaxy viewed obliquely with an intense radiant core,
 * crisp dual primary spiral arms + trailing galactic spurs, and bright star-forming knots.
 */
function generateAndromedaGalaxy(
  count: number,
  rand: () => number,
): { positions: Float32Array; intensity: Float32Array } {
  const positions = new Float32Array(count * 3);
  const intensity = new Float32Array(count);

  const maxRadius = 5.45;
  const tiltX = 0.86;
  const tiltZ = -0.18;
  const cosX = Math.cos(tiltX);
  const sinX = Math.sin(tiltX);
  const cosZ = Math.cos(tiltZ);
  const sinZ = Math.sin(tiltZ);

  for (let i = 0; i < count; i++) {
    const slot = getStratifiedSlot(i);
    let x = 0;
    let y = 0;
    let z = 0;
    let bright = 0.65;

    if (slot < 20) {
      // Intense luminous galactic nucleus & oval bar
      const r = Math.pow(rand(), 1.95) * 1.28;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      x = r * Math.sin(phi) * Math.cos(theta) * 1.48;
      y = r * Math.cos(phi) * 0.36;
      z = r * Math.sin(phi) * Math.sin(theta) * 1.05;
      bright = 0.88 + (1 - r / 1.3) * 0.12;
    } else if (slot < 94) {
      // 2 sweeping grand spiral arms + 2 tighter secondary spurs
      const isPrimary = i % 3 !== 0;
      const armPair = i % 2;
      const baseArmAngle = isPrimary
        ? armPair * Math.PI
        : armPair * Math.PI + Math.PI * 0.52;

      const t = Math.pow(rand(), 0.72);
      const radius = 0.42 + t * maxRadius;
      const twist = Math.log(1 + radius * 1.45) * 2.55;
      const armWidth = (isPrimary ? 0.08 : 0.12) + t * (isPrimary ? 0.28 : 0.42);
      const uNoise = (rand() + rand() - 1.0) * 0.5;
      const scatter = uNoise * armWidth;
      const angle = baseArmAngle + twist + scatter;

      const clusterWave = 0.72 + 0.28 * Math.sin(radius * 4.8 + armPair * 2.1);
      const thickness = (0.18 * (1 - t * 0.8) + 0.03) * (rand() - 0.5);

      x = Math.cos(angle) * radius;
      y = thickness;
      z = Math.sin(angle) * radius;

      const spineFocus = 1.0 - Math.min(1, Math.abs(uNoise) * 1.85);
      bright = Math.max(
        0.24,
        (isPrimary ? 1.0 : 0.78) * (1 - t * 0.42) * (0.54 + 0.46 * spineFocus) * clusterWave,
      );
    } else {
      // Subtle ambient outer star halo framing the galaxy
      const r = 1.8 + rand() * 4.1;
      const theta = rand() * Math.PI * 2;
      x = Math.cos(theta) * r;
      y = (rand() - 0.5) * 0.7;
      z = Math.sin(theta) * r;
      bright = 0.24 + rand() * 0.34;
    }

    const y1 = y * cosX - z * sinX;
    const z1 = y * sinX + z * cosX;
    const x2 = x * cosZ - y1 * sinZ;
    const y2 = x * sinZ + y1 * cosZ;

    positions[i * 3] = x2;
    positions[i * 3 + 1] = y2;
    positions[i * 3 + 2] = z1;
    intensity[i] = Math.min(1, Math.max(0.18, bright));
  }

  return { positions, intensity };
}

/**
 * Mode 3 — GENOME (Reference frame 00:10):
 * Dramatic diagonal DNA double helix sweeping corner-to-corner with intense twin
 * glowing ribbons, dense base-pair ladder rungs, and subtle floating molecular sparks.
 */
function generateGenomeHelix(
  count: number,
  rand: () => number,
): { positions: Float32Array; intensity: Float32Array } {
  const positions = new Float32Array(count * 3);
  const intensity = new Float32Array(count);

  const helixLength = 8.8;
  const radius = 1.3;
  const turns = 3.15;

  const tilt = -0.76;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);

  for (let i = 0; i < count; i++) {
    const slot = getStratifiedSlot(i);
    let lx = 0;
    let ly = 0;
    let lz = 0;
    let bright = 0.7;

    if (slot < 60) {
      const strand = i % 2 === 0 ? 0 : Math.PI;
      const t = rand();
      const angle = t * Math.PI * 2 * turns + strand;
      const ribbonOffset = (rand() - 0.5) * 0.085;
      const jitterY = (rand() - 0.5) * 0.065;

      lx = (t - 0.5) * helixLength + jitterY;
      ly = Math.cos(angle) * (radius + ribbonOffset);
      lz = Math.sin(angle) * (radius + ribbonOffset);
      const endFade = Math.sin(Math.max(0.08, Math.min(0.92, t)) * Math.PI);
      bright = (0.76 + 0.24 * (1 - Math.abs(ribbonOffset) * 10)) * (0.7 + 0.3 * endFade);
    } else if (slot < 93) {
      const rungCount = 30;
      const rungIdx = i % rungCount;
      const t = (rungIdx + 0.5) / rungCount;
      const angle = t * Math.PI * 2 * turns;
      const rawU = rand() * 2 - 1;
      const u = Math.abs(rawU) > 0.76 ? Math.sign(rawU) * (0.82 + rand() * 0.16) : rawU;
      const scatter = (rand() - 0.5) * 0.032;

      lx = (t - 0.5) * helixLength + scatter;
      ly = Math.cos(angle) * radius * u + scatter;
      lz = Math.sin(angle) * radius * u + scatter;
      bright = 0.58 + 0.4 * (Math.abs(u) > 0.8 ? 1.0 : 0.78 - Math.abs(u) * 0.25);
    } else {
      const t = rand();
      const angle = t * Math.PI * 2 * turns + rand() * Math.PI * 2;
      const r = radius * (1.18 + rand() * 0.45);
      lx = (t - 0.5) * helixLength;
      ly = Math.cos(angle) * r;
      lz = Math.sin(angle) * r;
      bright = 0.28 + rand() * 0.32;
    }

    const rx = lx * cosT - ly * sinT;
    const ry = lx * sinT + ly * cosT;

    positions[i * 3] = rx;
    positions[i * 3 + 1] = ry;
    positions[i * 3 + 2] = lz;
    intensity[i] = Math.min(1, Math.max(0.2, bright));
  }

  return { positions, intensity };
}

/**
 * Mode 4 — ORACLE (Premium Celestial Astrolabe & Horizon Telemetry Sphere):
 * - Blazing inner oracle core with radiating starlight rays
 * - Inner tilted gyroscope calibration ring
 * - High-density geodesic sphere (14 lat parallels + 18 meridian arcs + equatorial band + star intersection beacons)
 * - 3 precision outer orbital rings with glowing satellite constellation clusters
 */
function generateOracleOrbital(
  count: number,
  rand: () => number,
): { positions: Float32Array; intensity: Float32Array } {
  const positions = new Float32Array(count * 3);
  const intensity = new Float32Array(count);

  const lats = 14;
  const lons = 18;
  const rayCount = 24;

  for (let i = 0; i < count; i++) {
    const slot = getStratifiedSlot(i);
    let x = 0;
    let y = 0;
    let z = 0;
    let bright = 0.75;

    if (slot < 16) {
      // Radiant inner oracle core + delicate starlight rays piercing outward
      if (i % 4 === 0) {
        const rayIdx = i % rayCount;
        const phi = Math.acos(1 - (2 * (rayIdx + 0.5)) / rayCount);
        const theta = rayIdx * 2.39996323; // Golden-angle 3D ray distribution
        const t = Math.pow(rand(), 0.75);
        const r = 0.25 + t * 1.45;
        const jitter = (rand() - 0.5) * 0.025;
        x = r * Math.sin(phi) * Math.cos(theta) + jitter;
        y = r * Math.cos(phi) + jitter;
        z = r * Math.sin(phi) * Math.sin(theta) + jitter;
        bright = 0.96 - t * 0.45;
      } else {
        const r = Math.pow(rand(), 2.1) * 0.72;
        const u = rand() * Math.PI * 2;
        const v = Math.acos(2 * rand() - 1);
        x = r * Math.sin(v) * Math.cos(u);
        y = r * Math.cos(v);
        z = r * Math.sin(v) * Math.sin(u);
        bright = 0.94 + (1 - r / 0.72) * 0.06;
      }
    } else if (slot < 28) {
      // Inner dual tilted gyroscope rings with degree tick marks
      const innerIdx = i % 2;
      const R = innerIdx === 0 ? 1.46 : 1.72;
      const isTick = rand() < 0.25;
      const theta = isTick
        ? (Math.floor(rand() * 36) / 36) * Math.PI * 2 + (rand() - 0.5) * 0.008
        : rand() * Math.PI * 2;
      const rBand = R + (isTick ? (rand() - 0.5) * 0.11 : (rand() - 0.5) * 0.025);
      const rx = Math.cos(theta) * rBand;
      const ry = (rand() - 0.5) * 0.02;
      const rz = Math.sin(theta) * rBand;

      const tiltA = innerIdx === 0 ? 0.58 : -0.68;
      const tiltB = innerIdx === 0 ? -0.35 : 0.42;
      const cosA = Math.cos(tiltA);
      const sinA = Math.sin(tiltA);
      const cosB = Math.cos(tiltB);
      const sinB = Math.sin(tiltB);
      const ty = ry * cosA - rz * sinA;
      const tz = ry * sinA + rz * cosA;
      x = rx * cosB - ty * sinB;
      y = rx * sinB + ty * cosB;
      z = tz;
      bright = isTick ? 0.96 : 0.78 + rand() * 0.18;
    } else if (slot < 74) {
      // High-definition celestial geodesic sphere + bright intersection nodes + equatorial crown
      const R = 2.48 + (rand() - 0.5) * 0.024;
      const roll = rand();
      if (roll < 0.18) {
        // Luminous lat/long intersection nodes
        const latIdx = 1 + Math.floor(rand() * (lats - 1));
        const lonIdx = Math.floor(rand() * lons);
        const phi = (latIdx / lats) * Math.PI + (rand() - 0.5) * 0.022;
        const theta = (lonIdx / lons) * Math.PI * 2 + (rand() - 0.5) * 0.022;
        x = R * Math.sin(phi) * Math.cos(theta);
        y = R * Math.cos(phi);
        z = R * Math.sin(phi) * Math.sin(theta);
        bright = 0.99;
      } else if (roll < 0.54) {
        // Crisp latitude parallel circles (emphasized equator)
        const isEquator = rand() < 0.22;
        const latIdx = isEquator ? lats / 2 : 1 + Math.floor(rand() * (lats - 1));
        const phi = (latIdx / lats) * Math.PI + (rand() - 0.5) * (isEquator ? 0.016 : 0.008);
        const theta = rand() * Math.PI * 2;
        x = R * Math.sin(phi) * Math.cos(theta);
        y = R * Math.cos(phi);
        z = R * Math.sin(phi) * Math.sin(theta);
        bright = isEquator ? 0.9 : 0.58 + rand() * 0.28;
      } else if (roll < 0.86) {
        // Crisp longitude meridian arcs
        const lonIdx = Math.floor(rand() * lons);
        const theta = (lonIdx / lons) * Math.PI * 2 + (rand() - 0.5) * 0.008;
        const phi = rand() * Math.PI;
        x = R * Math.sin(phi) * Math.cos(theta);
        y = R * Math.cos(phi);
        z = R * Math.sin(phi) * Math.sin(theta);
        bright = 0.58 + rand() * 0.28;
      } else {
        // Soft atmospheric shell mist giving the sphere 3D spherical volume
        const u = rand() * Math.PI * 2;
        const v = Math.acos(2 * rand() - 1);
        const rMist = R * (0.97 + rand() * 0.04);
        x = rMist * Math.sin(v) * Math.cos(u);
        y = rMist * Math.cos(v);
        z = rMist * Math.sin(v) * Math.sin(u);
        bright = 0.28 + rand() * 0.24;
      }
    } else {
      // Three precision outer concentric orbital rings + glowing orbiting satellite nodes
      const ringIdx = i % 3;
      const R = 2.94 + ringIdx * 0.4 + (rand() - 0.5) * 0.024;
      const isSatellite = rand() < 0.14;
      const satAngles = [0.65, 2.75, 4.85];
      const satAngle = satAngles[(ringIdx + (i % 3)) % satAngles.length];

      let rx = 0;
      let ry = 0;
      let rz = 0;

      if (isSatellite) {
        const sr = Math.pow(rand(), 1.4) * 0.12;
        const u = rand() * Math.PI * 2;
        const v = Math.acos(2 * rand() - 1);
        rx = Math.cos(satAngle) * R + sr * Math.sin(v) * Math.cos(u);
        ry = sr * Math.cos(v);
        rz = Math.sin(satAngle) * R + sr * Math.sin(v) * Math.sin(u);
        bright = 1.0;
      } else {
        const theta = rand() * Math.PI * 2;
        // Double-strand subtle thickness on outer rings
        const strandR = R + (i % 2 === 0 ? 0.02 : -0.02);
        rx = Math.cos(theta) * strandR;
        ry = (rand() - 0.5) * 0.018;
        rz = Math.sin(theta) * strandR;
        bright = 0.72 + 0.24 * (0.5 + 0.5 * Math.sin(theta * 3.0 + ringIdx));
      }

      const tiltA = ringIdx === 0 ? 0.34 : ringIdx === 1 ? -0.52 : 0.86;
      const tiltB = ringIdx === 0 ? 0.18 : ringIdx === 1 ? -0.34 : 0.44;
      const cosA = Math.cos(tiltA);
      const sinA = Math.sin(tiltA);
      const cosB = Math.cos(tiltB);
      const sinB = Math.sin(tiltB);

      const ty = ry * cosA - rz * sinA;
      const tz = ry * sinA + rz * cosA;
      x = rx * cosB - ty * sinB;
      y = rx * sinB + ty * cosB;
      z = tz;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    intensity[i] = Math.min(1, Math.max(0.22, bright));
  }

  return { positions, intensity };
}

/**
 * Mode 5 — SINGULARITY (Reference frames 00:08, 00:13):
 * Obsidian black event horizon sphere framed by blazing upper/lower gravitational
 * lensing arches and a wide, silky relativistic accretion disk stretching across space.
 */
function generateSingularityBlackHole(
  count: number,
  rand: () => number,
): { positions: Float32Array; intensity: Float32Array } {
  const positions = new Float32Array(count * 3);
  const intensity = new Float32Array(count);

  const tiltX = 0.22;
  const tiltZ = -0.07;
  const cosX = Math.cos(tiltX);
  const sinX = Math.sin(tiltX);
  const cosZ = Math.cos(tiltZ);
  const sinZ = Math.sin(tiltZ);

  for (let i = 0; i < count; i++) {
    const slot = getStratifiedSlot(i);
    let x = 0;
    let y = 0;
    let z = 0;
    let bright = 0.72;
    let applyDiskTilt = true;

    if (slot < 18) {
      // Intense inner photon ring wrapping closely around dark horizon (r = 1.24)
      const angle = rand() * Math.PI * 2;
      const r = 1.23 + Math.pow(rand(), 2.3) * 0.16;
      const vertical = (rand() - 0.5) * 0.06;
      x = Math.cos(angle) * r;
      y = vertical;
      z = Math.sin(angle) * r;
      bright = 0.96 + rand() * 0.04;
    } else if (slot < 78) {
      // Wide luminous relativistic accretion disk reaching out to radius 5.85
      const t = Math.pow(rand(), 0.78);
      const r = 1.4 + t * 4.45;
      const angle = rand() * Math.PI * 2 + r * 0.7;
      const height = (0.13 * (1 - t * 0.72) + 0.02) * (rand() - 0.5);
      const shearBand = 0.74 + 0.26 * Math.sin(r * 9.5 + angle * 2.0);
      const doppler = 0.86 + 0.14 * Math.cos(angle + 1.15);
      x = Math.cos(angle) * r;
      y = height;
      z = Math.sin(angle) * r;
      bright = Math.max(0.24, (1.0 - t * 0.62) * shearBand * doppler);
    } else {
      // Thick radiant upper/lower gravitational lensing halo bending cleanly over the sphere
      applyDiskTilt = false;
      const sign = i % 2 === 0 ? 1 : -1;
      const angle = Math.PI * (0.02 + rand() * 0.96);
      const r = 1.25 + Math.pow(rand(), 1.85) * 0.86;
      x = Math.cos(angle) * r * 1.07;
      y = sign * Math.sin(angle) * r * (sign > 0 ? 1.02 : 0.88);
      z = (rand() - 0.5) * 0.16 - Math.sin(angle) * 0.14;
      bright = 0.74 + (1 - (r - 1.25) / 0.88) * 0.26;
    }

    if (applyDiskTilt) {
      const y1 = y * cosX - z * sinX;
      const z1 = y * sinX + z * cosX;
      const x2 = x * cosZ - y1 * sinZ;
      const y2 = x * sinZ + y1 * cosZ;
      x = x2;
      y = y2;
      z = z1;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    intensity[i] = Math.min(1, Math.max(0.2, bright));
  }

  return { positions, intensity };
}

function buildNeuralEdges(
  positions: Float32Array,
  count: number,
  edgeCount: number,
  rand: () => number,
  respectHemispheres = false,
): Uint16Array {
  const safePool = Math.min(count, Math.max(250, Math.floor(count * 0.45)));
  const edges = new Uint16Array(edgeCount * 2);
  let filled = 0;
  let attempts = 0;

  while (filled < edgeCount && attempts < edgeCount * 45) {
    attempts++;
    const a = Math.floor(rand() * safePool);
    const b = Math.floor(rand() * safePool);
    if (a === b) continue;

    const za = positions[a * 3 + 2];
    const zb = positions[b * 3 + 2];
    if (respectHemispheres && za * zb <= 0) continue;

    const dx = positions[a * 3] - positions[b * 3];
    const dy = positions[a * 3 + 1] - positions[b * 3 + 1];
    const dz = za - zb;
    const distSq = dx * dx + dy * dy + dz * dz;

    if (distSq > 0.08 && distSq < 0.78) {
      edges[filled * 2] = a;
      edges[filled * 2 + 1] = b;
      filled++;
    }
  }

  return edges;
}

export function buildAllUniverseShapes(
  count: number = PARTICLE_COUNT,
  edgeCount: number = NEURAL_EDGE_COUNT,
): Record<UniverseMode, ModeShapeData> {
  const cortexData = generateCortexBrain(count, mulberry32(101));
  const andromedaData = generateAndromedaGalaxy(count, mulberry32(202));
  const genomeData = generateGenomeHelix(count, mulberry32(303));
  const oracleData = generateOracleOrbital(count, mulberry32(404));
  const singularityData = generateSingularityBlackHole(count, mulberry32(505));

  return {
    cortex: {
      ...cortexData,
      edgeIndices: buildNeuralEdges(cortexData.positions, count, edgeCount, mulberry32(601), true),
    },
    andromeda: {
      ...andromedaData,
      edgeIndices: buildNeuralEdges(andromedaData.positions, count, edgeCount, mulberry32(602)),
    },
    genome: {
      ...genomeData,
      edgeIndices: buildNeuralEdges(genomeData.positions, count, edgeCount, mulberry32(603)),
    },
    oracle: {
      ...oracleData,
      edgeIndices: buildNeuralEdges(oracleData.positions, count, edgeCount, mulberry32(604)),
    },
    singularity: {
      ...singularityData,
      edgeIndices: buildNeuralEdges(singularityData.positions, count, edgeCount, mulberry32(605)),
    },
  };
}

export function getModeCalloutAnchors(
  mode: UniverseMode,
  importedCounts: Record<string, number>,
): FloatingCalloutAnchor[] {
  const countLabel = (key: string, fallback: string) => {
    const val = importedCounts[key];
    return typeof val === 'number' && val > 0 ? `${val} imported conversations` : fallback;
  };

  switch (mode) {
    case 'cortex':
      return [
        {
          id: 'claude',
          title: 'Claude',
          subtitle: countLabel('Claude', 'AI Explored · Reasoning'),
          localPos: [-1.85, 1.55, 0.85],
          targetSection: 'about',
        },
        {
          id: 'gemini',
          title: 'Google Gemini',
          subtitle: countLabel('Google Gemini', 'AI Explored · Multimodal'),
          localPos: [1.75, 1.45, 0.9],
          targetSection: 'journey',
        },
        {
          id: 'chatgpt',
          title: 'ChatGPT',
          subtitle: countLabel('ChatGPT', 'AI Explored · Ideation'),
          localPos: [-2.1, -0.6, 1.05],
          targetSection: 'projects',
        },
        {
          id: 'codex',
          title: 'Codex',
          subtitle: countLabel('Codex', 'AI Explored · Synthesis'),
          localPos: [2.0, -0.6, -0.6],
          targetSection: 'projects',
        },
        {
          id: 'antigravity',
          title: 'Google Antigravity',
          subtitle: countLabel('Google Antigravity', 'AI Explored · Agentic'),
          localPos: [0.15, -1.75, 0.95],
          targetSection: 'achievements',
        },
      ];
    case 'andromeda':
      return [
        {
          id: 'aurix',
          title: 'AURIX MUSIC',
          subtitle: 'AI Music & Social Listening',
          localPos: [-2.65, 1.15, 1.1],
          targetSection: 'projects',
          targetProjectId: 'aurix-music',
        },
        {
          id: 'jarvis',
          title: 'J.A.R.V.I.S. vNext',
          subtitle: 'Holographic AI Assistant',
          localPos: [2.45, 1.0, -0.9],
          targetSection: 'projects',
          targetProjectId: 'jarvis-vnext',
        },
        {
          id: 'hopon',
          title: 'HOPON',
          subtitle: 'Verified Student Ride-Sharing',
          localPos: [-1.95, -1.35, -1.3],
          targetSection: 'projects',
          targetProjectId: 'hopon',
        },
        {
          id: 'agentx',
          title: 'AGENTX MAZE MASTER',
          subtitle: 'Hackathon Self-Learning Game',
          localPos: [2.7, -1.05, 1.3],
          targetSection: 'projects',
          targetProjectId: 'agentx-maze-master',
        },
      ];
    case 'genome':
      return [
        {
          id: 'tkr',
          title: 'TKR College of Engineering & Technology, Hyderabad',
          subtitle: 'B.Tech ECE · Engineering Foundation',
          localPos: [-2.25, 1.6, 0.6],
          targetSection: 'journey',
        },
        {
          id: 'stack',
          title: 'React · Three.js · Supabase',
          subtitle: 'Explored Web & 3D Stack',
          localPos: [0.95, 0.55, 1.25],
          targetSection: 'journey',
        },
        {
          id: 'hackathons',
          title: '5 Hackathon Participations',
          subtitle: 'Rapid Building & Collaboration',
          localPos: [2.25, -1.55, -0.6],
          targetSection: 'achievements',
        },
      ];
    case 'oracle':
      return [
        {
          id: 'swe',
          title: 'Strong Software Engineer',
          subtitle: 'Core Engineering Trajectory',
          localPos: [-2.4, 1.4, 0.8],
          targetSection: 'achievements',
        },
        {
          id: 'ai-products',
          title: 'Meaningful AI Products',
          subtitle: 'Solving Real-World Problems',
          localPos: [2.35, 1.2, -0.7],
          targetSection: 'achievements',
        },
        {
          id: 'internships',
          title: 'Internships & Career Growth',
          subtitle: 'Production Experience Focus',
          localPos: [0.2, -2.25, 1.2],
          targetSection: 'contact',
        },
      ];
    case 'singularity':
      return [
        {
          id: 'identity',
          title: 'Surarapu Nithin · Identity',
          subtitle: 'B.Tech ECE · Python & AI/ML Enthusiast',
          localPos: [-2.7, 1.15, 0.9],
          targetSection: 'about',
        },
        {
          id: 'creations',
          title: '8 Project Worlds',
          subtitle: 'Ideas Converted Into Prototypes',
          localPos: [2.75, 0.85, -0.8],
          targetSection: 'projects',
        },
        {
          id: 'future',
          title: 'Oracle Horizon',
          subtitle: 'Ambitious Engineering Future',
          localPos: [0.0, -2.1, 1.35],
          targetSection: 'achievements',
        },
      ];
  }
}

export interface CalloutBox {
  id: string;
  anchorX: number;
  anchorY: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ShapeExclusionZone {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

/**
 * Resolves overlaps among floating callout boxes while pushing every label box
 * cleanly outside the central 3D shape exclusion ellipse and inside viewport bounds.
 */
export function resolveCalloutOverlaps(
  boxes: CalloutBox[],
  bounds: { minX: number; maxX: number; minY: number; maxY: number },
  iterations = 10,
  exclusion?: ShapeExclusionZone,
): void {
  const clampBox = (b: CalloutBox) => {
    const hw = b.width * 0.5;
    const hh = b.height * 0.5;
    const minCenterX = bounds.minX + hw;
    const maxCenterX = Math.max(minCenterX, bounds.maxX - hw);
    const minCenterY = bounds.minY + hh;
    const maxCenterY = Math.max(minCenterY, bounds.maxY - hh);
    b.x = Math.max(minCenterX, Math.min(maxCenterX, b.x));
    b.y = Math.max(minCenterY, Math.min(maxCenterY, b.y));
  };

  const pushOutsideShape = (b: CalloutBox) => {
    if (!exclusion || exclusion.rx <= 0 || exclusion.ry <= 0) return;
    const padRx = exclusion.rx + b.width * 0.5 + 14;
    const padRy = exclusion.ry + b.height * 0.5 + 14;

    let dx = b.x - exclusion.cx;
    let dy = b.y - exclusion.cy;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) {
      dx = b.anchorX - exclusion.cx;
      dy = b.anchorY - exclusion.cy;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) {
        dx = 1;
        dy = -0.5;
      }
    }

    const nx = dx / padRx;
    const ny = dy / padRy;
    const ellipDist = Math.sqrt(nx * nx + ny * ny);
    if (ellipDist < 1.0 && ellipDist > 0.0001) {
      const scale = 1.04 / ellipDist;
      b.x = exclusion.cx + dx * scale;
      b.y = exclusion.cy + dy * scale;
    }
  };

  boxes.forEach((b) => {
    pushOutsideShape(b);
    clampBox(b);
  });

  for (let iter = 0; iter < iterations; iter++) {
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const b = boxes[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minSepX = (a.width + b.width) * 0.5 + 12;
        const minSepY = (a.height + b.height) * 0.5 + 10;

        if (Math.abs(dx) < minSepX && Math.abs(dy) < minSepY) {
          const overlapX = minSepX - Math.abs(dx);
          const overlapY = minSepY - Math.abs(dy);

          if (overlapY <= overlapX) {
            const push = overlapY * 0.55;
            const signY = dy >= 0 ? 1 : -1;
            a.y -= signY * push;
            b.y += signY * push;
          } else {
            const push = overlapX * 0.55;
            const signX = dx >= 0 ? 1 : -1;
            a.x -= signX * push;
            b.x += signX * push;
          }
          pushOutsideShape(a);
          pushOutsideShape(b);
          clampBox(a);
          clampBox(b);
        }
      }
    }
  }
}
