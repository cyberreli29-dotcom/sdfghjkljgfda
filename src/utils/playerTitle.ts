import { GLOW_STYLES } from '../constants/subjects';
import type { GlowStyleId } from '../types';

export const ROYAL_RUBY_GLOW_ID: GlowStyleId = 'glow-royal-ruby';
export const CYBER_CREATOR_GLOW_ID: GlowStyleId = 'glow-cyber-creator';
export const MAX_PLAYER_TITLE_LENGTH = 32;

const VALID_GLOW_IDS = new Set<GlowStyleId>(GLOW_STYLES.map((g) => g.id));

export function isValidGlowStyle(value: unknown): value is GlowStyleId {
  return typeof value === 'string' && VALID_GLOW_IDS.has(value as GlowStyleId);
}

export function normalizeTitleGlow(
  glow: unknown,
  titleText?: string
): GlowStyleId {
  const cleanText = typeof titleText === 'string' ? titleText.trim() : '';
  if (!cleanText) return '';
  if (isValidGlowStyle(glow) && glow !== '') {
    return glow;
  }
  return 'glow-cyber';
}

export function isCustomCrestTitleStyle(glow: unknown): boolean {
  return glow === ROYAL_RUBY_GLOW_ID;
}

export function isCyberCreatorTitleStyle(glow: unknown): boolean {
  return glow === CYBER_CREATOR_GLOW_ID;
}

export function formatPlayerTitleDisplayText(text: string): string {
  return text.trim().slice(0, MAX_PLAYER_TITLE_LENGTH);
}
