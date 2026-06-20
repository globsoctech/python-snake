import { META_TRIGGER_CHARS, COLORS, MECHANIC_LABELS } from '../game/constants';
import { useGameStore } from '../game/useGameStore';

function renderChar(
  char: string,
  index: number,
  progressIndex: number,
  tick: number,
  options: { isMeta: boolean; isCollectZone: boolean },
) {
  const { isMeta, isCollectZone } = options;
  const isCollected = isCollectZone && index < progressIndex;
  const isCurrent = isCollectZone && index === progressIndex;
  const isLastCollectible = isMeta && isCollectZone && index === META_TRIGGER_CHARS - 1;
  const pulse = isCurrent ? 0.65 + 0.35 * Math.sin(tick * 0.35) : 1;

  let display = char;
  if (char === ' ') display = '\u00A0';
  if (char === '\n') display = '↵\n';

  const style: React.CSSProperties = {
    color: !isCollectZone
      ? '#4a4a6a'
      : isCollected
        ? COLORS.collected
        : isCurrent
          ? COLORS.currentChar
          : COLORS.defaultPrompt,
    fontWeight: isCollected || isCurrent || isLastCollectible ? 700 : 400,
    textShadow: isCurrent ? `0 0 ${8 * pulse}px ${COLORS.targetGlow}` : undefined,
    opacity: !isCollectZone ? 0.45 : isCollected ? 1 : isCurrent ? pulse : 0.85,
    whiteSpace: 'pre-wrap',
    background: isLastCollectible ? 'rgba(168, 85, 247, 0.25)' : undefined,
    borderBottom: isLastCollectible ? '2px dashed #a855f7' : undefined,
  };

  return (
    <span
      key={index}
      style={style}
      title={
        isLastCollectible
          ? '10. litera — po niej AI tworzy grę'
          : !isCollectZone
            ? 'Reszta promptu — tylko podgląd'
            : undefined
      }
    >
      {display}
    </span>
  );
}

export function PromptPanel() {
  const activePrompt = useGameStore((s) => s.activePrompt);
  const metaPrompt = useGameStore((s) => s.metaPrompt);
  const progressIndex = useGameStore((s) => s.progressIndex);
  const tick = useGameStore((s) => s.tick);
  const level = useGameStore((s) => s.level);
  const phase = useGameStore((s) => s.phase);
  const currentGame = useGameStore((s) => s.currentGame);
  const gamesCreated = useGameStore((s) => s.gamesCreated);
  const status = useGameStore((s) => s.status);

  const isMeta = phase === 'meta';
  const panelTitle = isMeta ? 'PIERWSZE 10 LITER PROMPTU' : currentGame?.title ?? 'PROMPT GRY';
  const accent = currentGame?.accentColor ?? COLORS.aiAccent;

  return (
    <aside className="prompt-panel" style={{ borderColor: isMeta ? COLORS.panelBorder : accent }}>
      <div className="prompt-panel__header">
        <span className="prompt-panel__label" style={{ color: isMeta ? COLORS.aiAccent : accent }}>
          {panelTitle}
        </span>
        <span className="prompt-panel__level">LVL {level}</span>
      </div>

      {isMeta ? (
        <p className="prompt-panel__hint">
          Zbieraj tylko <strong>pierwsze {META_TRIGGER_CHARS} liter</strong> promptu — znak po znaku.
          Reszta tekstu to podgląd kontekstu dla AI. Po 10. literze AI tworzy nową grę.
        </p>
      ) : (
        <p className="prompt-panel__hint" style={{ color: accent }}>
          Zbieraj litery z promptu tej gry — ta sama zasada, inna mechanika na planszy.
          <br />
          {currentGame?.rules}
          <br />
          <span className="prompt-panel__mechanic">
            Mechanika: {MECHANIC_LABELS[currentGame?.mechanic ?? ''] ?? currentGame?.mechanic}
          </span>
        </p>
      )}

      {status === 'generating' && (
        <div className="prompt-panel__generating">
          <span className="prompt-panel__spinner" />
          AI projektuje grę na podstawie zebranych 10 liter…
        </div>
      )}

      <div className="prompt-panel__text" aria-label="Prompt do zbierania liter" role="textbox" aria-readonly>
        {isMeta ? (
          <>
            <span className="prompt-panel__zone-label">Do zebrania (1–{META_TRIGGER_CHARS}):</span>
            {metaPrompt.split('').map((char, index) =>
              renderChar(char, index, progressIndex, tick, {
                isMeta: true,
                isCollectZone: index < META_TRIGGER_CHARS,
              }),
            )}
            {metaPrompt.length > META_TRIGGER_CHARS && (
              <>
                {'\n'}
                <span className="prompt-panel__zone-label prompt-panel__zone-label--muted">
                  Reszta promptu (podgląd):
                </span>
                {metaPrompt.slice(META_TRIGGER_CHARS).split('').map((char, offset) =>
                  renderChar(char, META_TRIGGER_CHARS + offset, progressIndex, tick, {
                    isMeta: true,
                    isCollectZone: false,
                  }),
                )}
              </>
            )}
          </>
        ) : (
          activePrompt
            .split('')
            .map((char, index) =>
              renderChar(char, index, progressIndex, tick, { isMeta: false, isCollectZone: true }),
            )
        )}
      </div>

      <div className="prompt-panel__legend">
        <span style={{ color: COLORS.collected }}>■ zebrane</span>
        <span style={{ color: COLORS.currentChar }}>■ następna litera</span>
        {isMeta && (
          <span style={{ color: COLORS.aiAccent }}>
            ■ cel: {META_TRIGGER_CHARS} liter
          </span>
        )}
        <span className="prompt-panel__games">Gry AI: {gamesCreated}</span>
      </div>
    </aside>
  );
}
