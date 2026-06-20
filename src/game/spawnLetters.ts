import type { GridLetter, MechanicId, Point } from './types';
import { initLetterMechanic } from './mechanics';

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickDistractors(prompt: string, progressIndex: number, count: number): string[] {
  const pool = prompt
    .split('')
    .map((char, index) => ({ char, index }))
    .filter(({ index }) => index !== progressIndex);

  if (pool.length === 0) {
    return Array.from({ length: count }, () => prompt[progressIndex]);
  }

  const result: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const pick = pool[randomInt(0, pool.length - 1)];
    result.push(pick.char);
  }
  return result;
}

function isOccupied(position: Point, snake: Point[], letters: GridLetter[]): boolean {
  if (snake.some((segment) => segment.x === position.x && segment.y === position.y)) {
    return true;
  }
  return letters.some(
    (letter) => letter.position.x === position.x && letter.position.y === position.y,
  );
}

function randomEmptyCell(
  cols: number,
  rows: number,
  snake: Point[],
  letters: GridLetter[],
): Point | null {
  const free: Point[] = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const position = { x, y };
      if (!isOccupied(position, snake, letters)) {
        free.push(position);
      }
    }
  }
  if (free.length === 0) return null;
  return free[randomInt(0, free.length - 1)];
}

export function spawnLetters(
  prompt: string,
  progressIndex: number,
  snake: Point[],
  cols: number,
  rows: number,
  mechanic: MechanicId = 'classic_snake',
): GridLetter[] {
  if (progressIndex >= prompt.length) return [];

  const nextChar = prompt[progressIndex];
  const total = randomInt(2, 5);
  const distractorCount = total - 1;
  const chars = [nextChar, ...pickDistractors(prompt, progressIndex, distractorCount)];

  // Shuffle so target isn't always first on screen
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = randomInt(0, i);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  const letters: GridLetter[] = [];
  chars.forEach((char, index) => {
    const position = randomEmptyCell(cols, rows, snake, letters);
    if (!position) return;
    letters.push(
      initLetterMechanic(
        {
          id: `${Date.now()}-${index}-${Math.random()}`,
          char,
          position,
          isTarget: char === nextChar,
        },
        mechanic,
      ),
    );
  });

  // Guarantee at least one target letter is visible
  if (!letters.some((letter) => letter.isTarget)) {
    const position = randomEmptyCell(cols, rows, snake, letters);
    if (position) {
      letters.push(
        initLetterMechanic(
          {
            id: `target-${Date.now()}`,
            char: nextChar,
            position,
            isTarget: true,
          },
          mechanic,
        ),
      );
    }
  }

  return letters;
}
