import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeGeneralSine,
  computeGeneralSineMetrics,
  computeUnitCircleState,
  degToRad,
  formatExactRad,
  formatTrigNumber,
  radToDeg,
  solveGoniometricEquationInDomain,
} from './trigonometry';

test('degToRad, radToDeg and formatExactRad convert key textbook angles accurately', () => {
  assert.ok(Math.abs(degToRad(30) - Math.PI / 6) < 1e-10);
  assert.ok(Math.abs(degToRad(225) - (5 * Math.PI) / 4) < 1e-10);
  assert.ok(Math.abs(radToDeg((5 * Math.PI) / 3) - 300) < 1e-10);

  assert.equal(formatExactRad(30), 'π/6');
  assert.equal(formatExactRad(45), 'π/4');
  assert.equal(formatExactRad(60), 'π/3');
  assert.equal(formatExactRad(120), '2π/3');
  assert.equal(formatExactRad(225), '5π/4');
  assert.equal(formatExactRad(300), '5π/3');
  assert.equal(formatExactRad(360), '2π');
});

test('computeUnitCircleState returns exact values, quadrants, and tangent undefined at 90/270 deg', () => {
  const deg60 = computeUnitCircleState(60);
  assert.equal(deg60.quadrant, 1);
  assert.ok(Math.abs(deg60.cosValue - 0.5) < 1e-9);
  assert.ok(Math.abs(deg60.sinValue - Math.sqrt(3) / 2) < 1e-9);
  assert.ok(deg60.tanValue !== null && Math.abs(deg60.tanValue - Math.sqrt(3)) < 1e-9);

  const deg90 = computeUnitCircleState(90);
  assert.equal(deg90.cosValue, 0);
  assert.equal(deg90.sinValue, 1);
  assert.equal(deg90.tanValue, null);
  assert.ok(deg90.axisNote?.includes('Polstelle'));

  const deg225 = computeUnitCircleState(225);
  assert.equal(deg225.quadrant, 3);
  assert.ok(deg225.sinValue < 0 && deg225.cosValue < 0);
  assert.ok(deg225.tanValue !== null && Math.abs(deg225.tanValue - 1) < 1e-9);
});

test('computeGeneralSineMetrics computes High Roller Ferris wheel period and range accurately', () => {
  // Textbook 5.101: h(t) = 260 * sin((pi/900)*t - pi/2) + 290
  const metrics = computeGeneralSineMetrics(260, Math.PI / 900, -Math.PI / 2, 290);
  assert.equal(metrics.amplitude, 260);
  assert.ok(Math.abs(metrics.period - 1800) < 1e-6);
  assert.equal(metrics.minY, 30);
  assert.equal(metrics.maxY, 550);

  // At t=0: lowest point 30 ft; at t=900: highest point 550 ft; at t=600 (10 min): same height as t=1200 (20 min)
  const h0 = computeGeneralSine(0, 260, Math.PI / 900, -Math.PI / 2, 290);
  const h900 = computeGeneralSine(900, 260, Math.PI / 900, -Math.PI / 2, 290);
  const h600 = computeGeneralSine(600, 260, Math.PI / 900, -Math.PI / 2, 290);
  const h1200 = computeGeneralSine(1200, 260, Math.PI / 900, -Math.PI / 2, 290);
  assert.ok(Math.abs(h0 - 30) < 1e-6);
  assert.ok(Math.abs(h900 - 550) < 1e-6);
  assert.ok(Math.abs(h600 - h1200) < 1e-6);
});

test('solveGoniometricEquationInDomain handles 5.93, 5.95 impossible case, and tangent period', () => {
  // 5.95 a) sin(2x) = 3 -> impossible
  const impossible = solveGoniometricEquationInDomain('sin', 2, 3, 'rad');
  assert.equal(impossible.hasSolutions, false);
  assert.equal(impossible.solutionsInDomain.length, 0);

  // 5.93 a) sin(2x) = 0.3 in [0; 360°[ -> 4 solutions
  const degSol = solveGoniometricEquationInDomain('sin', 2, 0.3, 'deg');
  assert.equal(degSol.hasSolutions, true);
  assert.equal(degSol.solutionsInDomain.length, 4);
  assert.ok(Math.abs(degSol.solutionsInDomain[0] - 8.73) < 0.05);
  assert.ok(Math.abs(degSol.solutionsInDomain[1] - 81.27) < 0.05);
  assert.ok(Math.abs(degSol.solutionsInDomain[2] - 188.73) < 0.05);
  assert.ok(Math.abs(degSol.solutionsInDomain[3] - 261.27) < 0.05);

  // cos(x) = 0.5 in [0; 2π[ -> π/3 and 5π/3
  const cosSol = solveGoniometricEquationInDomain('cos', 1, 0.5, 'rad');
  assert.equal(cosSol.solutionsInDomain.length, 2);
  assert.ok(Math.abs(cosSol.solutionsInDomain[0] - Math.PI / 3) < 1e-4);
  assert.ok(Math.abs(cosSol.solutionsInDomain[1] - (5 * Math.PI) / 3) < 1e-4);

  // tan(x) = 1 in [0; 2π[ -> π/4 and 5π/4
  const tanSol = solveGoniometricEquationInDomain('tan', 1, 1, 'rad');
  assert.equal(tanSol.solutionsInDomain.length, 2);
  assert.ok(Math.abs(tanSol.solutionsInDomain[0] - Math.PI / 4) < 1e-4);
  assert.ok(Math.abs(tanSol.solutionsInDomain[1] - (5 * Math.PI) / 4) < 1e-4);

  assert.equal(formatTrigNumber(-0, 2), '0,00');
});
