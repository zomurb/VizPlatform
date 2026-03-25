import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Settings2, ChevronLeft, Wind } from 'lucide-react';

interface Particle {
  x: number; y: number; vx: number; vy: number;
}

type ShapeType = 'sphere' | 'brick' | 'drop' | 'airfoil' | 'egg' | 'apple';

export default function FluidDynamics({ onBack }: { onBack: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [windSpeed, setWindSpeed] = useState(5);
  const [shapeType, setShapeType] = useState<ShapeType>('airfoil');

  const stateRef = useRef({
    particles: [] as Particle[],
    time: 0
  });

  const animationRef = useRef<number>(0);

  const initParticles = (width: number, height: number) => {
    const p: Particle[] = [];
    // Emit particles in horizontal lines (streamlines)
    for (let y = 10; y < height; y += 8) {
      for (let x = 0; x < width; x += 20) {
        p.push({ x, y, vx: windSpeed, vy: 0 });
      }
    }
    stateRef.current.particles = p;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) initParticles(canvas.width, canvas.height);
  }, [shapeType]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      initParticles(canvas.width, canvas.height);
    };
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // SDF functions
    const sdBox = (px: number, py: number, bx: number, by: number) => {
      const dx = Math.abs(px) - bx;
      const dy = Math.abs(py) - by;
      return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0);
    };

    const smin = (a: number, b: number, k: number) => {
      const h = Math.max(k - Math.abs(a - b), 0.0) / k;
      return Math.min(a, b) - h * h * k * (1.0 / 4.0);
    };

    const getSDF = (px: number, py: number, type: ShapeType) => {
      switch (type) {
        case 'sphere':
          return Math.hypot(px, py) - 40;
        case 'brick':
          return sdBox(px, py, 30, 60); // Vertical brick
        case 'drop':
          // Teardrop shape using smin of a circle and a stretched box
          const circle = Math.hypot(px + 20, py) - 30;
          const tail = sdBox(px - 20, py, 40, 5 - px * 0.1);
          return smin(circle, tail, 20);
        case 'airfoil':
          // NACA-like airfoil
          const front = Math.hypot(px + 40, py) - 15;
          const back = sdBox(px - 10, py, 50, 2 - px * 0.05);
          return smin(front, back, 15);
        case 'egg':
          // Asymmetric oval
          const r = 30 - px * 0.1;
          return Math.hypot(px, py) - r;
        case 'apple':
          // Apple shape
          const baseCircle = Math.hypot(px, py) - 35;
          const topDip = Math.hypot(px, py - 35) - 15;
          const bottomDip = Math.hypot(px, py + 35) - 15;
          return Math.max(baseCircle, -topDip, -bottomDip);
        default:
          return Math.hypot(px, py) - 40;
      }
    };

    const getNormal = (px: number, py: number, type: ShapeType) => {
      const eps = 0.1;
      const d = getSDF(px, py, type);
      const nx = getSDF(px + eps, py, type) - d;
      const ny = getSDF(px, py + eps, type) - d;
      const len = Math.hypot(nx, ny);
      return { x: nx / len, y: ny / len };
    };

    const getShapeStats = (type: ShapeType) => {
      switch (type) {
        case 'airfoil': return { cd: 0.04, turb: 0.1 };
        case 'drop': return { cd: 0.05, turb: 0.15 };
        case 'egg': return { cd: 0.40, turb: 0.6 };
        case 'apple': return { cd: 0.45, turb: 0.7 };
        case 'sphere': return { cd: 0.47, turb: 0.8 };
        case 'brick': return { cd: 1.05, turb: 1.5 };
        default: return { cd: 0.5, turb: 0.5 };
      }
    };

    const render = () => {
      // Fade effect for smoke trails
      ctx.fillStyle = 'rgba(10, 10, 10, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const state = stateRef.current;
      state.time += 0.05;
      const cx = canvas.width / 3;
      const cy = canvas.height / 2;
      const stats = getShapeStats(shapeType);

      // Draw the object using SDF grid evaluation
      ctx.fillStyle = '#0284c7'; // sky-600
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 15;
      ctx.beginPath();
      for (let py = -100; py <= 100; py += 2) {
        for (let px = -120; px <= 120; px += 2) {
          if (getSDF(px, py, shapeType) <= 0) {
            ctx.rect(cx + px, cy + py, 2, 2);
          }
        }
      }
      ctx.fill();
      ctx.shadowBlur = 0; // reset shadow

      // Update and draw particles (Smoke lines)
      ctx.fillStyle = 'rgba(0, 255, 136, 0.6)'; // Neon green smoke
      
      for (let i = 0; i < state.particles.length; i++) {
        const p = state.particles[i];
        
        const px = p.x - cx;
        const py = p.y - cy;
        const dist = getSDF(px, py, shapeType);

        if (dist < 30) {
          // Close to object: flow along tangent
          const n = getNormal(px, py, shapeType);
          
          // Tangent vector pointing rightwards
          let tx = -n.y;
          let ty = n.x;
          if (tx < 0) { tx = -tx; ty = -ty; }
          
          const blend = Math.max(0, (30 - dist) / 30);
          p.vx = p.vx * (1 - blend) + (tx * windSpeed * 1.5) * blend;
          p.vy = p.vy * (1 - blend) + (ty * windSpeed * 1.5) * blend;
          
          // Push out if inside
          if (dist < 0) {
            p.x += n.x * -dist;
            p.y += n.y * -dist;
          }
        } else {
          // Free stream
          p.vx += (windSpeed - p.vx) * 0.1;
          p.vy += (0 - p.vy) * 0.1;
        }

        // Wake turbulence (von Kármán vortex street approximation)
        if (px > 0 && Math.abs(py) < 100) {
          const wakeIntensity = stats.turb * Math.max(0, 1 - px / 400);
          // Procedural curl noise fake
          const vortex = Math.sin(px * 0.05 - state.time * windSpeed) * Math.cos(py * 0.05);
          p.vy += vortex * wakeIntensity * windSpeed * 0.5;
          p.vx -= Math.abs(vortex) * wakeIntensity * 0.5; // slow down in wake
        }

        p.x += p.vx;
        p.y += p.vy;

        // Wrap around and reset as a straight line
        if (p.x > canvas.width) {
          p.x = 0;
          // Find original Y based on index to keep lines straight
          const row = Math.floor(i / Math.ceil(canvas.width / 20));
          p.y = 10 + row * 8;
          p.vx = windSpeed;
          p.vy = 0;
        }

        ctx.fillRect(p.x, p.y, 2, 2);
      }

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [windSpeed, shapeType]);

  const getShapeStats = (type: ShapeType) => {
    switch (type) {
      case 'airfoil': return { cd: 0.04, name: 'Крыло самолета' };
      case 'drop': return { cd: 0.05, name: 'Идеальная капля' };
      case 'egg': return { cd: 0.40, name: 'Яйцо' };
      case 'apple': return { cd: 0.45, name: 'Яблоко' };
      case 'sphere': return { cd: 0.47, name: 'Сфера' };
      case 'brick': return { cd: 1.05, name: 'Кирпич (Стена)' };
      default: return { cd: 0.5, name: 'Объект' };
    }
  };

  const stats = getShapeStats(shapeType);

  return (
    <div className="flex flex-col md:flex-row h-full w-full bg-neutral-950 text-neutral-50">
      <div className="w-full md:w-80 h-1/2 md:h-full bg-neutral-900 border-b md:border-b-0 md:border-r border-neutral-800 p-4 md:p-6 flex flex-col gap-6 md:gap-8 overflow-y-auto z-10 shadow-2xl shrink-0">
        <div>
          <button onClick={onBack} className="flex items-center gap-2 text-neutral-400 hover:text-white mb-4 md:mb-6 transition-colors">
            <ChevronLeft className="w-5 h-5" /> Назад
          </button>
          <h1 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
            <Settings2 className="w-6 h-6 text-purple-500" />
            Аэродинамика
          </h1>
          <p className="text-sm text-neutral-400">
            Виртуальная аэродинамическая труба. Зеленые линии — это дым, показывающий обтекание объекта и турбулентность (завихрения) в его следе.
          </p>
        </div>

        <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-4 flex flex-col items-center justify-center">
          <span className="text-neutral-400 text-sm mb-1">Коэффициент лобового сопротивления (Cd)</span>
          <span className={`text-4xl font-mono mt-2 ${stats.cd < 0.1 ? 'text-green-400' : stats.cd < 0.4 ? 'text-blue-400' : stats.cd < 0.6 ? 'text-yellow-400' : 'text-red-500'}`}>
            {stats.cd.toFixed(2)}
          </span>
          <span className="text-xs text-neutral-500 mt-2 text-center">Чем меньше, тем легче объекту разрезать воздух.</span>
        </div>

        <div className="flex flex-col gap-4">
          <label className="text-sm font-medium text-neutral-300">Объект для теста</label>
          <div className="grid grid-cols-2 gap-2">
            {(['airfoil', 'drop', 'egg', 'apple', 'sphere', 'brick'] as ShapeType[]).map((type) => (
              <button
                key={type}
                onClick={() => setShapeType(type)}
                className={`p-2 rounded-lg text-sm transition-colors border ${shapeType === type ? 'bg-blue-500/20 border-blue-500 text-blue-100' : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:bg-neutral-800'}`}
              >
                {getShapeStats(type).name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-6 mt-4">
          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Скорость потока</label>
              <span className="text-sm text-neutral-500">{windSpeed}</span>
            </div>
            <input type="range" min="2" max="15" step="0.5" value={windSpeed} onChange={(e) => setWindSpeed(Number(e.target.value))} className="w-full accent-green-500" />
          </div>
        </div>

        <button onClick={() => initParticles(canvasRef.current?.width || 800, canvasRef.current?.height || 600)} className="mt-auto flex items-center justify-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-white px-4 py-3 rounded-xl font-medium transition-colors border border-neutral-700">
          <RotateCcw className="w-5 h-5" /> Сбросить поток
        </button>
      </div>

      <div ref={containerRef} className="flex-1 relative bg-[#0a0a0a] min-h-[50vh] md:min-h-0">
        <canvas 
          ref={canvasRef} 
          className="absolute inset-0 w-full h-full"
        />
        <div className="absolute bottom-6 right-6 bg-neutral-900/80 backdrop-blur-sm border border-neutral-800 p-4 rounded-xl text-sm text-neutral-400 pointer-events-none">
          <p className="flex items-center gap-2"><Wind className="w-4 h-4 text-green-400"/> Дым в аэродинамической трубе</p>
        </div>
      </div>
    </div>
  );
}
