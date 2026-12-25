export interface AsteroidInstanceConfig {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  vrz: number;
  scale: number;
  stretchX: number;
  stretchY: number;
  stretchZ: number;
  tintHex: number;
}

export const ASTEROID_BOUNDS = {
  minX: -16.5,
  maxX: 16.5,
  minY: -10.5,
  maxY: 10.5,
  minZ: -24.0,
  maxZ: -11.5,
} as const;

const ASTEROID_PALETTE_HEX = [0x3b485e, 0x4b5c78, 0x323d52, 0x566882, 0x414f66] as const;

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates deterministic background asteroid placements strictly behind the
 * foreground 3D universe shapes (z <= -11.5), with gentle diagonal drift and tumble.
 */
export function generateBackgroundAsteroids(
  count: number,
  seed: number = 909,
): AsteroidInstanceConfig[] {
  const rand = mulberry32(seed);
  const asteroids: AsteroidInstanceConfig[] = [];

  for (let i = 0; i < count; i++) {
    let x =
      ASTEROID_BOUNDS.minX + rand() * (ASTEROID_BOUNDS.maxX - ASTEROID_BOUNDS.minX);
    let y =
      ASTEROID_BOUNDS.minY + rand() * (ASTEROID_BOUNDS.maxY - ASTEROID_BOUNDS.minY);
    // Keep initial placements outside the bright central star core for clear foreground contrast
    if (Math.hypot(x, y) < 3.4) {
      y = (y >= 0 ? 1 : -1) * (3.6 + rand() * 5.2);
    }
    const z =
      ASTEROID_BOUNDS.minZ + rand() * (ASTEROID_BOUNDS.maxZ - ASTEROID_BOUNDS.minZ);

    // Gentle drift predominantly across-screen with subtle vertical and depth motion
    const dirSign = i % 3 === 0 ? -1 : 1;
    const speed = 0.34 + rand() * 0.68;
    const angle = (rand() - 0.5) * 0.55;
    const vx = dirSign * Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed * 0.68 - 0.05;
    const vz = (rand() - 0.5) * 0.14;

    const baseScale = 0.052 + Math.pow(rand(), 1.35) * 0.072;

    asteroids.push({
      x,
      y,
      z,
      vx,
      vy,
      vz,
      rx: rand() * Math.PI * 2,
      ry: rand() * Math.PI * 2,
      rz: rand() * Math.PI * 2,
      vrx: (rand() - 0.5) * 0.85,
      vry: (rand() - 0.5) * 0.95,
      vrz: (rand() - 0.5) * 0.75,
      scale: baseScale,
      stretchX: 0.82 + rand() * 0.44,
      stretchY: 0.74 + rand() * 0.4,
      stretchZ: 0.8 + rand() * 0.42,
      tintHex: ASTEROID_PALETTE_HEX[i % ASTEROID_PALETTE_HEX.length],
    });
  }

  return asteroids;
}

/**
 * Advances one background asteroid by dt seconds (scaled by motionScale) and
 * seamlessly wraps it within deep-space background bounds.
 */
export function stepBackgroundAsteroid(
  asteroid: AsteroidInstanceConfig,
  dt: number,
  motionScale: number,
): void {
  if (motionScale <= 0 || dt <= 0) return;

  const step = dt * motionScale;
  asteroid.x += asteroid.vx * step;
  asteroid.y += asteroid.vy * step;
  asteroid.z += asteroid.vz * step;

  asteroid.rx += asteroid.vrx * step;
  asteroid.ry += asteroid.vry * step;
  asteroid.rz += asteroid.vrz * step;

  if (asteroid.x > ASTEROID_BOUNDS.maxX) asteroid.x = ASTEROID_BOUNDS.minX;
  else if (asteroid.x < ASTEROID_BOUNDS.minX) asteroid.x = ASTEROID_BOUNDS.maxX;

  if (asteroid.y > ASTEROID_BOUNDS.maxY) asteroid.y = ASTEROID_BOUNDS.minY;
  else if (asteroid.y < ASTEROID_BOUNDS.minY) asteroid.y = ASTEROID_BOUNDS.maxY;

  if (asteroid.z > ASTEROID_BOUNDS.maxZ) {
    asteroid.z = ASTEROID_BOUNDS.maxZ;
    asteroid.vz = -Math.abs(asteroid.vz);
  } else if (asteroid.z < ASTEROID_BOUNDS.minZ) {
    asteroid.z = ASTEROID_BOUNDS.minZ;
    asteroid.vz = Math.abs(asteroid.vz);
  }
}

/**
 * Applies deterministic jagged rocky displacement to a flat vertex position buffer
 * (e.g., from IcosahedronGeometry) so asteroids have crisp irregular silhouettes.
 */
export function sculptAsteroidVertices(positions: Float32Array, seed: number = 42): void {
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    const z = positions[i + 2];
    const n1 = Math.sin(x * 3.7 + y * 2.3 + seed) * Math.cos(z * 3.1 - seed * 0.5);
    const n2 = Math.cos(x * 6.1 - z * 4.4 + seed * 1.3) * 0.5;
    const factor = 1.0 + n1 * 0.22 + n2 * 0.12;
    positions[i] = x * factor;
    positions[i + 1] = y * factor;
    positions[i + 2] = z * factor;
  }
}
