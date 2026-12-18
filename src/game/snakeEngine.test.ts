import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialSnakeState,
  enqueueSnakeDirection,
  resolveSegmentPose,
  shouldOpenMouthTowardFood,
  stepSnakeTick,
} from './snakeEngine';

test('initial snake state spawns valid 3-segment snake and non-overlapping Erlenmeyer food', () => {
  const s = createInitialSnakeState({}, () => 0.25);
  assert.equal(s.alive, true);
  assert.equal(s.segments.length, 3);
  assert.equal(s.dir, 'RIGHT');
  assert.equal(s.flasksEaten, 0);
  const overlaps = s.segments.some(
    (seg) => seg.x === s.food.x && seg.y === s.food.y
  );
  assert.equal(overlaps, false);
});

test('enqueueSnakeDirection prevents 180-degree instant reversal and buffers valid double turns', () => {
  let s = createInitialSnakeState();
  // Moving RIGHT: LEFT must be rejected
  s = enqueueSnakeDirection(s, 'LEFT');
  assert.deepEqual(s.turnQueue, []);

  // Moving RIGHT: UP then LEFT forms a safe 2-step U-turn queue
  s = enqueueSnakeDirection(s, 'UP');
  s = enqueueSnakeDirection(s, 'LEFT');
  assert.deepEqual(s.turnQueue, ['UP', 'LEFT']);

  // Third buffered turn beyond queue capacity 2 is ignored
  s = enqueueSnakeDirection(s, 'DOWN');
  assert.deepEqual(s.turnQueue, ['UP', 'LEFT']);
});

test('shouldOpenMouthTowardFood opens ONLY within 1..3 grid cells straight ahead', () => {
  const head = { x: 5, y: 6 };

  // Facing RIGHT
  assert.equal(shouldOpenMouthTowardFood(head, 'RIGHT', { x: 6, y: 6 }), true); // 1 cell
  assert.equal(shouldOpenMouthTowardFood(head, 'RIGHT', { x: 7, y: 6 }), true); // 2 cells
  assert.equal(shouldOpenMouthTowardFood(head, 'RIGHT', { x: 8, y: 6 }), true); // 3 cells
  assert.equal(shouldOpenMouthTowardFood(head, 'RIGHT', { x: 9, y: 6 }), false); // 4 cells -> closed
  assert.equal(shouldOpenMouthTowardFood(head, 'RIGHT', { x: 7, y: 7 }), false); // off-axis -> closed
  assert.equal(shouldOpenMouthTowardFood(head, 'RIGHT', { x: 3, y: 6 }), false); // behind -> closed

  // Facing UP
  assert.equal(shouldOpenMouthTowardFood(head, 'UP', { x: 5, y: 3 }), true); // 3 cells above
  assert.equal(shouldOpenMouthTowardFood(head, 'UP', { x: 5, y: 2 }), false); // 4 cells above
  assert.equal(shouldOpenMouthTowardFood(head, 'UP', { x: 6, y: 5 }), false); // not straight line
});

test('eating Erlenmeyer flask grows snake by +1 and triggers quiz every 5 flasks', () => {
  let s = createInitialSnakeState({}, () => 0);
  // Place food directly 1 step ahead repeatedly to eat 5 flasks
  for (let i = 1; i <= 5; i++) {
    s = {
      ...s,
      food: { x: s.segments[0].x + 1, y: s.segments[0].y },
      dir: 'RIGHT',
      turnQueue: [],
    };
    const prevLen = s.segments.length;
    const res = stepSnakeTick(s, { quizEveryFlasks: 5 }, () => 0.5);
    s = res.state;
    assert.equal(res.ateFood, true);
    assert.equal(s.flasksEaten, i);
    assert.equal(s.segments.length, prevLen + 1);
    assert.equal(res.triggeredQuiz, i === 5);
  }
});

test('stepSnakeTick detects wall collision cleanly', () => {
  let s = createInitialSnakeState({ cols: 10, rows: 10 });
  s = {
    ...s,
    segments: [
      { x: 9, y: 5 },
      { x: 8, y: 5 },
      { x: 7, y: 5 },
    ],
    dir: 'RIGHT',
    turnQueue: [],
  };
  const res = stepSnakeTick(s);
  assert.equal(res.died, true);
  assert.equal(res.state.alive, false);
  assert.equal(res.state.deathReason, 'wall');
});

test('resolveSegmentPose returns seamless head, straight, corner, and tail rotations', () => {
  // L-shaped snake turning from DOWN (tail at 4,3 -> 4,4 -> 5,4 head facing RIGHT)
  const segments = [
    { x: 5, y: 4 }, // head facing RIGHT
    { x: 4, y: 4 }, // corner connecting RIGHT (+1,0) & UP (0,-1)
    { x: 4, y: 3 }, // tail with prev below (0,+1 -> DOWN)
  ];
  assert.deepEqual(resolveSegmentPose(segments, 0, 'RIGHT'), {
    kind: 'head',
    rotationRad: Math.PI / 2,
  });
  assert.deepEqual(resolveSegmentPose(segments, 1, 'RIGHT'), {
    kind: 'corner',
    rotationRad: -Math.PI / 2,
  });
  assert.deepEqual(resolveSegmentPose(segments, 2, 'RIGHT'), {
    kind: 'tail',
    rotationRad: Math.PI,
  });
});
