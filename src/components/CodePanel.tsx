import { useGameStore } from '../game/useGameStore';
import { COLORS } from '../game/constants';

function renderChar(char: string, index: number, progressIndex: number, tick: number) {
  const isCollected = index < progressIndex;
  const isCurrent = index === progressIndex;
  const pulse = isCurrent ? 0.65 + 0.35 * Math.sin(tick * 0.35) : 1;

  let display = char;
  if (char === ' ') display = '\u00A0';
  if (char === '\n') display = '↵\n';

  const style: React.CSSProperties = {
    color: isCollected ? COLORS.collected : isCurrent ? COLORS.currentChar : COLORS.defaultCode,
    fontWeight: isCollected || isCurrent ? 700 : 400,
    textShadow: isCurrent ? `0 0 ${8 * pulse}px ${COLORS.targetGlow}` : undefined,
    opacity: isCollected ? 1 : isCurrent ? pulse : 0.85,
    whiteSpace: 'pre-wrap',
  };

  return (
    <span key={index} style={style}>
      {display}
    </span>
  );
}

export function CodePanel() {
  const code = useGameStore((s) => s.code);
  const progressIndex = useGameStore((s) => s.progressIndex);
  const tick = useGameStore((s) => s.tick);
  const level = useGameStore((s) => s.level);

  return (
    <aside className="code-panel">
      <div className="code-panel__header">
        <span className="code-panel__label">PYTHON SNAKE</span>
        <span className="code-panel__level">LVL {level}</span>
      </div>
      <p className="code-panel__hint">
        Zbieraj znaki w kolejności. Następny znak pulsuje na planszy i w kodzie.
      </p>
      <pre className="code-panel__code" aria-label="Aktualny fragment kodu Python">
        {code.split('').map((char, index) => renderChar(char, index, progressIndex, tick))}
      </pre>
      <div className="code-panel__legend">
        <span style={{ color: COLORS.collected }}>■ zebrane</span>
        <span style={{ color: COLORS.currentChar }}>■ następny</span>
        <span style={{ color: COLORS.defaultCode }}>■ pozostałe</span>
      </div>
    </aside>
  );
}
