import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Settings2, ChevronLeft } from 'lucide-react';

export default function DopplerEffect({ onBack }: { onBack: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [v, setV] = useState(2); // source velocity
  const [c, setC] = useState(4); // wave speed (speed of sound)

  const stateRef = useRef({
    source: { x: 0, y: 0 },
    rings: [] as {x: number, y: number, r: number}[],
    timer: 0
  });

  const animationRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      stateRef.current.source.y = canvas.height / 2;
    };
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const render = () => {
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const state = stateRef.current;
      
      // Move source
      state.source.x += v;
      if (state.source.x > canvas.width + 200) {
        state.source.x = -100;
        state.rings = [];
      }

      // Emit rings
      state.timer++;
      if (state.timer > 15) {
        state.rings.push({ x: state.source.x, y: state.source.y, r: 0 });
        state.timer = 0;
      }

      // Draw rings
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)'; // sky-400
      ctx.lineWidth = 2;
      
      for (let i = state.rings.length - 1; i >= 0; i--) {
        const ring = state.rings[i];
        ring.r += c;
        
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI*2);
        ctx.stroke();

        // Remove old rings
        if (ring.r > Math.max(canvas.width, canvas.height) * 1.5) {
          state.rings.splice(i, 1);
        }
      }

      // Draw source
      ctx.fillStyle = '#ef4444'; // red-500
      ctx.beginPath(); 
      ctx.arc(state.source.x, state.source.y, 6, 0, Math.PI*2); 
      ctx.fill();
      
      // Draw Mach cone if supersonic
      if (v > c) {
        const sinTheta = c / v;
        const theta = Math.asin(sinTheta);
        const coneLength = 1000;
        
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.8)'; // red-500
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        ctx.moveTo(state.source.x, state.source.y);
        ctx.lineTo(state.source.x - coneLength * Math.cos(theta), state.source.y - coneLength * Math.sin(theta));
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(state.source.x, state.source.y);
        ctx.lineTo(state.source.x - coneLength * Math.cos(theta), state.source.y + coneLength * Math.sin(theta));
        ctx.stroke();
      }

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [v, c]);

  const machNumber = v / c;

  return (
    <div className="flex flex-col md:flex-row h-full w-full bg-neutral-950 text-neutral-50">
      <div className="w-full md:w-80 h-1/2 md:h-full bg-neutral-900 border-b md:border-b-0 md:border-r border-neutral-800 p-4 md:p-6 flex flex-col gap-6 md:gap-8 overflow-y-auto z-10 shadow-2xl shrink-0">
        <div>
          <button onClick={onBack} className="flex items-center gap-2 text-neutral-400 hover:text-white mb-4 md:mb-6 transition-colors">
            <ChevronLeft className="w-5 h-5" /> Назад
          </button>
          <h1 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
            <Settings2 className="w-6 h-6 text-purple-500" />
            Эффект Доплера
          </h1>
          <p className="text-sm text-neutral-400">
            Наблюдайте, как сжимаются волны перед движущимся источником. Превысьте скорость звука (Мах &gt; 1), чтобы увидеть конус Маха (ударную волну).
          </p>
        </div>

        <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-4 flex flex-col items-center justify-center">
          <span className="text-neutral-400 text-sm mb-1">Число Маха (v/c)</span>
          <span className={`text-3xl font-mono ${machNumber >= 1 ? 'text-red-500' : 'text-green-400'}`}>
            {machNumber.toFixed(2)}
          </span>
          {machNumber >= 1 && <span className="text-xs text-red-500 mt-2 font-bold uppercase tracking-wider animate-pulse">Сверхзвук!</span>}
        </div>

        <div className="flex flex-col gap-6">
          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Скорость источника (v)</label>
              <span className="text-sm text-neutral-500">{v.toFixed(1)}</span>
            </div>
            <input type="range" min="0" max="10" step="0.1" value={v} onChange={(e) => setV(Number(e.target.value))} className="w-full accent-red-500" />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Скорость волны (c)</label>
              <span className="text-sm text-neutral-500">{c.toFixed(1)}</span>
            </div>
            <input type="range" min="1" max="10" step="0.1" value={c} onChange={(e) => setC(Number(e.target.value))} className="w-full accent-blue-500" />
          </div>
        </div>

        <button onClick={() => { stateRef.current.source.x = -100; stateRef.current.rings = []; }} className="mt-auto flex items-center justify-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-white px-4 py-3 rounded-xl font-medium transition-colors border border-neutral-700">
          <RotateCcw className="w-5 h-5" /> Перезапустить
        </button>
      </div>

      <div ref={containerRef} className="flex-1 relative bg-[#0a0a0a] overflow-hidden min-h-[50vh] md:min-h-0">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      </div>
    </div>
  );
}
