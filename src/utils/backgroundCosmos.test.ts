import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ASTEROID_BOUNDS,
  generateBackgroundAsteroids,
  sculptAsteroidVertices,
  stepBackgroundAsteroid,
} from './backgroundCosmos';

test('background asteroids spawn strictly behind foreground shapes within bounds', () => {
  const asteroids = generateBackgroundAsteroids(28);
  assert.equal(asteroids.length, 28);

  for (const rock of asteroids) {
    assert.ok(rock.x >= ASTEROID_BOUNDS.minX && rock.x <= ASTEROID_BOUNDS.maxX);
    assert.ok(rock.y >= ASTEROID_BOUNDS.minY && rock.y <= ASTEROID_BOUNDS.maxY);
    assert.ok(rock.z >= ASTEROID_BOUNDS.minZ && rock.z <= ASTEROID_BOUNDS.maxZ);
    assert.ok(rock.scale >= 0.045 && rock.scale <= 0.14);
    assert.ok(Math.hypot(rock.vx, rock.vy) > 0.2);
  }
});

test('stepBackgroundAsteroid advances position/rotation and wraps across edges, respecting reduced motion', () => {
  const [rock] = generateBackgroundAsteroids(1);
  const startX = rock.x;
  const startRx = rock.rx;

  stepBackgroundAsteroid(rock, 0.5, 0);
  assert.equal(rock.x, startX);
  assert.equal(rock.rx, startRx);

  rock.x = ASTEROID_BOUNDS.maxX - 0.05;
  rock.vx = 1.0;
  stepBackgroundAsteroid(rock, 0.2, 1.0);
  assert.equal(rock.x, ASTEROID_BOUNDS.minX);
  assert.notEqual(rock.rx, startRx);
});

test('sculptAsteroidVertices keeps finite irregular rocky offsets', () => {
  const verts = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);
  sculptAsteroidVertices(verts, 17);
  for (let i = 0; i < verts.length; i++) {
    assert.ok(Number.isFinite(verts[i]));
  }
  assert.notEqual(verts[0], 1);
});
