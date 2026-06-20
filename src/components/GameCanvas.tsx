import { useEffect, useRef } from 'react';
import { COLORS } from '../game/constants';
import { useGameStore } from '../game/useGameStore';

type GameCanvasProps = {
  width: number;
  height: number;
};

export function GameCanvas({ width, height }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const snake = useGameStore((s) => s.snake);
  const letters = useGameStore((s) => s.letters);
  const tick = useGameStore((s) => s.tick);
  const cols = useGameStore((s) => s.cols);
  const rows = useGameStore((s) => s.rows);
  const phase = useGameStore((s) => s.phase);
  const currentGame = useGameStore((s) => s.currentGame);
  const status = useGameStore((s) => s.status);
  const setGridSize = useGameStore((s) => s.setGridSize);

  const accent = currentGame?.accentColor ?? COLORS.snakeHead;

  useEffect(() => {
    const nextCols = 28;
    const nextRows = 20;
    if (cols !== nextCols || rows !== nextRows) {
      setGridSize(nextCols, nextRows);
    }
  }, [cols, rows, setGridSize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellW = width / cols;
    const cellH = height / rows;
    const pulse = 0.5 + 0.5 * Math.sin(tick * 0.35);

    ctx.imageSmoothingEnabled = false;

    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, width, height);

    if (phase === 'variant' && currentGame) {
      ctx.fillStyle = `${currentGame.accentColor}22`;
      ctx.fillRect(0, 0, width, height);
    }

    if (phase === 'variant' && currentGame?.mechanic === 'orbit_letters') {
      ctx.strokeStyle = `${accent}33`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, Math.min(width, height) / 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.strokeStyle = COLORS.gridLine;
    ctx.lineWidth = 1;
    for (let x = 0; x <= cols; x += 1) {
      ctx.beginPath();
      ctx.moveTo(x * cellW, 0);
      ctx.lineTo(x * cellW, height);
      ctx.stroke();
    }
    for (let y = 0; y <= rows; y += 1) {
      ctx.beginPath();
      ctx.moveTo(0, y * cellH);
      ctx.lineTo(width, y * cellH);
      ctx.stroke();
    }

    const headColor = phase === 'variant' ? accent : COLORS.snakeHead;
    const bodyColor = phase === 'variant' ? `${accent}cc` : COLORS.snakeBody;

    snake.forEach((segment, index) => {
      const padding = 2;
      ctx.fillStyle = index === 0 ? headColor : bodyColor;
      ctx.fillRect(
        segment.x * cellW + padding,
        segment.y * cellH + padding,
        cellW - padding * 2,
        cellH - padding * 2,
      );

      if (index === 0) {
        ctx.fillStyle = '#003322';
        const eyeSize = Math.max(2, cellW * 0.12);
        ctx.fillRect(segment.x * cellW + cellW * 0.25, segment.y * cellH + cellH * 0.3, eyeSize, eyeSize);
        ctx.fillRect(segment.x * cellW + cellW * 0.6, segment.y * cellH + cellH * 0.3, eyeSize, eyeSize);
      }
    });

    letters.forEach((letter, index) => {
      const x = letter.position.x * cellW;
      const y = letter.position.y * cellH;
      const padding = 3;

      if (letter.isTarget) {
        ctx.strokeStyle = COLORS.targetGlow;
        ctx.lineWidth = 2 + pulse * 2;
        ctx.strokeRect(x + 1, y + 1, cellW - 2, cellH - 2);
        ctx.fillStyle = `rgba(255, 215, 0, ${0.15 + pulse * 0.2})`;
        ctx.fillRect(x + padding, y + padding, cellW - padding * 2, cellH - padding * 2);
      } else {
        ctx.fillStyle = COLORS.distractor[index % COLORS.distractor.length];
        ctx.fillRect(x + padding, y + padding, cellW - padding * 2, cellH - padding * 2);
      }

      ctx.fillStyle = letter.isTarget ? COLORS.targetLetter : '#ffffff';
      const fontSize = Math.floor(Math.min(cellW, cellH) * 0.55);
      ctx.font = `bold ${fontSize}px "Courier New", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const displayChar = letter.char === ' ' ? '·' : letter.char === '\n' ? '↵' : letter.char;
      ctx.fillText(displayChar, x + cellW / 2, y + cellH / 2);
    });

    if (status === 'generating') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = COLORS.aiAccent;
      ctx.font = 'bold 14px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('AI tworzy grę…', width / 2, height / 2);
    }
  }, [snake, letters, width, height, cols, rows, tick, phase, currentGame, accent, status]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{ width: '100%', height: '100%', display: 'block', imageRendering: 'pixelated' }}
    />
  );
}
