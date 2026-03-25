import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Settings2, ChevronLeft } from 'lucide-react';

export default function WaveInterference({ onBack }: { onBack: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [slitCount, setSlitCount] = useState(2);
  const [distance, setDistance] = useState(40);
  const [frequency, setFrequency] = useState(0.4);

  const stateRef = useRef({
    time: 0,
  });

  const animationRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Use a fixed small resolution canvas and scale it up with CSS for performance
    const w = canvas.width;
    const h = canvas.height;
    const imgData = ctx.createImageData(w, h);
    const data = imgData.data;

    const render = () => {
      stateRef.current.time += 0.2;
      const t = stateRef.current.time;
      const k = frequency;
      
      const sources = [];
      const startY = h / 2 - ((slitCount - 1) * distance) / 2;
      for (let i = 0; i < slitCount; i++) {
        sources.push({ x: w / 4, y: startY + i * distance });
      }

      const intensityProfile = new Array(h).fill(0);

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          let amplitude = 0;
          
          for (const s of sources) {
            const d = Math.hypot(x - s.x, y - s.y);
            amplitude += Math.sin(d * k - t);
          }
          
          // Normalize amplitude by number of sources
          amplitude = amplitude / slitCount;
          
          const intensity = Math.floor(Math.pow(amplitude, 2) * 255);
          
          const idx = (y * w + x) * 4;
          
          // Cyan/Neon color mapping
          data[idx] = 0; // R
          data[idx+1] = intensity; // G
          data[idx+2] = intensity; // B
          data[idx+3] = 255; // A

          if (x === w - 1) {
            intensityProfile[y] = intensity;
          }
        }
      }
      
      ctx.putImageData(imgData, 0, 0);
      
      // Draw sources
      ctx.fillStyle = '#fff';
      for (const s of sources) {
        ctx.beginPath(); ctx.arc(s.x, s.y, 2, 0, Math.PI*2); ctx.fill();
      }

      // Draw intensity graph on the right
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(w - 40, 0, 40, h);
      
      ctx.strokeStyle = '#00ffcc';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let y = 0; y < h; y++) {
        const val = intensityProfile[y] / 255;
        const graphX = w - 40 + val * 38;
        if (y === 0) ctx.moveTo(graphX, y);
        else ctx.lineTo(graphX, y);
      }
      ctx.stroke();

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [distance, frequency, slitCount]);

  return (
    <div className="flex flex-col md:flex-row h-full w-full bg-neutral-950 text-neutral-50">
      <div className="w-full md:w-80 h-1/2 md:h-full bg-neutral-900 border-b md:border-b-0 md:border-r border-neutral-800 p-4 md:p-6 flex flex-col gap-6 md:gap-8 overflow-y-auto z-10 shadow-2xl shrink-0">
        <div>
          <button onClick={onBack} className="flex items-center gap-2 text-neutral-400 hover:text-white mb-4 md:mb-6 transition-colors">
            <ChevronLeft className="w-5 h-5" /> Назад
          </button>
          <h1 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
            <Settings2 className="w-6 h-6 text-purple-500" />
            Интерференция
          </h1>
          <p className="text-sm text-neutral-400">
            Опыт Юнга. Волны от нескольких источников накладываются, создавая зоны усиления и гашения. Справа показан график интенсивности на экране.
          </p>
        </div>

        <div className="flex flex-col gap-6">
          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Количество щелей</label>
              <span className="text-sm text-neutral-500">{slitCount}</span>
            </div>
            <input type="range" min="1" max="5" step="1" value={slitCount} onChange={(e) => setSlitCount(Number(e.target.value))} className="w-full accent-green-500" />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Расстояние между щелями</label>
              <span className="text-sm text-neutral-500">{distance}</span>
            </div>
            <input type="range" min="10" max="80" step="1" value={distance} onChange={(e) => setDistance(Number(e.target.value))} className="w-full accent-purple-500" />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Частота волны</label>
              <span className="text-sm text-neutral-500">{frequency.toFixed(2)}</span>
            </div>
            <input type="range" min="0.1" max="1" step="0.05" value={frequency} onChange={(e) => setFrequency(Number(e.target.value))} className="w-full accent-blue-500" />
          </div>
        </div>
      </div>

      <div ref={containerRef} className="flex-1 relative bg-[#0a0a0a] overflow-hidden flex items-center justify-center min-h-[50vh] md:min-h-0">
        {/* Render on a small canvas and scale up with CSS for performance */}
        <canvas 
          ref={canvasRef} 
          width={300} 
          height={300} 
          className="absolute inset-0 w-full h-full object-fill" 
          style={{ imageRendering: 'pixelated' }}
        />
      </div>
    </div>
  );
}
