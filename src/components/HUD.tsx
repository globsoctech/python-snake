import { META_TRIGGER_CHARS } from '../game/constants';
import { useGameStore } from '../game/useGameStore';

export function HUD() {
  const score = useGameStore((s) => s.score);
  const level = useGameStore((s) => s.level);
  const progressIndex = useGameStore((s) => s.progressIndex);
  const activePrompt = useGameStore((s) => s.activePrompt);
  const phase = useGameStore((s) => s.phase);
  const currentGame = useGameStore((s) => s.currentGame);
  const gamesCreated = useGameStore((s) => s.gamesCreated);

  const progress =
    phase === 'meta'
      ? Math.round((progressIndex / META_TRIGGER_CHARS) * 100)
      : activePrompt.length > 0
        ? Math.round((progressIndex / activePrompt.length) * 100)
        : 0;
  const progressLabel =
    phase === 'meta'
      ? `${progressIndex}/${META_TRIGGER_CHARS}`
      : `${progressIndex}/${activePrompt.length}`;
  const modeLabel = phase === 'meta' ? 'PROMPT → AI' : currentGame?.title ?? 'WARIANT';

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
      <div className="hud__item">
        <span className="hud__label">TRYB</span>
        <span className="hud__value hud__value--small">{modeLabel}</span>
      </div>
      <div className="hud__item">
        <span className="hud__label">Gry AI</span>
        <span className="hud__value">{gamesCreated}</span>
      </div>
      <div className="hud__item hud__item--wide">
        <span className="hud__label">POSTĘP PROMPTU</span>
        <div className="hud__bar">
          <div className="hud__bar-fill" style={{ width: `${progress}%` }} />
        </div>
        <span className="hud__value hud__value--small">{progressLabel}</span>
      </div>
    </header>
  );
}
