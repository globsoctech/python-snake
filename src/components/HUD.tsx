import { useGameStore } from '../game/useGameStore';

export function HUD() {
  const score = useGameStore((s) => s.score);
  const level = useGameStore((s) => s.level);
  const progressIndex = useGameStore((s) => s.progressIndex);
  const code = useGameStore((s) => s.code);

  const progress = code.length > 0 ? Math.round((progressIndex / code.length) * 100) : 0;

  return (
    <header className="hud">
      <div className="hud__item">
        <span className="hud__label">WYNIK</span>
        <span className="hud__value">{score}</span>
      </div>
      <div className="hud__item">
        <span className="hud__label">POZIOM</span>
        <span className="hud__value">{level}</span>
      </div>
      <div className="hud__item hud__item--wide">
        <span className="hud__label">POSTĘP</span>
        <div className="hud__bar">
          <div className="hud__bar-fill" style={{ width: `${progress}%` }} />
        </div>
        <span className="hud__value hud__value--small">
          {progressIndex}/{code.length}
        </span>
      </div>
    </header>
  );
}
