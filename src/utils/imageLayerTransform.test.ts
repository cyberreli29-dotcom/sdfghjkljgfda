import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { MitschriftImageLayer } from '../types';
import {
  computeDroppedImageBox,
  findTopmostImageAtPoint,
  moveImageLayer,
  reorderImageLayer,
  resizeImageLayer,
  scaleImageLayerAroundCenter,
} from './imageLayerTransform';

const SAMPLE_IMG: MitschriftImageLayer = {
  id: 'img-1',
  x: 0.2,
  y: 0.2,
  w: 0.4,
  h: 0.3,
  dataUrl: 'data:image/jpeg;base64,abc',
};

describe('imageLayerTransform (Photo Move, 8-Handle Resize, Z-Order & Drop Placement)', () => {
  it('moves an image and clamps it strictly inside the page bounds', () => {
    const moved = moveImageLayer(SAMPLE_IMG, 0.15, -0.05);
    assert.equal(moved.x, 0.35);
    assert.equal(moved.y, 0.15);
    assert.equal(moved.w, 0.4);
    assert.equal(moved.h, 0.3);

    const clamped = moveImageLayer(SAMPLE_IMG, 0.9, 0.9);
    assert.ok(clamped.x + clamped.w <= 1.0001);
    assert.ok(clamped.y + clamped.h <= 1.0001);

    const clampedTopLeft = moveImageLayer(SAMPLE_IMG, -0.8, -0.8);
    assert.equal(clampedTopLeft.x, 0);
    assert.equal(clampedTopLeft.y, 0);
  });

  it('resizes from all corner and edge handles while enforcing minimum size and page bounds', () => {
    const resizedSE = resizeImageLayer(SAMPLE_IMG, 'se', 0.1, 0.1);
    assert.equal(resizedSE.x, 0.2);
    assert.equal(resizedSE.y, 0.2);
    assert.equal(resizedSE.w, 0.5);
    assert.equal(resizedSE.h, 0.4);

    const resizedNW = resizeImageLayer(SAMPLE_IMG, 'nw', -0.1, -0.05);
    assert.equal(resizedNW.x, 0.1);
    assert.equal(resizedNW.y, 0.15);
    assert.equal(resizedNW.w, 0.5);
    assert.equal(resizedNW.h, 0.35);

    const crushed = resizeImageLayer(SAMPLE_IMG, 'se', -0.9, -0.9, 0.08);
    assert.ok(crushed.w >= 0.08);
    assert.ok(crushed.h >= 0.08);
  });

  it('scales around center and respects min/max bounds', () => {
    const bigger = scaleImageLayerAroundCenter(SAMPLE_IMG, 1.25);
    assert.ok(bigger.w > SAMPLE_IMG.w);
    assert.ok(bigger.h > SAMPLE_IMG.h);
    const prevCx = SAMPLE_IMG.x + SAMPLE_IMG.w / 2;
    const nextCx = bigger.x + bigger.w / 2;
    assert.ok(Math.abs(prevCx - nextCx) < 0.002);

    const smaller = scaleImageLayerAroundCenter(SAMPLE_IMG, 0.1, 0.08);
    assert.ok(smaller.w >= 0.08 && smaller.h >= 0.08);
  });

  it('reorders z-order cleanly and picks topmost image under cursor', () => {
    const second: MitschriftImageLayer = { ...SAMPLE_IMG, id: 'img-2', x: 0.3, y: 0.25 };
    const list = [SAMPLE_IMG, second];

    const hit = findTopmostImageAtPoint(list, 0.4, 0.35);
    assert.equal(hit?.id, 'img-2');

    const sentBack = reorderImageLayer(list, 'img-2', 'back');
    assert.deepEqual(
      sentBack.map((i) => i.id),
      ['img-2', 'img-1']
    );

    const broughtFront = reorderImageLayer(sentBack, 'img-2', 'front');
    assert.deepEqual(
      broughtFront.map((i) => i.id),
      ['img-1', 'img-2']
    );
  });

  it('computes centered, aspect-aware drop placement boxes within [0, 1]', () => {
    const box = computeDroppedImageBox(0.95, 0.95, 16 / 9, 0, 1.414);
    assert.ok(box.x >= 0 && box.x + box.w <= 1);
    assert.ok(box.y >= 0 && box.y + box.h <= 1);
    assert.ok(box.w > box.h);
  });
});
