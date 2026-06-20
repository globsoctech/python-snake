import type { GridLetter, MechanicId, Point } from './types';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function isOccupied(
  position: Point,
  snake: Point[],
  letters: GridLetter[],
  ignoreId?: string,
): boolean {
  if (snake.some((segment) => segment.x === position.x && segment.y === position.y)) {
    return true;
  }
  return letters.some(
    (letter) =>
      letter.id !== ignoreId &&
      letter.position.x === position.x &&
      letter.position.y === position.y,
  );
}

function moveLetterIfFree(
  letter: GridLetter,
  next: Point,
  snake: Point[],
  letters: GridLetter[],
  cols: number,
  rows: number,
): GridLetter {
  if (next.x < 0 || next.y < 0 || next.x >= cols || next.y >= rows) {
    return letter;
  }
  if (isOccupied(next, snake, letters, letter.id)) {
    return letter;
  }
  return { ...letter, position: next };
}

export function initLetterMechanic(letter: GridLetter, mechanic: MechanicId): GridLetter {
  if (mechanic === 'drifting_letters') {
    const dirs = [
      { x: 1, y: 0 },
      { x: -1, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: -1 },
    ];
    const velocity = dirs[Math.floor(Math.random() * dirs.length)];
    return { ...letter, velocity };
  }
  if (mechanic === 'orbit_letters') {
    return { ...letter, orbitAngle: Math.random() * Math.PI * 2 };
  }
  return letter;
}

export function applyMechanicToLetters(
  letters: GridLetter[],
  mechanic: MechanicId,
  snake: Point[],
  cols: number,
  rows: number,
  tick: number,
): GridLetter[] {
  const head = snake[0];

  switch (mechanic) {
    case 'classic_snake':
      return letters;

    case 'falling_letters':
      return letters.map((letter) => {
        const below = { x: letter.position.x, y: letter.position.y + 1 };
        if (below.y >= rows) {
          return {
            ...letter,
            position: {
              x: Math.floor(Math.random() * cols),
              y: 0,
            },
          };
        }
        return moveLetterIfFree(letter, below, snake, letters, cols, rows);
      });

    case 'drifting_letters':
      if (tick % 2 !== 0) return letters;
      return letters.map((letter) => {
        const velocity = letter.velocity ?? { x: 1, y: 0 };
        let next = {
          x: letter.position.x + velocity.x,
          y: letter.position.y + velocity.y,
        };
        let newVelocity = velocity;

        if (next.x < 0 || next.x >= cols) {
          newVelocity = { x: -velocity.x, y: velocity.y };
          next = { x: letter.position.x + newVelocity.x, y: letter.position.y + newVelocity.y };
        }
        if (next.y < 0 || next.y >= rows) {
          newVelocity = { x: newVelocity.x, y: -newVelocity.y };
          next = { x: letter.position.x + newVelocity.x, y: letter.position.y + newVelocity.y };
        }

        const moved = moveLetterIfFree(letter, next, snake, letters, cols, rows);
        return { ...moved, velocity: newVelocity };
      });

    case 'orbit_letters': {
      const center = { x: cols / 2, y: rows / 2 };
      const radius = Math.min(cols, rows) / 3;
      return letters.map((letter, index) => {
        const angle = (letter.orbitAngle ?? 0) + 0.08;
        const offset = index * 0.9;
        const next = {
          x: clamp(Math.round(center.x + Math.cos(angle + offset) * radius), 0, cols - 1),
          y: clamp(Math.round(center.y + Math.sin(angle + offset) * radius), 0, rows - 1),
        };
        const moved = moveLetterIfFree(letter, next, snake, letters, cols, rows);
        return { ...moved, orbitAngle: angle };
      });
    }

    case 'magnet_letters':
      if (!head) return letters;
      return letters.map((letter) => {
        const dx = Math.sign(head.x - letter.position.x);
        const dy = Math.sign(head.y - letter.position.y);
        if (dx === 0 && dy === 0) return letter;
        const next = {
          x: letter.position.x + (Math.abs(head.x - letter.position.x) >= Math.abs(head.y - letter.position.y) ? dx : 0),
          y: letter.position.y + (Math.abs(head.y - letter.position.y) > Math.abs(head.x - letter.position.x) ? dy : 0),
        };
        return moveLetterIfFree(letter, next, snake, letters, cols, rows);
      });

    case 'pulse_grid':
      if (tick % 6 !== 0) return letters;
      return letters.map((letter) => {
        const next = {
          x: clamp(letter.position.x + (Math.random() > 0.5 ? 1 : -1), 0, cols - 1),
          y: clamp(letter.position.y + (Math.random() > 0.5 ? 1 : -1), 0, rows - 1),
        };
        return moveLetterIfFree(letter, next, snake, letters, cols, rows);
      });

    default:
      return letters;
  }
}

export function getMechanicTickMs(mechanic: MechanicId, baseMs: number): number {
  if (mechanic === 'falling_letters') return Math.max(110, baseMs - 20);
  if (mechanic === 'magnet_letters') return Math.max(120, baseMs - 10);
  return baseMs;
}
