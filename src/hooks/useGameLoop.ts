import { useEffect, useRef } from 'react';
import { TICK_MS } from '../game/constants';
import { getMechanicTickMs } from '../game/mechanics';
import { useGameStore } from '../game/useGameStore';
import type { Direction } from '../game/types';

export function useKeyboardControls() {
  const setDirection = useGameStore((s) => s.setDirection);
  const startGame = useGameStore((s) => s.startGame);
  const restartGame = useGameStore((s) => s.restartGame);
  const status = useGameStore((s) => s.status);

  useEffect(() => {
    const keyMap: Record<string, Direction> = {
      ArrowUp: 'UP',
      ArrowDown: 'DOWN',
      ArrowLeft: 'LEFT',
      ArrowRight: 'RIGHT',
      w: 'UP',
      s: 'DOWN',
      a: 'LEFT',
      d: 'RIGHT',
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === ' ' || event.key === 'Enter') {
        if (status === 'idle') startGame();
        if (status === 'gameover') restartGame();
        return;
      }

      const direction = keyMap[event.key];
      if (direction) {
        event.preventDefault();
        setDirection(direction);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setDirection, startGame, restartGame, status]);
}

export function useGameLoop() {
  const tickGame = useGameStore((s) => s.tickGame);
  const status = useGameStore((s) => s.status);
  const mechanic = useGameStore((s) => s.mechanic);
  const advanceLevel = useGameStore((s) => s.advanceLevel);
  const levelTimeout = useRef<number | null>(null);

  useEffect(() => {
    if (status !== 'playing') return undefined;
    const tickMs = getMechanicTickMs(mechanic, TICK_MS);
    const interval = window.setInterval(tickGame, tickMs);
    return () => window.clearInterval(interval);
  }, [tickGame, status, mechanic]);

  useEffect(() => {
    if (status !== 'levelComplete') return undefined;
    levelTimeout.current = window.setTimeout(() => {
      advanceLevel();
    }, 1800);
    return () => {
      if (levelTimeout.current) window.clearTimeout(levelTimeout.current);
    };
  }, [status, advanceLevel]);
}
