import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAllUniverseShapes,
  getModeCalloutAnchors,
  getStratifiedSlot,
  PARTICLE_COUNT,
  PHONE_PARTICLE_COUNT,
  resolveCalloutOverlaps,
} from './particleShapes';

test('phone particle count is 2.5x desktop particle count', () => {
  assert.equal(PHONE_PARTICLE_COUNT, PARTICLE_COUNT * 2.5);
});

test('buildAllUniverseShapes generates finite coordinates for all 5 modes', () => {
  const count = 600;
  const shapes = buildAllUniverseShapes(count, 40);
  const modes = ['cortex', 'andromeda', 'genome', 'oracle', 'singularity'] as const;

  for (const mode of modes) {
    const data = shapes[mode];
    assert.equal(data.positions.length, count * 3);
    assert.equal(data.intensity.length, count);
    for (let i = 0; i < data.positions.length; i++) {
      assert.ok(Number.isFinite(data.positions[i]), `${mode} position[${i}] must be finite`);
    }
    for (let i = 0; i < data.intensity.length; i++) {
      assert.ok(data.intensity[i] >= 0 && data.intensity[i] <= 1.01);
    }
  }
});

test('cortex brain maintains distinct left and right hemispheres and descending stem even under reduced draw slice', () => {
  const count = 1000;
  const shapes = buildAllUniverseShapes(count, 40);
  const pos = shapes.cortex.positions;
  const reducedLimit = Math.floor(count * 0.55);

  let fissureCrossings = 0;
  let cerebellumCount = 0;
  let minY = Infinity;
  for (let i = 0; i < reducedLimit; i++) {
    const slot = getStratifiedSlot(i);
    const y = pos[i * 3 + 1];
    const z = pos[i * 3 + 2];
    if (slot < 77 && Math.abs(z) < 0.135) {
      fissureCrossings++;
    }
    if (slot >= 77 && slot < 92) {
      cerebellumCount++;
    }
    if (y < minY) minY = y;
  }

  assert.equal(fissureCrossings, 0, 'Cerebral hemispheres must preserve clear longitudinal fissure');
  assert.ok(cerebellumCount > 40, 'Stratified reduced slice must retain cerebellum structure');
  assert.ok(minY < -1.8, 'Brainstem must descend cleanly below cerebrum and cerebellum');
});

test('singularity black hole preserves dark center event horizon void', () => {
  const shapes = buildAllUniverseShapes(1000, 30);
  const pos = shapes.singularity.positions;
  let insideHorizonCount = 0;

  for (let i = 0; i < 1000; i++) {
    const x = pos[i * 3];
    const y = pos[i * 3 + 1];
    const z = pos[i * 3 + 2];
    const dist = Math.sqrt(x * x + y * y + z * z);
    if (dist < 1.1) {
      insideHorizonCount++;
    }
  }

  assert.equal(insideHorizonCount, 0, 'Event horizon core must stay clear of particles');
});

test('oracle astrolabe spans inner core, geodesic shell, and outer orbital rings', () => {
  const shapes = buildAllUniverseShapes(1000, 30);
  const pos = shapes.oracle.positions;
  let coreCount = 0;
  let shellCount = 0;
  let outerRingCount = 0;

  for (let i = 0; i < 1000; i++) {
    const x = pos[i * 3];
    const y = pos[i * 3 + 1];
    const z = pos[i * 3 + 2];
    const r = Math.hypot(x, y, z);
    if (r < 1.2) coreCount++;
    else if (r >= 2.3 && r <= 2.65) shellCount++;
    else if (r > 2.8) outerRingCount++;
  }

  assert.ok(coreCount > 80, 'Oracle must have dense radiant core');
  assert.ok(shellCount > 350, 'Oracle must have clear geodesic celestial sphere');
  assert.ok(outerRingCount > 200, 'Oracle must have crisp outer orbital rings');
});

test('getModeCalloutAnchors includes imported conversation counts when provided', () => {
  const anchors = getModeCalloutAnchors('cortex', { Claude: 42 });
  const claude = anchors.find((a) => a.id === 'claude');
  assert.ok(claude);
  assert.equal(claude.subtitle, '42 imported conversations');
});

test('resolveCalloutOverlaps keeps labels outside shape exclusion zone and non-overlapping', () => {
  const boxes = [
    { id: 'a', anchorX: 700, anchorY: 430, x: 700, y: 430, width: 150, height: 38 },
    { id: 'b', anchorX: 708, anchorY: 438, x: 708, y: 438, width: 150, height: 38 },
  ];
  const exclusion = { cx: 700, cy: 430, rx: 160, ry: 150 };
  resolveCalloutOverlaps(boxes, { minX: 280, maxX: 1400, minY: 70, maxY: 780 }, 10, exclusion);

  const dy = Math.abs(boxes[0].y - boxes[1].y);
  const dx = Math.abs(boxes[0].x - boxes[1].x);
  assert.ok(dy >= 38 || dx >= 150, 'Separated callout boxes must not overlap');

  for (const box of boxes) {
    const distFromCenter = Math.hypot(box.x - exclusion.cx, box.y - exclusion.cy);
    assert.ok(distFromCenter > 150, `Box ${box.id} must stay outside shape exclusion zone`);
  }
});
