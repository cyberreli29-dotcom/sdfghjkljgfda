import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildArrowheadGeometry,
  buildCalligraphyPolygon,
  buildInkRibbonPolygon,
  buildPencilGrainDots,
  buildSmoothedPixelPath,
  smoothIncomingPoint,
  snapShapeEndPoint,
} from './inkGeometry';

describe('inkGeometry (Smooth Ink Ribbon & Shape Snapping)', () => {
  it('smooths micro-jitter cleanly without collapsing distinct points', () => {
    const prev = { x: 0.2, y: 0.2, p: 0.5 };
    const raw = { x: 0.21, y: 0.22, p: 0.7 };
    const smoothed = smoothIncomingPoint(prev, raw, 0.3);
    assert.ok(smoothed.x > prev.x && smoothed.x < raw.x);
    assert.ok(smoothed.y > prev.y && smoothed.y < raw.y);
    assert.ok(smoothed.p > prev.p && smoothed.p <= raw.p);
  });

  it('snaps line/arrow angles to 15deg with Shift and squares/circles to 1:1 ratio', () => {
    const start = { x: 0.2, y: 0.2, p: 0.5 };
    // Roughly 45deg drag on a 1:1 sheet with Shift held
    const snappedLine = snapShapeEndPoint(
      start,
      { x: 0.5, y: 0.48, p: 0.5 },
      'line',
      true,
      1.0
    );
    const dx = snappedLine.x - start.x;
    const dy = snappedLine.y - start.y;
    assert.ok(Math.abs(dx - dy) < 0.002, `Expected 45deg snap, got dx=${dx}, dy=${dy}`);

    // Square snap on 16:9 slide (aspectRatio = 1.6)
    const snappedSquare = snapShapeEndPoint(
      start,
      { x: 0.4, y: 0.5, p: 0.5 },
      'rect',
      true,
      1.6
    );
    const visualW = (snappedSquare.x - start.x) * 1.6;
    const visualH = snappedSquare.y - start.y;
    assert.ok(Math.abs(visualW - visualH) < 0.001);
  });

  it('builds smooth midpoint paths and closed finite ribbon polygons for 1, 2, and many points', () => {
    const dotPoly = buildInkRibbonPolygon([{ x: 0.5, y: 0.5, p: 0.6 }], 1000, 700, 0.0035);
    assert.ok(dotPoly.length >= 8);
    dotPoly.forEach((pt) => {
      assert.ok(Number.isFinite(pt.x) && Number.isFinite(pt.y));
    });

    const multiPts = [
      { x: 0.1, y: 0.2, p: 0.3 },
      { x: 0.2, y: 0.24, p: 0.6 },
      { x: 0.35, y: 0.3, p: 0.9 },
      { x: 0.5, y: 0.26, p: 0.4 },
    ];
    const smoothedPath = buildSmoothedPixelPath(multiPts, 1000, 700);
    assert.ok(smoothedPath.length >= multiPts.length);
    assert.equal(smoothedPath[0].x, 100);
    assert.equal(smoothedPath[smoothedPath.length - 1].x, 500);

    const ribbon = buildInkRibbonPolygon(multiPts, 1000, 700, 0.0035);
    assert.ok(ribbon.length > multiPts.length * 2);
    ribbon.forEach((pt) => {
      assert.ok(Number.isFinite(pt.x) && Number.isFinite(pt.y));
    });
  });

  it('builds crisp filled arrowhead geometry trimmed behind the tip', () => {
    const arrow = buildArrowheadGeometry(100, 100, 220, 100, 4);
    assert.ok(arrow.headPolygon);
    assert.ok(arrow.shaftEnd.x < 220);
    assert.equal(arrow.headPolygon![0].x, 220);
    assert.equal(arrow.headPolygon![0].y, 100);
  });

  it('orders start and end ribbon caps cleanly without bowtie self-intersections', () => {
    const poly = buildInkRibbonPolygon(
      [
        { x: 0.2, y: 0.5, p: 0.5 },
        { x: 0.5, y: 0.5, p: 0.5 },
      ],
      1000,
      500,
      0.01
    );
    // For a rightward stroke from x=200 to x=500, startCap is the last 5 vertices (x < 200)
    // and must proceed monotonically downward (increasing y) from rightPts[0] to leftPts[0]
    const startCap = poly.slice(-5);
    for (let i = 0; i < startCap.length; i++) {
      assert.ok(startCap[i].x < 200.01, `Expected startCap behind start x=200, got ${startCap[i].x}`);
      if (i > 0) {
        assert.ok(
          startCap[i].y > startCap[i - 1].y,
          `Expected monotonic downward startCap sweep without bowtie, got ${startCap[i - 1].y} -> ${startCap[i].y}`
        );
      }
    }
  });

  it('builds finite slanted calligraphy nib polygons and deterministic pencil grain dots', () => {
    const cal = buildCalligraphyPolygon(
      [
        { x: 0.15, y: 0.3, p: 0.5 },
        { x: 0.35, y: 0.35, p: 0.8 },
        { x: 0.55, y: 0.25, p: 0.6 },
      ],
      1000,
      700,
      0.004
    );
    assert.ok(cal.length >= 6);
    cal.forEach((pt) => {
      assert.ok(Number.isFinite(pt.x) && Number.isFinite(pt.y));
    });

    const pts = [
      { x: 0.2, y: 0.2, p: 0.5 },
      { x: 0.4, y: 0.25, p: 0.7 },
    ];
    const dotsA = buildPencilGrainDots(pts, 1000, 700, 0.0035, 'stroke-abc');
    const dotsB = buildPencilGrainDots(pts, 1000, 700, 0.0035, 'stroke-abc');
    assert.ok(dotsA.length > 0);
    assert.deepEqual(dotsA, dotsB);
    dotsA.forEach((d) => {
      assert.ok(Number.isFinite(d.x) && Number.isFinite(d.y) && d.r > 0 && d.alpha > 0 && d.alpha <= 1);
    });
  });
});

