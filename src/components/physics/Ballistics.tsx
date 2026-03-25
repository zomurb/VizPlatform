import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Settings2, ChevronLeft, Target } from 'lucide-react';

interface Projectile {
  x: number; y: number; vx: number; vy: number;
  trail: {x: number, y: number}[];
  color: string;
  mass: number;
  area: number;
  stopped: boolean;
}

export default function Ballistics({ onBack }: { onBack: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [angle, setAngle] = useState(45);
  const [speed, setSpeed] = useState(100);
  const [mass, setMass] = useState(5);
  const [airDensity, setAirDensity] = useState(1.2); // 0 for vacuum

  const stateRef = useRef({
    projectiles: [] as Projectile[],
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
    };
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const render = () => {
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw ground
      const groundY = canvas.height - 50;
      ctx.fillStyle = '#262626';
      ctx.fillRect(0, groundY, canvas.width, 50);

      // Draw cannon
      const cannonX = 50;
      const cannonY = groundY;
      ctx.save();
      ctx.translate(cannonX, cannonY);
      ctx.rotate(-angle * Math.PI / 180);
      ctx.fillStyle = '#737373';
      ctx.fillRect(0, -10, 40, 20);
      ctx.restore();
      
      ctx.beginPath(); 
      ctx.arc(cannonX, cannonY, 15, 0, Math.PI*2); 
      ctx.fillStyle = '#525252';
      ctx.fill();

      // Physics parameters
      const g = 9.81;
      const Cd = 0.47; // Sphere drag coefficient
      const dt = 0.05; // Simulation step

      const state = stateRef.current;
      
      state.projectiles.forEach((p) => {
        if (!p.stopped) {
          const v = Math.hypot(p.vx, p.vy);
          const Fd = 0.5 * airDensity * Cd * p.area * v * v;
          const Fdx = -Fd * (p.vx / v);
          const Fdy = -Fd * (p.vy / v);
          
          p.vx += (Fdx / p.mass) * dt;
          p.vy += (g + Fdy / p.mass) * dt;
          
          p.x += p.vx * dt * 10; // scale up for visual
          p.y += p.vy * dt * 10;

          if (state.timer % 2 === 0) p.trail.push({x: p.x, y: p.y});

          if (p.y >= groundY) {
            p.y = groundY;
            p.stopped = true;
          }
        }

        // Draw trail
        if (p.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let i=1; i<p.trail.length; i++) ctx.lineTo(p.trail[i].x, p.trail[i].y);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Draw projectile
        ctx.beginPath(); 
        ctx.arc(p.x, p.y, 5, 0, Math.PI*2); 
        ctx.fillStyle = p.color; 
        ctx.fill();
      });

      state.timer++;
      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [angle, airDensity]);

  const fire = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const angleRad = angle * Math.PI / 180;
    const colors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];
    const color = colors[stateRef.current.projectiles.length % colors.length];
    
    stateRef.current.projectiles.push({
      x: 50, y: canvas.height - 50,
      vx: Math.cos(angleRad) * speed,
      vy: -Math.sin(angleRad) * speed,
      trail: [], color, mass, area: 0.1, stopped: false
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
            Баллистика
          </h1>
          <p className="text-sm text-neutral-400">
            Стреляйте из пушки! Сравните идеальную параболу (в вакууме) с реальной траекторией, на которую влияет сопротивление воздуха.
          </p>
        </div>

        <div className="flex flex-col gap-6">
          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Угол стрельбы</label>
              <span className="text-sm text-neutral-500">{angle}°</span>
            </div>
            <input type="range" min="0" max="90" value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-red-500" />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Начальная скорость</label>
              <span className="text-sm text-neutral-500">{speed} м/с</span>
            </div>
            <input type="range" min="20" max="200" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-full accent-red-500" />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Плотность воздуха</label>
              <span className="text-sm text-neutral-500">{airDensity.toFixed(2)} кг/м³</span>
            </div>
            <input type="range" min="0" max="5" step="0.1" value={airDensity} onChange={(e) => setAirDensity(Number(e.target.value))} className="w-full accent-blue-500" />
            <p className="text-xs text-neutral-500">0 = Вакуум (идеальная парабола)</p>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Масса снаряда</label>
              <span className="text-sm text-neutral-500">{mass} кг</span>
            </div>
            <input type="range" min="1" max="50" value={mass} onChange={(e) => setMass(Number(e.target.value))} className="w-full accent-green-500" />
            <p className="text-xs text-neutral-500">Тяжелые снаряды меньше тормозятся воздухом.</p>
          </div>
        </div>

        <div className="mt-auto flex flex-col gap-3">
          <button onClick={fire} className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 text-white px-4 py-3 rounded-xl font-medium transition-colors">
            <Target className="w-5 h-5" /> Огонь!
          </button>
          <button onClick={() => stateRef.current.projectiles = []} className="flex items-center justify-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-white px-4 py-3 rounded-xl font-medium transition-colors border border-neutral-700">
            <RotateCcw className="w-5 h-5" /> Очистить следы
          </button>
        </div>
      </div>

      <div ref={containerRef} className="flex-1 relative bg-[#0a0a0a] min-h-[50vh] md:min-h-0">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      </div>
    </div>
  );
}
