export const TICK_MS = 140;
export const LEVEL_BONUS_MULTIPLIER = 50;
export const SCORE_PER_CHAR = 10;
export const META_TRIGGER_CHARS = 10;
export const GAME_CREATION_BONUS = 100;

export const COLORS = {
  bg: '#1a1a2e',
  gridLine: '#2a2a4a',
  panelBg: '#0f0f23',
  panelBorder: '#3d3d6b',
  snakeBody: '#00cc6a',
  snakeHead: '#00ff88',
  targetLetter: '#ffd700',
  targetGlow: '#ffaa00',
  distractor: ['#e94560', '#4cc9f0', '#a855f7', '#f97316'],
  collected: '#00ff88',
  currentChar: '#ffd700',
  defaultPrompt: '#8b8bb8',
  hud: '#eaeaea',
  overlay: 'rgba(0, 0, 0, 0.75)',
  gameOver: '#e94560',
  success: '#00ff88',
  aiAccent: '#a855f7',
} as const;

export const MECHANIC_LABELS: Record<string, string> = {
  classic_snake: 'Klasyczny wąż',
  falling_letters: 'Spadające litery',
  drifting_letters: 'Dryfujące litery',
  orbit_letters: 'Litery na orbicie',
  magnet_letters: 'Magnetyczne litery',
  pulse_grid: 'Pulsująca siatka',
};
