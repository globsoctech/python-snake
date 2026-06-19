import type { GridLetter, Point } from './types';

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickDistractors(code: string, progressIndex: number, count: number): string[] {
  const pool = code
    .split('')
    .map((char, index) => ({ char, index }))
    .filter(({ index }) => index !== progressIndex);

  if (pool.length === 0) {
    return Array.from({ length: count }, () => code[progressIndex]);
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
  code: string,
  progressIndex: number,
  snake: Point[],
  cols: number,
  rows: number,
): GridLetter[] {
  if (progressIndex >= code.length) return [];

  const nextChar = code[progressIndex];
  const total = randomInt(2, 5);
  const distractorCount = total - 1;
  const chars = [nextChar, ...pickDistractors(code, progressIndex, distractorCount)];

  // Shuffle so target isn't always first on screen
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = randomInt(0, i);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  const letters: GridLetter[] = [];
  chars.forEach((char, index) => {
    const position = randomEmptyCell(cols, rows, snake, letters);
    if (!position) return;
    letters.push({
      id: `${Date.now()}-${index}-${Math.random()}`,
      char,
      position,
      isTarget: char === nextChar,
    });
  });

  // Guarantee at least one target letter is visible
  if (!letters.some((letter) => letter.isTarget)) {
    const position = randomEmptyCell(cols, rows, snake, letters);
    if (position) {
      letters.push({
        id: `target-${Date.now()}`,
        char: nextChar,
        position,
        isTarget: true,
      });
    }
  }

  return letters;
}
