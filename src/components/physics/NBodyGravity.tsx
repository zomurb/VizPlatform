import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Settings2, ChevronLeft, MousePointer2 } from 'lucide-react';

interface Body {
  x: number; y: number; vx: number; vy: number; mass: number; color: string; trail: {x:number, y:number}[];
}

export default function NBodyGravity({ onBack }: { onBack: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [gConst, setGConst] = useState(0.5);
  const [softening, setSoftening] = useState(5);
  const [trailLength, setTrailLength] = useState(100);
  const [mode, setMode] = useState<'planet' | 'star'>('planet');

  const stateRef = useRef({
    bodies: [] as Body[],
    isDragging: false,
    dragStart: {x: 0, y: 0},
    dragCurrent: {x: 0, y: 0}
  });

  const animationRef = useRef<number>(0);

  const initSolarSystem = () => {
    const cx = containerRef.current?.clientWidth ? containerRef.current.clientWidth / 2 : 500;
    const cy = containerRef.current?.clientHeight ? containerRef.current.clientHeight / 2 : 500;

    stateRef.current.bodies = [
      { x: cx, y: cy, vx: 0, vy: 0, mass: 2000, color: '#fbbf24', trail: [] }, // Sun
      { x: cx, y: cy - 150, vx: 2.5, vy: 0, mass: 10, color: '#3b82f6', trail: [] }, // Earth
      { x: cx, y: cy - 250, vx: 2.0, vy: 0, mass: 20, color: '#ef4444', trail: [] }, // Mars
    ];
  };

  useEffect(() => {
    initSolarSystem();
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

    const render = () => {
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const state = stateRef.current;
      const bodies = state.bodies;

      // Physics step
      for (let i = 0; i < bodies.length; i++) {
        let fx = 0;
        let fy = 0;
        for (let j = 0; j < bodies.length; j++) {
          if (i === j) continue;
          const dx = bodies[j].x - bodies[i].x;
          const dy = bodies[j].y - bodies[i].y;
          const distSq = dx*dx + dy*dy + softening*softening;
          const dist = Math.sqrt(distSq);
          const force = (gConst * bodies[i].mass * bodies[j].mass) / distSq;
          fx += force * (dx / dist);
          fy += force * (dy / dist);
        }
        bodies[i].vx += (fx / bodies[i].mass);
        bodies[i].vy += (fy / bodies[i].mass);
      }

      for (let i = 0; i < bodies.length; i++) {
        bodies[i].x += bodies[i].vx;
        bodies[i].y += bodies[i].vy;

        bodies[i].trail.push({x: bodies[i].x, y: bodies[i].y});
        if (bodies[i].trail.length > trailLength) {
          bodies[i].trail.shift();
        }
      }

      // Draw trails
      for (const body of bodies) {
        if (body.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(body.trail[0].x, body.trail[0].y);
          for (let i = 1; i < body.trail.length; i++) {
            ctx.lineTo(body.trail[i].x, body.trail[i].y);
          }
          ctx.strokeStyle = body.color + '66'; // 40% opacity
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }

      // Draw bodies
      for (const body of bodies) {
        ctx.beginPath();
        const radius = Math.max(2, Math.log10(body.mass) * 3);
        ctx.arc(body.x, body.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = body.color;
        ctx.fill();
        ctx.shadowBlur = 15;
        ctx.shadowColor = body.color;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Draw drag vector
      if (state.isDragging) {
        ctx.beginPath();
        ctx.moveTo(state.dragStart.x, state.dragStart.y);
        ctx.lineTo(state.dragCurrent.x, state.dragCurrent.y);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw preview body
        ctx.beginPath();
        const mass = mode === 'star' ? 2000 : 10;
        const color = mode === 'star' ? '#fbbf24' : '#a855f7';
        const radius = Math.max(2, Math.log10(mass) * 3);
        ctx.arc(state.dragStart.x, state.dragStart.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      }

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [gConst, softening, trailLength, mode]);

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
    stateRef.current.isDragging = true;
    stateRef.current.dragStart = {x, y};
    stateRef.current.dragCurrent = {x, y};
  };

  const handlePointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!stateRef.current.isDragging) return;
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

    stateRef.current.dragCurrent = {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const handlePointerUp = () => {
    if (!stateRef.current.isDragging) return;
    stateRef.current.isDragging = false;
    const { dragStart, dragCurrent } = stateRef.current;

    const vx = (dragStart.x - dragCurrent.x) * 0.05;
    const vy = (dragStart.y - dragCurrent.y) * 0.05;

    const mass = mode === 'star' ? 2000 : 10 + Math.random() * 20;
    const colors = ['#3b82f6', '#ef4444', '#10b981', '#a855f7', '#f97316'];
    const color = mode === 'star' ? '#fbbf24' : colors[Math.floor(Math.random() * colors.length)];

    stateRef.current.bodies.push({
      x: dragStart.x, y: dragStart.y, vx, vy, mass, color, trail: []
    });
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
            Гравитация
          </h1>
          <p className="text-sm text-neutral-400">
            Кликните и потяните на холсте, чтобы создать новое тело. Длина и направление линии задают начальную скорость.
          </p>
        </div>

        <div className="flex flex-col gap-6">
          <div className="space-y-3">
            <label className="text-sm font-medium text-neutral-300">Режим создания</label>
            <div className="flex gap-2">
              <button onClick={() => setMode('planet')} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${mode === 'planet' ? 'bg-blue-600 text-white' : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'}`}>Планета</button>
              <button onClick={() => setMode('star')} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${mode === 'star' ? 'bg-yellow-600 text-white' : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'}`}>Звезда</button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Гравитационная постоянная (G)</label>
              <span className="text-sm text-neutral-500">{gConst.toFixed(2)}</span>
            </div>
            <input type="range" min="0.1" max="2" step="0.1" value={gConst} onChange={(e) => setGConst(Number(e.target.value))} className="w-full accent-purple-500" />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Длина следа</label>
              <span className="text-sm text-neutral-500">{trailLength}</span>
            </div>
            <input type="range" min="0" max="500" step="10" value={trailLength} onChange={(e) => setTrailLength(Number(e.target.value))} className="w-full accent-neutral-400" />
          </div>
        </div>

        <button onClick={() => { stateRef.current.bodies = []; initSolarSystem(); }} className="mt-auto flex items-center justify-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-white px-4 py-3 rounded-xl font-medium transition-colors border border-neutral-700">
          <RotateCcw className="w-5 h-5" /> Сбросить систему
        </button>
      </div>

      <div ref={containerRef} className="flex-1 relative bg-[#0a0a0a] min-h-[50vh] md:min-h-0 touch-none">
        <canvas 
          ref={canvasRef} 
          className="absolute inset-0 w-full h-full cursor-crosshair" 
          onMouseDown={handlePointerDown} 
          onMouseMove={handlePointerMove} 
          onMouseUp={handlePointerUp} 
          onMouseLeave={handlePointerUp}
          onTouchStart={handlePointerDown}
          onTouchMove={handlePointerMove}
          onTouchEnd={handlePointerUp}
          onTouchCancel={handlePointerUp}
        />
      </div>
    </div>
  );
}
