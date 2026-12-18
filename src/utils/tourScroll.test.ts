import test from 'node:test';
import assert from 'node:assert/strict';
import { computeTourScrollTargetY } from './tourScroll';

test('scrolls back to top when returning to welcome step or sticky header target from scrolled view', () => {
  const welcomeRes = computeTourScrollTargetY({
    hasTarget: false,
    targetTop: 0,
    targetHeight: 0,
    scrollY: 480,
    viewportHeight: 900,
    viewportWidth: 1440,
  });
  assert.equal(welcomeRes.shouldScroll, true);
  assert.equal(welcomeRes.targetScrollY, 0);

  const headerRes = computeTourScrollTargetY({
    hasTarget: true,
    targetTop: 12,
    targetHeight: 36,
    scrollY: 540,
    viewportHeight: 900,
    viewportWidth: 1440,
    prefer: 'bottom',
    isInHeader: true,
  });
  assert.equal(headerRes.shouldScroll, true);
  assert.equal(headerRes.targetScrollY, 0);
});

test('does not scroll unnecessarily when header/welcome step is already near top', () => {
  const res = computeTourScrollTargetY({
    hasTarget: true,
    targetTop: 12,
    targetHeight: 36,
    scrollY: 0,
    viewportHeight: 900,
    viewportWidth: 1440,
    isInHeader: true,
  });
  assert.equal(res.shouldScroll, false);
  assert.equal(res.targetScrollY, 0);
});

test('scrolls down for #test-filters when bubble below would otherwise be clipped', () => {
  const res = computeTourScrollTargetY({
    hasTarget: true,
    targetTop: 740,
    targetHeight: 44,
    scrollY: 0,
    viewportHeight: 900,
    viewportWidth: 1440,
    prefer: 'bottom',
    docHeight: 2400,
  });
  assert.equal(res.shouldScroll, true);
  assert.ok(res.targetScrollY > 400 && res.targetScrollY < 700);
});

test('aligns tall #test-grid top comfortably for top-placed bubble on desktop and mobile', () => {
  const desktopGrid = computeTourScrollTargetY({
    hasTarget: true,
    targetTop: 260,
    targetHeight: 1100,
    scrollY: 540,
    viewportHeight: 900,
    viewportWidth: 1440,
    prefer: 'top',
    docHeight: 2400,
  });
  // absTop = 800; targetTop = 260 is already in [204, 330], no jitter needed
  assert.equal(desktopGrid.shouldScroll, false);

  const desktopGridFromTop = computeTourScrollTargetY({
    hasTarget: true,
    targetTop: 820,
    targetHeight: 1100,
    scrollY: 0,
    viewportHeight: 900,
    viewportWidth: 1440,
    prefer: 'top',
    docHeight: 2400,
  });
  assert.equal(desktopGridFromTop.shouldScroll, true);
  assert.ok(desktopGridFromTop.targetScrollY >= 560 && desktopGridFromTop.targetScrollY <= 600);

  const mobileGridFromTop = computeTourScrollTargetY({
    hasTarget: true,
    targetTop: 750,
    targetHeight: 950,
    scrollY: 0,
    viewportHeight: 844,
    viewportWidth: 390,
    prefer: 'top',
    docHeight: 2200,
  });
  assert.equal(mobileGridFromTop.shouldScroll, true);
  assert.ok(mobileGridFromTop.targetScrollY >= 500 && mobileGridFromTop.targetScrollY <= 560);
});

test('scrolls smoothly up back to nav tabs when stepping from scrolled #test-grid to #nav-chat-btn', () => {
  const res = computeTourScrollTargetY({
    hasTarget: true,
    targetTop: -470, // absTop 90 at scrollY 560
    targetHeight: 44,
    scrollY: 560,
    viewportHeight: 900,
    viewportWidth: 1440,
    prefer: 'bottom',
    docHeight: 2400,
  });
  assert.equal(res.shouldScroll, true);
  assert.equal(res.targetScrollY, 0);
});
