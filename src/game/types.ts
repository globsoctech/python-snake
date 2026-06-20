export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type Point = { x: number; y: number };

export type GridLetter = {
  id: string;
  char: string;
  position: Point;
  isTarget: boolean;
  velocity?: Point;
  orbitAngle?: number;
};

export type MechanicId =
  | 'classic_snake'
  | 'falling_letters'
  | 'drifting_letters'
  | 'orbit_letters'
  | 'magnet_letters'
  | 'pulse_grid';

export type GamePhase = 'meta' | 'variant';

export type GeneratedGameSpec = {
  title: string;
  mechanic: MechanicId;
  prompt: string;
  rules: string;
  accentColor: string;
};

export type GameStatus =
  | 'idle'
  | 'playing'
  | 'gameover'
  | 'levelComplete'
  | 'generating';

export type GameState = {
  status: GameStatus;
  phase: GamePhase;
  level: number;
  score: number;
  gamesCreated: number;
  activePrompt: string;
  metaPrompt: string;
  progressIndex: number;
  snake: Point[];
  direction: Direction;
  nextDirection: Direction;
  letters: GridLetter[];
  tick: number;
  mechanic: MechanicId;
  currentGame: GeneratedGameSpec | null;
  generationMessage: string;
};
