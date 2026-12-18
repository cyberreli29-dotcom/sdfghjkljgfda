import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  applyEraserToStrokes,
  calculatePinchZoomPercent,
  clampZoomPercent,
  classifyWorksheetPointer,
  computeCanvasBackingSize,
  computeCommittedScrollOffsets,
  computePinchTransform,
  computeStrokeWidthPx,
  doesEraserHitStroke,
  eraseStrokePartial,
  getTouchDistance,
  getTouchMidpoint,
  isBarChart2OrderCorrect,
  isWorksheetAnswerMatch,
  normalizePagePoint,
  shouldAcceptPointerStroke,
} from './worksheetEngine';
import {
  BAR_CHARTS_WORKSHEET_DATA,
  BC1_EX4_CORRECT_INDEX,
  BC2_EX4_TABLE,
  ENGLISH_BAR_CHARTS_TEST,
  WORKSHEET_PAGE_SOLUTIONS,
} from '../constants/englishBarChartsUnitData';
import type { WorksheetStroke } from '../types';

describe('worksheetEngine (Stylus, Touch & Mobile Answer Logic)', () => {
  it('enforces palm rejection only for touch when stylusOnlyMode is active', () => {
    assert.equal(shouldAcceptPointerStroke('pen', true), true);
    assert.equal(shouldAcceptPointerStroke('mouse', true), true);
    assert.equal(shouldAcceptPointerStroke('touch', true), false);
    assert.equal(shouldAcceptPointerStroke('touch', false), true);
  });

  it('classifies pen, stylus touchType, palm rejection, and finger pan reliably', () => {
    // Pen always draws unless hand tool is active
    assert.equal(
      classifyWorksheetPointer({
        pointerType: 'pen',
        stylusOnlyMode: true,
        isPenActiveOrRecent: false,
        activeTool: 'pen',
      }),
      'draw'
    );
    // Safari touchType='stylus' is treated as pen even if pointerType fallback says touch
    assert.equal(
      classifyWorksheetPointer({
        pointerType: 'touch',
        touchType: 'stylus',
        stylusOnlyMode: true,
        isPenActiveOrRecent: false,
        activeTool: 'pen',
      }),
      'draw'
    );
    // Finger pans/zooms in default Stift mode
    assert.equal(
      classifyWorksheetPointer({
        pointerType: 'touch',
        touchType: 'direct',
        stylusOnlyMode: true,
        isPenActiveOrRecent: false,
        activeTool: 'pen',
      }),
      'pan_or_zoom'
    );
    // Resting palm while stylus is active/hovering is strictly ignored (neither draws nor scrolls)
    assert.equal(
      classifyWorksheetPointer({
        pointerType: 'touch',
        touchType: 'direct',
        stylusOnlyMode: false,
        isPenActiveOrRecent: true,
        activeTool: 'pen',
      }),
      'ignore'
    );
    // Hand tool turns even pen/mouse into pan
    assert.equal(
      classifyWorksheetPointer({
        pointerType: 'pen',
        stylusOnlyMode: true,
        isPenActiveOrRecent: false,
        activeTool: 'pan',
      }),
      'pan_or_zoom'
    );
  });

  it('computes 2-finger pinch zoom, GPU transforms, and zero-jump scroll offsets', () => {
    assert.equal(clampZoomPercent(50), 100);
    assert.equal(clampZoomPercent(340), 260);
    assert.equal(getTouchDistance({ x: 0, y: 0 }, { x: 30, y: 40 }), 50);
    assert.deepEqual(getTouchMidpoint({ x: 10, y: 20 }, { x: 50, y: 80 }), { x: 30, y: 50 });
    assert.equal(calculatePinchZoomPercent(100, 150, 100), 150);
    assert.equal(calculatePinchZoomPercent(100, 300, 120), 260);
    assert.equal(calculatePinchZoomPercent(100, 40, 120), 100);

    const tf = computePinchTransform({
      startDist: 100,
      currentDist: 200,
      startZoomPercent: 100,
      committedZoomPercent: 100,
      anchorContentX: 400,
      anchorContentY: 300,
      scrollLeft0: 0,
      scrollTop0: 100,
      currentMidX: 400,
      currentMidY: 200,
    });
    assert.equal(tf.targetZoomPercent, 200);
    assert.equal(tf.relScale, 2);
    assert.equal(tf.tx, -400);
    assert.equal(tf.ty, -300);

    const committed = computeCommittedScrollOffsets({
      anchorContentX: 400,
      anchorContentY: 300,
      committedZoomPercent: 100,
      targetZoomPercent: 200,
      currentMidX: 400,
      currentMidY: 200,
    });
    assert.deepEqual(committed, { scrollLeft: 400, scrollTop: 400 });
  });

  it('caps canvas backing bitmap size to prevent memory & resize lag when zoomed', () => {
    const normal = computeCanvasBackingSize(800, 1130, 2, 1650);
    assert.equal(normal.width, 1600);
    assert.equal(normal.height, 2260);

    const zoomed = computeCanvasBackingSize(1800, 2542, 2, 1650);
    assert.equal(zoomed.width, 1650);
    assert.equal(zoomed.height, Math.round((1650 / 1800) * 2542));

    const zoomedHiDpr = computeCanvasBackingSize(1200, 1695, 2.5, 1650);
    assert.equal(zoomedHiDpr.width, 1650);
  });

  it('clamps normalized coordinates to [0..1] across zoom viewports', () => {
    const pt = normalizePagePoint(250, 400, { left: 100, top: 200, width: 300, height: 400 }, 0.8);
    assert.equal(pt.x, 0.5);
    assert.equal(pt.y, 0.5);
    assert.equal(pt.p, 0.8);

    const outOfBounds = normalizePagePoint(50, 999, { left: 100, top: 200, width: 300, height: 400 }, 0);
    assert.equal(outOfBounds.x, 0);
    assert.equal(outOfBounds.y, 1);
    assert.equal(outOfBounds.p, 0.5);
  });

  it('scales pen width smoothly by stylus pressure', () => {
    const light = computeStrokeWidthPx(0.003, 1000, 0.2, 'pen');
    const heavy = computeStrokeWidthPx(0.003, 1000, 1.0, 'pen');
    assert.ok(heavy > light);
    const marker = computeStrokeWidthPx(0.02, 1000, 0.2, 'highlighter');
    assert.equal(marker, 20);
  });

  it('detects eraser hit against normalized stroke points', () => {
    const stroke: WorksheetStroke = {
      id: 's1',
      tool: 'pen',
      color: '#0b2545',
      widthRatio: 0.003,
      points: [
        { x: 0.2, y: 0.3, p: 0.5 },
        { x: 0.25, y: 0.35, p: 0.5 },
      ],
    };
    assert.equal(doesEraserHitStroke(stroke, 0.255, 0.355), true);
    assert.equal(doesEraserHitStroke(stroke, 0.8, 0.8), false);
  });

  it('splits a long freehand stroke into two intact pieces with the spot eraser without deleting everything', () => {
    const lineStroke: WorksheetStroke = {
      id: 'long-line',
      tool: 'pen',
      color: '#0b2545',
      widthRatio: 0.003,
      points: [
        { x: 0.1, y: 0.5, p: 0.5 },
        { x: 0.9, y: 0.5, p: 0.5 },
      ],
    };
    // Erase ONLY a 0.05-radius gap right in the center (0.5, 0.5)
    const pieces = eraseStrokePartial(lineStroke, 0.5, 0.5, 0.05);
    assert.equal(pieces.length, 2);
    assert.ok(pieces[0].points[0].x <= 0.12);
    assert.ok(pieces[0].points[pieces[0].points.length - 1].x < 0.46);
    assert.ok(pieces[1].points[0].x > 0.54);
    assert.ok(pieces[1].points[pieces[1].points.length - 1].x >= 0.88);

    // Rapid interpolated drag across one stroke splits it in spot mode, or deletes whole stroke in stroke mode
    const spotRes = applyEraserToStrokes([lineStroke], { x: 0.5, y: 0.44 }, { x: 0.5, y: 0.56 }, 0.04, 'spot');
    assert.equal(spotRes.changed, true);
    assert.equal(spotRes.strokes.length, 2);

    const strokeRes = applyEraserToStrokes([lineStroke], { x: 0.5, y: 0.44 }, { x: 0.5, y: 0.56 }, 0.04, 'stroke');
    assert.equal(strokeRes.changed, true);
    assert.equal(strokeRes.strokes.length, 0);
  });

  it('validates Bar Chart 1 & 2 gap answers and sentence ordering', () => {
    assert.equal(isWorksheetAnswerMatch('  GREATER. ', ['greater']), true);
    assert.equal(isWorksheetAnswerMatch('Fourth of July', ['fourth of july']), true);
    assert.equal(isWorksheetAnswerMatch('tinier', ['greater']), false);

    assert.equal(
      isBarChart2OrderCorrect([
        'bc2-ord-1',
        'bc2-ord-2',
        'bc2-ord-3',
        'bc2-ord-4',
        'bc2-ord-5',
        'bc2-ord-6',
        'bc2-ord-7',
        'bc2-ord-8',
      ]),
      true
    );
    assert.equal(isBarChart2OrderCorrect(['bc2-ord-1', 'bc2-ord-3']), false);
  });
});

describe('English Bar Charts 1:1 Worksheet Asset Integrity', () => {
  it('registers the English worksheet with all 8 existing page images and source PDF on disk', () => {
    assert.equal(ENGLISH_BAR_CHARTS_TEST.subject, 'englisch');
    assert.equal(BAR_CHARTS_WORKSHEET_DATA.pages.length, 8);
    assert.equal(BC1_EX4_CORRECT_INDEX, 1);
    assert.equal(BC2_EX4_TABLE.length, 7);

    const pdfPath = path.resolve(
      process.cwd(),
      'public',
      BAR_CHARTS_WORKSHEET_DATA.pdfUrl.replace(/^\//, '')
    );
    assert.ok(fs.existsSync(pdfPath), `Missing source PDF on disk: ${pdfPath}`);

    BAR_CHARTS_WORKSHEET_DATA.pages.forEach((p, idx) => {
      assert.equal(p.pageNumber, idx + 1);
      assert.equal(p.printPageNumber, idx + 4);
      const pagePath = path.resolve(process.cwd(), 'public', p.imageUrl.replace(/^\//, ''));
      assert.ok(fs.existsSync(pagePath), `Missing worksheet page ${p.pageNumber} PNG: ${pagePath}`);
    });

    [3, 4, 6, 7, 8].forEach((pageNum) => {
      const sol = WORKSHEET_PAGE_SOLUTIONS[pageNum];
      assert.ok(sol, `Missing solution data for page ${pageNum}`);
      assert.ok(sol.summaryLines.length > 0);
      sol.overlays.forEach((ov) => {
        assert.ok(ov.x >= 0 && ov.x <= 1, `Invalid overlay x on page ${pageNum}`);
        assert.ok(ov.y >= 0 && ov.y <= 1, `Invalid overlay y on page ${pageNum}`);
        assert.ok(ov.text.trim().length > 0);
      });
    });
  });
});

