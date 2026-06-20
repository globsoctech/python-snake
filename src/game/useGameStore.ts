import { create } from 'zustand';
import {
  GAME_CREATION_BONUS,
  LEVEL_BONUS_MULTIPLIER,
  META_TRIGGER_CHARS,
  SCORE_PER_CHAR,
} from './constants';
import { applyMechanicToLetters } from './mechanics';
import { generateMetaPrompt } from './metaPrompts';
import { spawnLetters } from './spawnLetters';
import {
  hitsSelf,
  hitsWall,
  initialSnake,
  isOpposite,
  moveHead,
} from './snakeLogic';
import { generateGameFromPrompt } from '../services/gameAi';
import type { Direction, GameState, GeneratedGameSpec, GridLetter } from './types';

type GameStore = GameState & {
  cols: number;
  rows: number;
  setGridSize: (cols: number, rows: number) => void;
  startGame: () => void;
  restartGame: () => void;
  setDirection: (direction: Direction) => void;
  tickGame: () => void;
  advanceLevel: () => void;
  generateNextGame: () => Promise<void>;
};

function levelBonus(level: number): number {
  return level * LEVEL_BONUS_MULTIPLIER;
}

function createMetaState(cols: number, rows: number): Pick<
  GameState,
  | 'phase'
  | 'metaPrompt'
  | 'activePrompt'
  | 'progressIndex'
  | 'snake'
  | 'letters'
  | 'direction'
  | 'nextDirection'
  | 'mechanic'
  | 'currentGame'
> {
  const metaPrompt = generateMetaPrompt();
  const activePrompt = metaPrompt.slice(0, META_TRIGGER_CHARS);
  const snake = initialSnake(cols, rows);
  const letters = spawnLetters(activePrompt, 0, snake, cols, rows, 'classic_snake');
  return {
    phase: 'meta',
    metaPrompt,
    activePrompt,
    progressIndex: 0,
    snake,
    letters,
    direction: 'RIGHT',
    nextDirection: 'RIGHT',
    mechanic: 'classic_snake',
    currentGame: null,
  };
}

function createVariantState(
  spec: GeneratedGameSpec,
  cols: number,
  rows: number,
  snake: GameState['snake'],
): Pick<
  GameState,
  'phase' | 'activePrompt' | 'progressIndex' | 'snake' | 'letters' | 'mechanic' | 'currentGame'
> {
  const letters = spawnLetters(spec.prompt, 0, snake, cols, rows, spec.mechanic);
  return {
    phase: 'variant',
    activePrompt: spec.prompt,
    progressIndex: 0,
    snake,
    letters,
    mechanic: spec.mechanic,
    currentGame: spec,
  };
}

export const useGameStore = create<GameStore>((set, get) => ({
  status: 'idle',
  phase: 'meta',
  level: 1,
  score: 0,
  gamesCreated: 0,
  activePrompt: '',
  metaPrompt: '',
  progressIndex: 0,
  snake: [],
  direction: 'RIGHT',
  nextDirection: 'RIGHT',
  letters: [],
  tick: 0,
  mechanic: 'classic_snake',
  currentGame: null,
  generationMessage: '',
  cols: 28,
  rows: 20,

  setGridSize: (cols, rows) => set({ cols, rows }),

  startGame: () => {
    const { cols, rows } = get();
    set({
      status: 'playing',
      level: 1,
      score: 0,
      gamesCreated: 0,
      tick: 0,
      generationMessage: '',
      ...createMetaState(cols, rows),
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

  generateNextGame: async () => {
    const state = get();
    const prefix = state.metaPrompt.slice(0, state.progressIndex);

    set({
      status: 'generating',
      generationMessage: 'AI wymyśla nową grę na podstawie zebranego promptu…',
    });

    const spec = await generateGameFromPrompt(prefix, state.metaPrompt, state.gamesCreated);

    const { cols, rows, snake, score, gamesCreated } = get();
    set({
      status: 'playing',
      score: score + GAME_CREATION_BONUS,
      gamesCreated: gamesCreated + 1,
      tick: 0,
      generationMessage: '',
      direction: 'RIGHT',
      nextDirection: 'RIGHT',
      ...createVariantState(spec, cols, rows, snake),
    });
  },

  advanceLevel: () => {
    const { level, score, cols, rows } = get();
    set({
      status: 'playing',
      level: level + 1,
      score,
      tick: 0,
      generationMessage: '',
      ...createMetaState(cols, rows),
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
      letters: currentLetters,
      activePrompt,
      progressIndex,
      score,
      level,
      phase,
      mechanic,
      tick,
    } = state;

    const lettersAfterMechanic = applyMechanicToLetters(
      currentLetters,
      mechanic,
      snake,
      cols,
      rows,
      tick,
    );

    const direction = nextDirection;
    const head = snake[0];
    const newHead = moveHead(head, direction);

    if (hitsWall(newHead, cols, rows) || hitsSelf(newHead, snake)) {
      set({ status: 'gameover', direction, nextDirection: direction });
      return;
    }

    const eaten = lettersAfterMechanic.find(
      (letter) =>
        letter.position.x === newHead.x && letter.position.y === newHead.y,
    );

    let newSnake = [newHead, ...snake];
    let newLetters: GridLetter[] = lettersAfterMechanic;
    let newProgress = progressIndex;
    let newScore = score;

    if (eaten) {
      const expected = activePrompt[progressIndex];
      if (eaten.char !== expected) {
        set({
          status: 'gameover',
          snake: newSnake,
          direction,
          nextDirection: direction,
          letters: lettersAfterMechanic,
        });
        return;
      }

      newProgress = progressIndex + 1;
      newScore = score + SCORE_PER_CHAR;

      if (phase === 'meta' && newProgress >= activePrompt.length) {
        set({
          snake: newSnake,
          direction,
          nextDirection: direction,
          letters: lettersAfterMechanic,
          progressIndex: newProgress,
          score: newScore,
          tick: tick + 1,
        });
        void get().generateNextGame();
        return;
      }

      if (newProgress >= activePrompt.length) {
        set({
          status: 'levelComplete',
          snake: newSnake,
          direction,
          nextDirection: direction,
          progressIndex: newProgress,
          score: newScore + levelBonus(level),
          letters: lettersAfterMechanic,
          tick: tick + 1,
        });
        return;
      }

      newLetters = spawnLetters(activePrompt, newProgress, newSnake, cols, rows, mechanic);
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
      tick: tick + 1,
    });
  },
}));
