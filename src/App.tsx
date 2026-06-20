import { useEffect, useRef, useState } from 'react';
import { PromptPanel } from './components/PromptPanel';
import { GameCanvas } from './components/GameCanvas';
import { GameOverlay } from './components/GameOverlay';
import { HUD } from './components/HUD';
import { useGameLoop, useKeyboardControls } from './hooks/useGameLoop';
import './App.css';

function App() {
  const playfieldRef = useRef<HTMLDivElement>(null);
  const [playfieldSize, setPlayfieldSize] = useState({ width: 672, height: 560 });

  useKeyboardControls();
  useGameLoop();

  useEffect(() => {
    const element = playfieldRef.current;
    if (!element) return undefined;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setPlayfieldSize({
        width: Math.floor(width),
        height: Math.floor(height),
      });
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="app">
      <HUD />
      <main className="game-layout">
        <section className="playfield" ref={playfieldRef}>
          <GameCanvas width={playfieldSize.width} height={playfieldSize.height} />
          <GameOverlay />
        </section>
        <PromptPanel />
      </main>
    </div>
  );
}

export default App;
