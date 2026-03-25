import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Settings2, ChevronLeft, PenTool } from 'lucide-react';

export default function Optics({ onBack }: { onBack: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [laserAngle, setLaserAngle] = useState(30);
  const [laserY, setLaserY] = useState(50);

  const stateRef = useRef({
    mirrors: [] as {x1: number, y1: number, x2: number, y2: number}[],
    isDrawing: false,
    startPoint: null as {x: number, y: number} | null,
    currentPoint: null as {x: number, y: number} | null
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

      const state = stateRef.current;

      // Draw mirrors
      ctx.strokeStyle = '#38bdf8'; // sky-400
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      state.mirrors.forEach(m => {
        ctx.beginPath(); ctx.moveTo(m.x1, m.y1); ctx.lineTo(m.x2, m.y2); ctx.stroke();
      });

      // Draw current line
      if (state.isDrawing && state.startPoint && state.currentPoint) {
        ctx.strokeStyle = '#7dd3fc'; // sky-300
        ctx.beginPath(); 
        ctx.moveTo(state.startPoint.x, state.startPoint.y); 
        ctx.lineTo(state.currentPoint.x, state.currentPoint.y); 
        ctx.stroke();
      }

      // Draw Laser Source
      const lY = (laserY / 100) * canvas.height;
      const lX = 20;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(lX, lY, 8, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#262626';
      ctx.fillRect(0, lY - 15, lX, 30);

      // Raycast
      const angleRad = laserAngle * Math.PI / 180;
      let currentRay = { x: lX, y: lY, dx: Math.cos(angleRad), dy: Math.sin(angleRad) };
      
      ctx.beginPath();
      ctx.moveTo(currentRay.x, currentRay.y);
      
      let bounces = 0;
      while (bounces < 50) {
        let closestIntersect: any = null;
        let minDist = Infinity;

        state.mirrors.forEach(m => {
          const r_px = currentRay.x, r_py = currentRay.y, r_dx = currentRay.dx, r_dy = currentRay.dy;
          const s_px = m.x1, s_py = m.y1, s_dx = m.x2 - m.x1, s_dy = m.y2 - m.y1;
          const det = r_dx * s_dy - r_dy * s_dx;
          if (Math.abs(det) < 0.0001) return;
          const t = ((s_px - r_px) * s_dy - (s_py - r_py) * s_dx) / det;
          const u = ((s_px - r_px) * r_dy - (s_py - r_py) * r_dx) / det;
          
          if (t > 0.001 && u >= 0 && u <= 1) {
            if (t < minDist) {
              minDist = t;
              closestIntersect = { x: r_px + t * r_dx, y: r_py + t * r_dy, s_dx, s_dy };
            }
          }
        });

        if (closestIntersect) {
          ctx.lineTo(closestIntersect.x, closestIntersect.y);
          // Reflect
          let nx = -closestIntersect.s_dy;
          let ny = closestIntersect.s_dx;
          const nLen = Math.hypot(nx, ny);
          nx /= nLen; ny /= nLen;
          
          if (currentRay.dx * nx + currentRay.dy * ny > 0) { nx = -nx; ny = -ny; }
          const dot = currentRay.dx * nx + currentRay.dy * ny;
          
          currentRay = {
            x: closestIntersect.x,
            y: closestIntersect.y,
            dx: currentRay.dx - 2 * dot * nx,
            dy: currentRay.dy - 2 * dot * ny
          };
          bounces++;
        } else {
          ctx.lineTo(currentRay.x + currentRay.dx * 3000, currentRay.y + currentRay.dy * 3000);
          break;
        }
      }
      
      ctx.strokeStyle = '#ef4444'; // red-500
      ctx.lineWidth = 2;
      ctx.stroke();
      
      // Add glow
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.3)';
      ctx.lineWidth = 6;
      ctx.stroke();

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [laserAngle, laserY]);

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
    stateRef.current.isDrawing = true;
    stateRef.current.startPoint = {x, y};
    stateRef.current.currentPoint = {x, y};
  };

  const handlePointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!stateRef.current.isDrawing) return;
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

    stateRef.current.currentPoint = {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const handlePointerUp = () => {
    if (!stateRef.current.isDrawing || !stateRef.current.startPoint || !stateRef.current.currentPoint) return;
    
    const dx = stateRef.current.startPoint.x - stateRef.current.currentPoint.x;
    const dy = stateRef.current.startPoint.y - stateRef.current.currentPoint.y;
    if (Math.hypot(dx, dy) > 10) {
      stateRef.current.mirrors.push({
        x1: stateRef.current.startPoint.x,
        y1: stateRef.current.startPoint.y,
        x2: stateRef.current.currentPoint.x,
        y2: stateRef.current.currentPoint.y
      });
    }
    
    stateRef.current.isDrawing = false;
    stateRef.current.startPoint = null;
    stateRef.current.currentPoint = null;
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
            Оптика
          </h1>
          <p className="text-sm text-neutral-400">
            Рисуйте зеркала мышкой на холсте. Наблюдайте за многократным отражением лазерного луча.
          </p>
        </div>

        <div className="flex flex-col gap-6">
          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Угол лазера</label>
              <span className="text-sm text-neutral-500">{laserAngle}°</span>
            </div>
            <input type="range" min="-90" max="90" value={laserAngle} onChange={(e) => setLaserAngle(Number(e.target.value))} className="w-full accent-red-500" />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Позиция лазера (Y)</label>
              <span className="text-sm text-neutral-500">{laserY}%</span>
            </div>
            <input type="range" min="10" max="90" value={laserY} onChange={(e) => setLaserY(Number(e.target.value))} className="w-full accent-red-500" />
          </div>
        </div>

        <button onClick={() => stateRef.current.mirrors = []} className="mt-auto flex items-center justify-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-white px-4 py-3 rounded-xl font-medium transition-colors border border-neutral-700">
          <RotateCcw className="w-5 h-5" /> Очистить зеркала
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
        <div className="absolute bottom-6 right-6 bg-neutral-900/80 backdrop-blur-sm border border-neutral-800 p-4 rounded-xl text-sm text-neutral-400 pointer-events-none">
          <p className="flex items-center gap-2"><PenTool className="w-4 h-4"/> Зажмите ЛКМ, чтобы нарисовать зеркало</p>
        </div>
      </div>
    </div>
  );
}
