// The recorder face: a cassette with two reels that turn while recording, and a level meter
// drawn from the live microphone (or the demo audio) through an AnalyserNode.
import { useEffect, useRef } from 'react';

export function Reel({ analyser, running, label }: { analyser: AnalyserNode | null; running: boolean; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const g = c.getContext('2d')!;
    const data = new Uint8Array(64);
    let raf = 0;
    const draw = () => {
      const w = c.width, h = c.height;
      g.clearRect(0, 0, w, h);
      if (analyser && running) analyser.getByteFrequencyData(data); else data.fill(0);
      const bars = 32, bw = w / bars;
      for (let i = 0; i < bars; i++) {
        const v = data[i + 2] / 255;
        const bh = Math.max(2, v * h * 0.9);
        g.fillStyle = i % 2 ? '#a8502f' : '#25466b';
        g.fillRect(i * bw + 1, (h - bh) / 2, bw - 2, bh);
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [analyser, running]);

  return (
    <div className={`cassette${running ? ' running' : ''}`} aria-hidden="true">
      <div className="cassette-label"><span>{label}</span></div>
      <div className="cassette-window">
        <svg className="reel left" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" /><path d="M20 4v8M20 28v8M4 20h8M28 20h8" /><circle cx="20" cy="20" r="5" /></svg>
        <canvas ref={canvas} width={220} height={40} />
        <svg className="reel right" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" /><path d="M20 4v8M20 28v8M4 20h8M28 20h8" /><circle cx="20" cy="20" r="5" /></svg>
      </div>
    </div>
  );
}
