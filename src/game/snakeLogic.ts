import type { Direction, Point } from './types';

const OPPOSITE: Record<Direction, Direction> = {
  UP: 'DOWN',
  DOWN: 'UP',
  LEFT: 'RIGHT',
  RIGHT: 'LEFT',
};

export function isOpposite(current: Direction, next: Direction): boolean {
  return OPPOSITE[current] === next;
}

export function moveHead(head: Point, direction: Direction): Point {
  switch (direction) {
    case 'UP':
      return { x: head.x, y: head.y - 1 };
    case 'DOWN':
      return { x: head.x, y: head.y + 1 };
    case 'LEFT':
      return { x: head.x - 1, y: head.y };
    case 'RIGHT':
      return { x: head.x + 1, y: head.y };
    default:
      return head;
  }
}

export function hitsWall(point: Point, cols: number, rows: number): boolean {
  return point.x < 0 || point.y < 0 || point.x >= cols || point.y >= rows;
}

export function hitsSelf(head: Point, snake: Point[]): boolean {
  return snake.some((segment) => segment.x === head.x && segment.y === head.y);
}

export function initialSnake(cols: number, rows: number): Point[] {
  const centerX = Math.floor(cols / 2);
  const centerY = Math.floor(rows / 2);
  return [
    { x: centerX, y: centerY },
    { x: centerX - 1, y: centerY },
    { x: centerX - 2, y: centerY },
  ];
}
