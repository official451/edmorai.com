import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
// After authorized shadcn install, confirm/adjust this import to match the emitted filename.
import LiquidAscii from './components/ui/liquid-ascii';

function EdmorLiquidAscii() {
  useEffect(() => {
    document.documentElement.classList.add('edmor-liquid-ascii--pro-ready');
    document.documentElement.dataset.edmorLiquidAscii = 'reactbits-pro';
    return () => document.documentElement.classList.remove('edmor-liquid-ascii--pro-ready');
  }, []);
  return (
    <LiquidAscii
      width="100%"
      height="100%"
      speed={0.5}
      cellSize={17}
      gravity={-18}
      flipRatio={0.3}
      pressureIters={20}
      separationIters={2}
      fillHeight={0.44}
      cursorRadius={0.24}
      cursorForce={38}
      characters=" ·:-~=+*#%@"
      color="#94CBE6"
      backgroundColor="#050505"
      opacity={0.62}
      autoWave={true}
      className="edmor-liquid-ascii__official"
    />
  );
}

const mount = document.getElementById('edmor-liquid-ascii-pro-root');
if (mount) createRoot(mount).render(<EdmorLiquidAscii />);
