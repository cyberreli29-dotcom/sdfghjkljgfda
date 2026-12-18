import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_MINDMAP_ZOOM,
  MIN_MINDMAP_ZOOM,
  clampMindmapPan,
  clampMindmapZoom,
  computeFitViewport,
  computeFocusNodeTransform,
  computeInitialMindmapViewport,
  computePinchTransform,
  zoomAtFocalPoint,
} from './mindmapViewport.ts';

describe('mindmapViewport geometry helpers', () => {
  it('clamps zoom safely within min and max bounds', () => {
    assert.equal(clampMindmapZoom(0.05), MIN_MINDMAP_ZOOM);
    assert.equal(clampMindmapZoom(5), MAX_MINDMAP_ZOOM);
    assert.equal(clampMindmapZoom(Number.NaN), 1);
    assert.equal(clampMindmapZoom(1.25), 1.25);
  });

  it('keeps the focal world coordinate stationary during zoomAtFocalPoint', () => {
    const startPan = { x: 40, y: 20 };
    const startZoom = 0.8;
    const focalX = 180;
    const focalY = 220;

    const worldBeforeX = (focalX - startPan.x) / startZoom;
    const worldBeforeY = (focalY - startPan.y) / startZoom;

    const result = zoomAtFocalPoint({
      pan: startPan,
      zoom: startZoom,
      nextZoom: 1.6,
      focalX,
      focalY,
    });

    assert.equal(result.zoom, 1.6);
    const worldAfterX = (focalX - result.pan.x) / result.zoom;
    const worldAfterY = (focalY - result.pan.y) / result.zoom;

    assert.ok(Math.abs(worldAfterX - worldBeforeX) < 1);
    assert.ok(Math.abs(worldAfterY - worldBeforeY) < 1);
  });

  it('computes simultaneous pinch-zoom and two-finger pan accurately', () => {
    const res = computePinchTransform({
      startDist: 100,
      currentDist: 200,
      startZoom: 0.7,
      startPan: { x: 20, y: 30 },
      startMidX: 195,
      startMidY: 250,
      currentMidX: 215,
      currentMidY: 270,
    });

    assert.equal(res.zoom, 1.4);
    const startWorldX = (195 - 20) / 0.7;
    const startWorldY = (250 - 30) / 0.7;
    const expectedPanX = Math.round(215 - startWorldX * 1.4);
    const expectedPanY = Math.round(270 - startWorldY * 1.4);

    assert.equal(res.pan.x, expectedPanX);
    assert.equal(res.pan.y, expectedPanY);
  });

  it('prevents panning the entire canvas completely off-screen', () => {
    const clampedFarLeft = clampMindmapPan({
      pan: { x: -5000, y: -5000 },
      zoom: 1,
      viewportWidth: 390,
      viewportHeight: 470,
      canvasWidth: 1200,
      canvasHeight: 700,
    });
    assert.ok(clampedFarLeft.x + 1200 >= 100);
    assert.ok(clampedFarLeft.y + 700 >= 80);

    const clampedFarRight = clampMindmapPan({
      pan: { x: 5000, y: 5000 },
      zoom: 1,
      viewportWidth: 390,
      viewportHeight: 470,
      canvasWidth: 1200,
      canvasHeight: 700,
    });
    assert.ok(clampedFarRight.x <= 390 - 100);
    assert.ok(clampedFarRight.y <= 470 - 80);
  });

  it('chooses readable initial zoom on mobile (<640px) vs full-fit on desktop', () => {
    const mobile = computeInitialMindmapViewport({
      viewportWidth: 390,
      viewportHeight: 470,
      canvasWidth: 1260,
      canvasHeight: 760,
      rootNode: { x: 40, y: 320, width: 220, height: 80 },
    });
    assert.ok(mobile.zoom >= 0.56, `Expected readable mobile zoom >= 0.56, got ${mobile.zoom}`);

    const desktopFit = computeFitViewport({
      viewportWidth: 1100,
      viewportHeight: 670,
      canvasWidth: 1260,
      canvasHeight: 760,
    });
    assert.ok(desktopFit.zoom >= 0.75 && desktopFit.zoom <= 0.9);
  });

  it('centers and zooms onto a selected node smoothly', () => {
    const focused = computeFocusNodeTransform({
      nodeX: 638,
      nodeY: 420,
      nodeWidth: 228,
      nodeHeight: 54,
      viewportWidth: 390,
      viewportHeight: 470,
      canvasWidth: 1260,
      canvasHeight: 760,
      currentZoom: 0.56,
    });
    assert.ok(focused.zoom >= 0.9);
    const screenCenterX = (638 + 114) * focused.zoom + focused.pan.x;
    const screenCenterY = (420 + 27) * focused.zoom + focused.pan.y;
    assert.ok(screenCenterX > 80 && screenCenterX < 310);
    assert.ok(screenCenterY > 120 && screenCenterY < 350);
  });
});
