import { create } from 'zustand';
import { generateCode, levelBonus } from './codeGenerator';
import { SCORE_PER_CHAR } from './constants';
import { spawnLetters } from './spawnLetters';
import {
  hitsSelf,
  hitsWall,
  initialSnake,
  isOpposite,
  moveHead,
} from './snakeLogic';
import type { Direction, GameState, GridLetter } from './types';

type GameStore = GameState & {
  cols: number;
  rows: number;
  setGridSize: (cols: number, rows: number) => void;
  startGame: () => void;
  restartGame: () => void;
  setDirection: (direction: Direction) => void;
  tickGame: () => void;
  advanceLevel: () => void;
};

function createLevelState(level: number, cols: number, rows: number): Pick<GameState, 'code' | 'progressIndex' | 'snake' | 'letters' | 'direction' | 'nextDirection'> {
  const code = generateCode(level);
  const snake = initialSnake(cols, rows);
  const letters = spawnLetters(code, 0, snake, cols, rows);
  return {
    code,
    progressIndex: 0,
    snake,
    letters,
    direction: 'RIGHT',
    nextDirection: 'RIGHT',
  };
}

export const useGameStore = create<GameStore>((set, get) => ({
  status: 'idle',
  level: 1,
  score: 0,
  code: '',
  progressIndex: 0,
  snake: [],
  direction: 'RIGHT',
  nextDirection: 'RIGHT',
  letters: [],
  tick: 0,
  cols: 28,
  rows: 20,

  setGridSize: (cols, rows) => set({ cols, rows }),

  startGame: () => {
    const { cols, rows } = get();
    set({
      status: 'playing',
      level: 1,
      score: 0,
      tick: 0,
      ...createLevelState(1, cols, rows),
    });
  },

  restartGame: () => {
    get().startGame();
  },

  setDirection: (direction) => {
    const { status, direction: current } = get();
    if (status !== 'playing') return;
    if (!isOpposite(current, direction)) {
      set({ nextDirection: direction });
    }
  },

  advanceLevel: () => {
    const { level, score, cols, rows } = get();
    const nextLevel = level + 1;
    set({
      status: 'playing',
      level: nextLevel,
      score,
      tick: 0,
      ...createLevelState(nextLevel, cols, rows),
    });
  },

  tickGame: () => {
    const state = get();
    if (state.status !== 'playing') return;

    const {
      snake,
      nextDirection,
      cols,
      rows,
      letters,
      code,
      progressIndex,
      score,
      level,
    } = state;

    const direction = nextDirection;
    const head = snake[0];
    const newHead = moveHead(head, direction);

    if (hitsWall(newHead, cols, rows) || hitsSelf(newHead, snake)) {
      set({ status: 'gameover', direction, nextDirection: direction });
      return;
    }

    const eaten = letters.find(
      (letter) =>
        letter.position.x === newHead.x && letter.position.y === newHead.y,
    );

    let newSnake = [newHead, ...snake];
    let newLetters: GridLetter[] = letters;
    let newProgress = progressIndex;
    let newScore = score;

    if (eaten) {
      const expected = code[progressIndex];
      if (eaten.char !== expected) {
        set({ status: 'gameover', snake: newSnake, direction, nextDirection: direction });
        return;
      }

      newProgress = progressIndex + 1;
      newScore = score + SCORE_PER_CHAR;

      if (newProgress >= code.length) {
        set({
          status: 'levelComplete',
          snake: newSnake,
          direction,
          nextDirection: direction,
          progressIndex: newProgress,
          score: newScore + levelBonus(level),
        });
        return;
      }

      newLetters = spawnLetters(code, newProgress, newSnake, cols, rows);
    } else {
      newSnake = newSnake.slice(0, -1);
    }

    set({
      snake: newSnake,
      direction,
      nextDirection: direction,
      letters: newLetters,
      progressIndex: newProgress,
      score: newScore,
      tick: state.tick + 1,
    });
  },
}));
