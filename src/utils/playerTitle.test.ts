import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { GLOW_STYLES, TITLE_PRESETS } from '../constants/subjects';
import {
  CYBER_CREATOR_GLOW_ID,
  ROYAL_RUBY_GLOW_ID,
  formatPlayerTitleDisplayText,
  isCustomCrestTitleStyle,
  isCyberCreatorTitleStyle,
  isValidGlowStyle,
  normalizeTitleGlow,
} from './playerTitle';

test('GLOW_STYLES and TITLE_PRESETS include both custom badge styles and KLASSENSPRECHER / ERSTELLER presets', () => {
  const royalStyle = GLOW_STYLES.find((g) => g.id === ROYAL_RUBY_GLOW_ID);
  assert.ok(royalStyle, 'Expected glow-royal-ruby in GLOW_STYLES');

  const cyberCreatorStyle = GLOW_STYLES.find((g) => g.id === CYBER_CREATOR_GLOW_ID);
  assert.ok(cyberCreatorStyle, 'Expected glow-cyber-creator in GLOW_STYLES');

  const royalPreset = TITLE_PRESETS.find((p) => p.text === 'KLASSENSPRECHER');
  assert.ok(royalPreset, 'Expected KLASSENSPRECHER preset in TITLE_PRESETS');
  assert.equal(royalPreset.glow, ROYAL_RUBY_GLOW_ID);

  const creatorPreset = TITLE_PRESETS.find((p) => p.text === 'ERSTELLER');
  assert.ok(creatorPreset, 'Expected ERSTELLER preset in TITLE_PRESETS');
  assert.equal(creatorPreset.glow, CYBER_CREATOR_GLOW_ID);
});

test('isValidGlowStyle and normalizeTitleGlow validate glow styles and guard empty titles', () => {
  assert.equal(isValidGlowStyle('glow-royal-ruby'), true);
  assert.equal(isValidGlowStyle('glow-cyber-creator'), true);
  assert.equal(isValidGlowStyle('glow-cyber'), true);
  assert.equal(isValidGlowStyle('glow-unknown'), false);

  assert.equal(normalizeTitleGlow('glow-royal-ruby', 'KLASSENSPRECHER'), 'glow-royal-ruby');
  assert.equal(normalizeTitleGlow('glow-cyber-creator', 'ERSTELLER'), 'glow-cyber-creator');
  assert.equal(normalizeTitleGlow('glow-royal-ruby', '   '), '');
  assert.equal(normalizeTitleGlow('invalid', 'Bio-Star'), 'glow-cyber');
  assert.equal(normalizeTitleGlow('', 'Bio-Star'), 'glow-cyber');
});

test('custom title style detectors and formatPlayerTitleDisplayText behave accurately', () => {
  assert.equal(isCustomCrestTitleStyle('glow-royal-ruby'), true);
  assert.equal(isCustomCrestTitleStyle('glow-cyber-creator'), false);
  assert.equal(isCustomCrestTitleStyle('glow-vip'), false);

  assert.equal(isCyberCreatorTitleStyle('glow-cyber-creator'), true);
  assert.equal(isCyberCreatorTitleStyle('glow-royal-ruby'), false);
  assert.equal(isCyberCreatorTitleStyle(''), false);

  assert.equal(formatPlayerTitleDisplayText('  KLASSENSPRECHER  '), 'KLASSENSPRECHER');
  assert.equal(formatPlayerTitleDisplayText('  ERSTELLER  '), 'ERSTELLER');
  assert.equal(formatPlayerTitleDisplayText('A'.repeat(45)).length, 32);
});

test('firestore.rules isValidGlow permits every glow style defined in GLOW_STYLES', () => {
  const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
  const rulesSource = fs.readFileSync(rulesPath, 'utf8');
  const match = rulesSource.match(/function\s+isValidGlow\(glow\)\s*\{[\s\S]*?return\s+glow\s+in\s+\[([^\]]+)\]/);
  assert.ok(match, 'Expected isValidGlow helper in firestore.rules');
  const allowedList = match[1];
  for (const style of GLOW_STYLES) {
    assert.ok(
      allowedList.includes(`'${style.id}'`),
      `Expected '${style.id}' to be permitted in firestore.rules isValidGlow`
    );
  }
});
