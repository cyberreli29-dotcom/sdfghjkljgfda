import type { TestItem } from '../types';
import { getCuratedGameQuestionCount } from './gameQuestions';

export type GameScreenState =
  | 'LOADING'
  | 'READY'
  | 'PLAYING'
  | 'DYING'
  | 'QUIZ_GATE'
  | 'GAME_OVER';

export type EnemyKind = 'bird' | 'virus' | 'flatBar' | 'gas';

export interface PlayerState {
  x: number;
  y: number;
  vy: number;
  radius: number;
  tiltRad: number;
  flapBoostTimer: number;
  invulnTimer: number;
}

export interface EnemyEntity {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  baseY: number;
  width: number;
  height: number;
  hitboxRadiusX: number;
  hitboxRadiusY: number;
  speedMultiplier: number;
  oscAmp: number;
  oscFreq: number;
  oscPhase: number;
  wingPhaseOffset: number;
  scored: boolean;
}

export interface GateEntity {
  id: number;
  x: number;
  width: number;
  triggered: boolean;
  cleared: boolean;
}

export interface WindParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface GameQuestion {
  id: string;
  unitId: string;
  unitLabel: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface DifficultyPhase {
  level: 1 | 2 | 3 | 4;
  title: string;
  subtitle: string;
  allowedEnemies: EnemyKind[];
  scrollSpeed: number;
  spawnIntervalSec: number;
}

export const GAME_ART_ASSETS = {
  playerMascot: '/assets/aistudio/kannst_du_das_ganze_bild_e2243121_2K_b7f90c95.jpg',
  birdWingsUp: '/assets/aistudio/Redesigning_character_with_beak_0c38f0f6_2K_af873bc6.jpg',
  birdWingsDown: '/assets/aistudio/User_requesting_wing_position_ch__2e1bbbfe_2K_17bc995d.jpg',
  virusCloud: '/assets/aistudio/Design_video_game_enemy_sprite_5e6fc211_2K_97573c84.jpg',
  flatMover: '/assets/aistudio/B_se_Augen_hinzuf_gen_a1b3108d_2K_c096f4ac.jpg',
  gasCreature: '/assets/aistudio/Video_game_enemy_flying_structure_eea4d8b3_2K_7594e35e.jpg',
  iconBannerWide: '/assets/aistudio/Character_game_icon_creation_req__dc146fb0_2K_74a2b4c7.jpg',
  iconSquare: '/assets/aistudio/Adjusting_image_aspect_ratio_5964dd4f_2K_d6e8242d.jpg',
  loadingLandscape: '/assets/aistudio/gleich_aber_andere_ratio_f54acb1f_2K_16211ffa.jpg',
  loadingPortrait: '/assets/aistudio/Create_game_loading_interface_c184b9b7_2K_b8b3e9d7.jpg',
} as const;

export const GAME_HIGH_SCORE_PREFIX = '3bt1_biofly_highscore_';

export type GameUnitSelection = string; // 'all' or specific test.id like 'anatomie-knochen-1'

export interface PlayableUnitOption {
  id: string;
  label: string;
  shortLabel: string;
  questionCount: number;
}

export function extractPlayableUnits(tests: TestItem[]): PlayableUnitOption[] {
  return tests
    .filter((t) => Boolean(t.unit && (t.unit.practiceTests.length > 0 || getCuratedGameQuestionCount(t.id) > 0)))
    .map((t) => {
      const unit = t.unit!;
      const curatedCount = getCuratedGameQuestionCount(t.id);
      const count =
        curatedCount > 0
          ? curatedCount
          : unit.practiceTests.reduce(
              (acc, v) => acc + v.singleChoice.length,
              0
            );
      return {
        id: t.id,
        label: t.title,
        shortLabel:
          t.id === 'anatomie-knochen-1'
            ? 'Knochen'
            : t.id === 'anatomie-bindegewebe-2'
            ? 'Bindegewebe'
            : t.id === 'anatomie-gefaesssystem-3'
            ? 'Gefäßsystem'
            : t.id === 'anatomie-herz-4'
            ? 'Herz'
            : t.id === 'physik-schwingungen-1'
            ? 'Schwingungen'
            : t.id === 'mathe-trigonometrie-1'
            ? 'Trigonometrie'
            : t.title.slice(0, 18),
        questionCount: count,
      };
    });
}
