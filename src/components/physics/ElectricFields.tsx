import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Settings2, ChevronLeft, PlusCircle, MinusCircle, PlayCircle } from 'lucide-react';

interface Charge {
  x: number;
  y: number;
  q: number; // +1 or -1
  isStatic: boolean;
  vx?: number;
  vy?: number;
  trail?: {x: number, y: number}[];
}

export default function ElectricFields({ onBack }: { onBack: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<'positive' | 'negative' | 'test'>('positive');
  const [showField, setShowField] = useState(true);

  const stateRef = useRef({
    charges: [] as Charge[],
  });

  const animationRef = useRef<number>(0);

  const initCharges = () => {
    const cx = containerRef.current?.clientWidth ? containerRef.current.clientWidth / 2 : 500;
    const cy = containerRef.current?.clientHeight ? containerRef.current.clientHeight / 2 : 500;

    stateRef.current.charges = [
      { x: cx - 100, y: cy, q: 1, isStatic: true },
      { x: cx + 100, y: cy, q: -1, isStatic: true },
    ];
  };

  useEffect(() => {
    initCharges();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    };
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const k = 1000; // Coulomb constant multiplier for visualization

    const render = () => {
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const charges = stateRef.current.charges;

      // Draw Vector Field
      if (showField) {
        const resolution = 40;
        ctx.lineWidth = 1;
        
        for (let x = resolution / 2; x < canvas.width; x += resolution) {
          for (let y = resolution / 2; y < canvas.height; y += resolution) {
            let ex = 0;
            let ey = 0;

            // Calculate field at (x,y)
            for (const c of charges) {
              if (!c.isStatic) continue; // Only static charges create the background field for simplicity
              const dx = x - c.x;
              const dy = y - c.y;
              const distSq = dx * dx + dy * dy;
              if (distSq < 100) continue; // Avoid singularity
              const dist = Math.sqrt(distSq);
              const eMag = (k * c.q) / distSq;
              ex += eMag * (dx / dist);
              ey += eMag * (dy / dist);
            }

            const mag = Math.sqrt(ex * ex + ey * ey);
            if (mag > 0.1) {
              const len = Math.min(resolution * 0.4, mag * 2);
              const dirX = ex / mag;
              const dirY = ey / mag;
              
              // Color based on magnitude
              const intensity = Math.min(1, mag / 5);
              ctx.strokeStyle = `rgba(255, 255, 255, ${intensity * 0.5 + 0.1})`;
              
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.lineTo(x + dirX * len, y + dirY * len);
              ctx.stroke();

              // Arrow head
              ctx.beginPath();
              ctx.moveTo(x + dirX * len, y + dirY * len);
              ctx.lineTo(x + dirX * len - dirX * 3 - dirY * 3, y + dirY * len - dirY * 3 + dirX * 3);
              ctx.lineTo(x + dirX * len - dirX * 3 + dirY * 3, y + dirY * len - dirY * 3 - dirX * 3);
              ctx.fillStyle = ctx.strokeStyle;
              ctx.fill();
            }
          }
        }
      }

      // Physics step for test charges
      for (let i = 0; i < charges.length; i++) {
        const c = charges[i];
        if (c.isStatic) continue;

        let ex = 0;
        let ey = 0;
        for (let j = 0; j < charges.length; j++) {
          if (i === j) continue;
          const other = charges[j];
          const dx = c.x - other.x;
          const dy = c.y - other.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 400) continue; // Collision radius
          const dist = Math.sqrt(distSq);
          const eMag = (k * other.q) / distSq;
          ex += eMag * (dx / dist);
          ey += eMag * (dy / dist);
        }

        // F = qE, a = F/m. Assuming m=1, a = qE
        c.vx = (c.vx || 0) + c.q * ex * 0.1;
        c.vy = (c.vy || 0) + c.q * ey * 0.1;

        // Damping
        c.vx *= 0.99;
        c.vy *= 0.99;

        c.x += c.vx;
        c.y += c.vy;

        if (!c.trail) c.trail = [];
        c.trail.push({x: c.x, y: c.y});
        if (c.trail.length > 100) c.trail.shift();
      }

      // Draw trails for test charges
      for (const c of charges) {
        if (c.isStatic || !c.trail || c.trail.length < 2) continue;
        ctx.beginPath();
        ctx.moveTo(c.trail[0].x, c.trail[0].y);
        for (let i = 1; i < c.trail.length; i++) {
          ctx.lineTo(c.trail[i].x, c.trail[i].y);
        }
        ctx.strokeStyle = c.q > 0 ? 'rgba(239, 68, 68, 0.5)' : 'rgba(59, 130, 246, 0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Draw charges
      for (const c of charges) {
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.isStatic ? 15 : 8, 0, Math.PI * 2);
        ctx.fillStyle = c.q > 0 ? '#ef4444' : '#3b82f6'; // red for +, blue for -
        ctx.fill();
        
        ctx.fillStyle = '#ffffff';
        ctx.font = c.isStatic ? '16px monospace' : '10px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(c.q > 0 ? '+' : '-', c.x, c.y);
      }

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [showField]);

  const handlePointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    if (mode === 'positive') {
      stateRef.current.charges.push({ x, y, q: 1, isStatic: true });
    } else if (mode === 'negative') {
      stateRef.current.charges.push({ x, y, q: -1, isStatic: true });
    } else if (mode === 'test') {
      stateRef.current.charges.push({ x, y, q: 1, isStatic: false, vx: 0, vy: 0, trail: [] });
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-full w-full bg-neutral-950 text-neutral-50">
      <div className="w-full md:w-80 h-1/2 md:h-full bg-neutral-900 border-b md:border-b-0 md:border-r border-neutral-800 p-4 md:p-6 flex flex-col gap-6 md:gap-8 overflow-y-auto z-10 shadow-2xl shrink-0">
        <div>
          <button onClick={onBack} className="flex items-center gap-2 text-neutral-400 hover:text-white mb-4 md:mb-6 transition-colors">
            <ChevronLeft className="w-5 h-5" /> Назад
          </button>
          <h1 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
            <Settings2 className="w-6 h-6 text-purple-500" />
            Электрические поля
          </h1>
          <p className="text-sm text-neutral-400">
            Расставляйте заряды и наблюдайте за векторным полем. Запустите пробный заряд, чтобы увидеть его движение под действием сил Кулона.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <label className="text-sm font-medium text-neutral-300">Инструмент (Клик по экрану)</label>
          
          <button 
            onClick={() => setMode('positive')}
            className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${mode === 'positive' ? 'bg-red-500/20 border-red-500 text-red-100' : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:bg-neutral-800'}`}
          >
            <PlusCircle className="w-5 h-5 text-red-500" />
            <div className="text-left">
              <div className="font-medium">Положительный заряд</div>
              <div className="text-xs opacity-70">Статичный источник поля</div>
            </div>
          </button>

          <button 
            onClick={() => setMode('negative')}
            className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${mode === 'negative' ? 'bg-blue-500/20 border-blue-500 text-blue-100' : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:bg-neutral-800'}`}
          >
            <MinusCircle className="w-5 h-5 text-blue-500" />
            <div className="text-left">
              <div className="font-medium">Отрицательный заряд</div>
              <div className="text-xs opacity-70">Статичный источник поля</div>
            </div>
          </button>

          <button 
            onClick={() => setMode('test')}
            className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${mode === 'test' ? 'bg-purple-500/20 border-purple-500 text-purple-100' : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:bg-neutral-800'}`}
          >
            <PlayCircle className="w-5 h-5 text-purple-500" />
            <div className="text-left">
              <div className="font-medium">Пробный заряд (+)</div>
              <div className="text-xs opacity-70">Свободно движется в поле</div>
            </div>
          </button>
        </div>

        <div className="space-y-3 mt-4">
          <label className="flex items-center gap-3 cursor-pointer">
            <input 
              type="checkbox" 
              checked={showField} 
              onChange={(e) => setShowField(e.target.checked)}
              className="w-5 h-5 accent-purple-500 rounded bg-neutral-800 border-neutral-700"
            />
            <span className="text-sm font-medium text-neutral-300">Показывать векторы поля</span>
          </label>
        </div>

        <button 
          onClick={() => { stateRef.current.charges = []; initCharges(); }} 
          className="mt-auto flex items-center justify-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-white px-4 py-3 rounded-xl font-medium transition-colors border border-neutral-700"
        >
          <RotateCcw className="w-5 h-5" /> Очистить поле
        </button>
      </div>

      <div ref={containerRef} className="flex-1 relative bg-[#0a0a0a] min-h-[50vh] md:min-h-0 touch-none">
        <canvas 
          ref={canvasRef} 
          className="absolute inset-0 w-full h-full cursor-crosshair" 
          onMouseDown={handlePointerDown}
          onTouchStart={handlePointerDown}
        />
      </div>
    </div>
  );
}
