import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_HARMONIC_PARAMS,
  DEFAULT_SPRING_PARAMS,
  DEFAULT_THREAD_PARAMS,
  computeDampedDisplacement,
  computeHarmonicState,
  computeSpringPendulum,
  computeThreadPendulum,
  computeWaveDisplacement,
  formatPhysicsNumber,
} from './physicsOscillation.ts';

describe('physicsOscillation engine', () => {
  it('matches exact harmonic oscillation values from learning summary defaults', () => {
    const res = computeHarmonicState(
      DEFAULT_HARMONIC_PARAMS.amplitudeCm,
      DEFAULT_HARMONIC_PARAMS.freqHz,
      DEFAULT_HARMONIC_PARAMS.timeSec
    );

    assert.equal(Number(res.periodSec.toFixed(2)), 0.5);
    assert.equal(Number(res.displacementCm.toFixed(2)), -1.43);
    assert.equal(Number(res.velocityCmPerSec.toFixed(2)), -5.82);
    assert.equal(Number(res.accelerationCmPerSec2.toFixed(2)), 225.28);
  });

  it('satisfies kinematic extremum conditions at Ruhelage and Umkehrpunkt', () => {
    // t = 0 -> Ruhelage: s = 0, v = +v_max, a = 0
    const atOrigin = computeHarmonicState(2.0, 1.0, 0);
    assert.ok(Math.abs(atOrigin.displacementCm) < 1e-10);
    assert.ok(Math.abs(atOrigin.accelerationCmPerSec2) < 1e-10);
    assert.ok(Math.abs(atOrigin.velocityCmPerSec - 2.0 * 2 * Math.PI) < 1e-9);

    // t = T/4 = 0.25 s -> Rechter Umkehrpunkt: s = +amp, v = 0, |a| maximal
    const atPeak = computeHarmonicState(2.0, 1.0, 0.25);
    assert.ok(Math.abs(atPeak.displacementCm - 2.0) < 1e-10);
    assert.ok(Math.abs(atPeak.velocityCmPerSec) < 1e-9);
    assert.ok(Math.abs(atPeak.accelerationCmPerSec2 + 2.0 * (2 * Math.PI) ** 2) < 1e-8);
  });

  it('computes exact spring pendulum period and mass/stiffness scaling', () => {
    const base = computeSpringPendulum(
      DEFAULT_SPRING_PARAMS.massKg,
      DEFAULT_SPRING_PARAMS.springConstantNPerM
    );
    assert.equal(Number(base.periodSec.toFixed(3)), 1.405);

    // Quadrupling mass doubles T
    const fourXMass = computeSpringPendulum(
      DEFAULT_SPRING_PARAMS.massKg * 4,
      DEFAULT_SPRING_PARAMS.springConstantNPerM
    );
    assert.ok(Math.abs(fourXMass.periodSec / base.periodSec - 2) < 1e-9);

    // Quadrupling D halves T
    const fourXStiff = computeSpringPendulum(
      DEFAULT_SPRING_PARAMS.massKg,
      DEFAULT_SPRING_PARAMS.springConstantNPerM * 4
    );
    assert.ok(Math.abs(fourXStiff.periodSec / base.periodSec - 0.5) < 1e-9);
  });

  it('computes exact thread pendulum period and 4x length scaling rule', () => {
    const base = computeThreadPendulum(
      DEFAULT_THREAD_PARAMS.lengthM,
      DEFAULT_THREAD_PARAMS.gravityMs2
    );
    assert.equal(Number(base.periodSec.toFixed(3)), 2.006);

    // Quadrupling length doubles T
    const fourXLength = computeThreadPendulum(
      DEFAULT_THREAD_PARAMS.lengthM * 4,
      DEFAULT_THREAD_PARAMS.gravityMs2
    );
    assert.ok(Math.abs(fourXLength.periodSec / base.periodSec - 2) < 1e-9);
  });

  it('decays damped oscillations monotonically in envelope and supports transverse wave propagation', () => {
    const peak1 = Math.abs(computeDampedDisplacement(2, 1, 0.4, 0.25));
    const peak2 = Math.abs(computeDampedDisplacement(2, 1, 0.4, 1.25));
    assert.ok(peak2 < peak1);

    const w0 = computeWaveDisplacement(20, 100, 1, 25, 0);
    const wQuarter = computeWaveDisplacement(20, 100, 1, 25, 0.25);
    assert.equal(Math.round(w0), 20);
    assert.ok(Math.abs(wQuarter) < 1e-9);
  });

  it('clamps invalid inputs safely and formats German decimal comma', () => {
    const safe = computeHarmonicState(Number.NaN, -5, Number.POSITIVE_INFINITY);
    assert.ok(Number.isFinite(safe.displacementCm));
    assert.equal(formatPhysicsNumber(-1.426, 2), '-1,43');
    assert.equal(formatPhysicsNumber(-0.0001, 2), '0,00');
  });
});
