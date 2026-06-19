import { useGameStore } from '../game/useGameStore';

export function GameOverlay() {
  const status = useGameStore((s) => s.status);
  const score = useGameStore((s) => s.score);
  const level = useGameStore((s) => s.level);
  const startGame = useGameStore((s) => s.startGame);
  const restartGame = useGameStore((s) => s.restartGame);

  if (status === 'playing') return null;

  const isIdle = status === 'idle';
  const isGameOver = status === 'gameover';
  const isLevelComplete = status === 'levelComplete';

  return (
    <div className="overlay">
      <div className="overlay__card">
        {isIdle && (
          <>
            <h1>Python Snake</h1>
            <p>Zbieraj litery kodu Python w poprawnej kolejności.</p>
            <p className="overlay__controls">Strzałki / WASD — ruch</p>
            <button type="button" onClick={startGame}>
              START
            </button>
          </>
        )}

        {isGameOver && (
          <>
            <h1 className="overlay__title--danger">Game Over</h1>
            <p>Zły znak — koniec gry.</p>
            <p>
              Wynik: <strong>{score}</strong> · Poziom: <strong>{level}</strong>
            </p>
            <button type="button" onClick={restartGame}>
              ZAGRAJ PONOWNIE
            </button>
          </>
        )}

        {isLevelComplete && (
          <>
            <h1 className="overlay__title--success">Poziom ukończony!</h1>
            <p>
              Bonus dodany. Następny poziom za chwilę…
            </p>
            <p>
              Wynik: <strong>{score}</strong>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
