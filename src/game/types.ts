export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type Point = { x: number; y: number };

export type GridLetter = {
  id: string;
  char: string;
  position: Point;
  isTarget: boolean;
};

export type GameStatus = 'idle' | 'playing' | 'gameover' | 'levelComplete';

export type GameState = {
  status: GameStatus;
  level: number;
  score: number;
  code: string;
  progressIndex: number;
  snake: Point[];
  direction: Direction;
  nextDirection: Direction;
  letters: GridLetter[];
  tick: number;
};
