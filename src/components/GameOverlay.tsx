import { META_TRIGGER_CHARS } from '../game/constants';
import { useGameStore } from '../game/useGameStore';

export function GameOverlay() {
  const status = useGameStore((s) => s.status);
  const score = useGameStore((s) => s.score);
  const level = useGameStore((s) => s.level);
  const gamesCreated = useGameStore((s) => s.gamesCreated);
  const currentGame = useGameStore((s) => s.currentGame);
  const phase = useGameStore((s) => s.phase);
  const startGame = useGameStore((s) => s.startGame);
  const restartGame = useGameStore((s) => s.restartGame);

  if (status === 'playing' || status === 'generating') return null;

  const isIdle = status === 'idle';
  const isGameOver = status === 'gameover';
  const isLevelComplete = status === 'levelComplete';

  return (
    <div className="overlay">
      <div className="overlay__card">
        {isIdle && (
          <>
            <h1>Prompt Snake</h1>
            <p>
              Po prawej widzisz prompt. Zbieraj tylko jego{' '}
              <strong>pierwsze {META_TRIGGER_CHARS} liter</strong> — znak po znaku. Reszta to podgląd
              kontekstu. Po 10. literze AI wymyśli nową grę.
            </p>
            <p className="overlay__controls">Strzałki / WASD — ruch · Spacja — start</p>
            <button type="button" onClick={startGame}>
              START
            </button>
          </>
        )}

        {isGameOver && (
          <>
            <h1 className="overlay__title--danger">Game Over</h1>
            <p>Zebrałeś złą literę promptu.</p>
            <p>
              Wynik: <strong>{score}</strong> · Poziom: <strong>{level}</strong> · Gry AI:{' '}
              <strong>{gamesCreated}</strong>
            </p>
            <button type="button" onClick={restartGame}>
              ZAGRAJ PONOWNIE
            </button>
          </>
        )}

        {isLevelComplete && (
          <>
            <h1 className="overlay__title--success">
              {phase === 'variant' && currentGame
                ? `${currentGame.title} — prompt ukończony!`
                : 'Prompt ukończony!'}
            </h1>
            <p>Nowy prompt AI za chwilę — kolejna gra do wymyślenia.</p>
            <p>
              Wynik: <strong>{score}</strong> · Gry AI: <strong>{gamesCreated}</strong>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
