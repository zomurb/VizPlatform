import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Settings2, ChevronLeft, PenTool, Play, Pause } from 'lucide-react';

interface Complex {
  re: number;
  im: number;
}

interface Epicycle {
  freq: number;
  amp: number;
  phase: number;
}

export default function FourierEpicycles({ onBack }: { onBack: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isDrawing, setIsDrawing] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [epicycleCount, setEpicycleCount] = useState(100);
  
  const stateRef = useRef({
    drawing: [] as Complex[],
    fourier: [] as Epicycle[],
    time: 0,
    path: [] as Complex[],
  });

  const animationRef = useRef<number>(0);

  // Discrete Fourier Transform
  const dft = (x: Complex[]) => {
    const X: Epicycle[] = [];
    const N = x.length;
    for (let k = 0; k < N; k++) {
      let re = 0;
      let im = 0;
      for (let n = 0; n < N; n++) {
        const phi = (Math.PI * 2 * k * n) / N;
        re += x[n].re * Math.cos(phi) + x[n].im * Math.sin(phi);
        im += -x[n].re * Math.sin(phi) + x[n].im * Math.cos(phi);
      }
      re = re / N;
      im = im / N;
      
      let freq = k;
      if (k > N / 2) {
        freq = k - N;
      }
      
      X.push({
        freq,
        amp: Math.sqrt(re * re + im * im),
        phase: Math.atan2(im, re)
      });
    }
    return X;
  };

  const processDrawing = () => {
    const state = stateRef.current;
    if (state.drawing.length === 0) return;
    
    // Resample drawing to have evenly spaced points (optional, but good for quality)
    // For simplicity, we just use the raw points, but let's limit to max 300 points to avoid lag
    let points = [...state.drawing];
    const maxPoints = 300;
    if (points.length > maxPoints) {
      const step = points.length / maxPoints;
      const sampled = [];
      for (let i = 0; i < maxPoints; i++) {
        sampled.push(points[Math.floor(i * step)]);
      }
      points = sampled;
    }

    const fourier = dft(points);
    // Sort by amplitude (largest circles first)
    fourier.sort((a, b) => b.amp - a.amp);
    state.fourier = fourier;
    state.time = 0;
    state.path = [];
    setIsPlaying(true);
  };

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

      // Draw user's current drawing
      if (state.drawing.length > 0 && !isPlaying) {
        ctx.strokeStyle = '#525252'; // neutral-600
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < state.drawing.length; i++) {
          if (i === 0) ctx.moveTo(state.drawing[i].re, state.drawing[i].im);
          else ctx.lineTo(state.drawing[i].re, state.drawing[i].im);
        }
        ctx.stroke();
      }

      // Draw epicycles
      if (isPlaying && state.fourier.length > 0) {
        let x = canvas.width / 2;
        let y = canvas.height / 2;
        
        // Center the drawing
        // The 0th frequency (DC offset) handles the center, but we need to offset it to match canvas center
        // Actually, the drawing coordinates were absolute, so the DC offset IS the center of the drawing.
        // We just start at 0,0 and let the DC offset move it to the right place.
        x = 0;
        y = 0;

        const N = state.fourier.length;
        const activeCircles = Math.min(epicycleCount, N);

        for (let i = 0; i < activeCircles; i++) {
          const prevX = x;
          const prevY = y;

          const { freq, amp, phase } = state.fourier[i];
          
          x += amp * Math.cos(freq * state.time + phase);
          y += amp * Math.sin(freq * state.time + phase);

          // Draw circle
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)'; // sky-400 with low opacity
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(prevX, prevY, amp, 0, Math.PI * 2);
          ctx.stroke();

          // Draw radius line
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
          ctx.beginPath();
          ctx.moveTo(prevX, prevY);
          ctx.lineTo(x, y);
          ctx.stroke();
        }

        const dt = (Math.PI * 2) / 300; // 300 frames per cycle

        // Add point to path
        state.path.unshift({ re: x, im: y });
        // Limit path length to one full cycle
        const pathLength = Math.floor((Math.PI * 2) / dt);
        if (state.path.length > pathLength) {
          state.path.pop();
        }

        // Draw path
        ctx.strokeStyle = '#a855f7'; // purple-500
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i < state.path.length; i++) {
          if (i === 0) ctx.moveTo(state.path[i].re, state.path[i].im);
          else ctx.lineTo(state.path[i].re, state.path[i].im);
        }
        ctx.stroke();

        // Add glow to the drawing tip
        ctx.fillStyle = '#fff';
        ctx.shadowColor = '#a855f7';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        state.time += dt;
      }

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPlaying, epicycleCount]);

  const handlePointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    if (isPlaying) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    setIsDrawing(true);
    
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    stateRef.current.drawing = [{
      re: clientX - rect.left,
      im: clientY - rect.top
    }];
  };

  const handlePointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || isPlaying) return;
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

    stateRef.current.drawing.push({
      re: clientX - rect.left,
      im: clientY - rect.top
    });
  };

  const handlePointerUp = () => {
    if (!isDrawing || isPlaying) return;
    setIsDrawing(false);
    processDrawing();
  };

  const reset = () => {
    setIsPlaying(false);
    stateRef.current.drawing = [];
    stateRef.current.fourier = [];
    stateRef.current.path = [];
    stateRef.current.time = 0;
  };

  const loadPreset = (type: 'pi' | 'heart' | 'square') => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const points: Complex[] = [];
    
    if (type === 'heart') {
      for (let t = 0; t < Math.PI * 2; t += 0.05) {
        const r = 10;
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));
        points.push({ re: cx + x * r, im: cy + y * r });
      }
    } else if (type === 'square') {
      const size = 200;
      for (let x = -size; x < size; x += 10) points.push({ re: cx + x, im: cy - size });
      for (let y = -size; y < size; y += 10) points.push({ re: cx + size, im: cy + y });
      for (let x = size; x > -size; x -= 10) points.push({ re: cx + x, im: cy + size });
      for (let y = size; y > -size; y -= 10) points.push({ re: cx - size, im: cy + y });
    } else if (type === 'pi') {
      // Approximate Pi symbol
      const s = 3;
      const piPoints = [
        [-40, -40], [40, -40], [40, -30], [-40, -30], [-40, -40], // top bar
        [-20, -30], [-20, 30], [-30, 40], [-20, 30], [-10, 30], [-10, -30], // left leg
        [20, -30], [20, 30], [30, 40], [20, 30], [10, 30], [10, -30] // right leg
      ];
      // Interpolate points
      for (let i = 0; i < piPoints.length - 1; i++) {
        const p1 = piPoints[i];
        const p2 = piPoints[i+1];
        const dist = Math.hypot(p2[0]-p1[0], p2[1]-p1[1]);
        const steps = Math.max(10, dist);
        for (let j = 0; j < steps; j++) {
          points.push({
            re: cx + (p1[0] + (p2[0]-p1[0]) * (j/steps)) * s,
            im: cy + (p1[1] + (p2[1]-p1[1]) * (j/steps)) * s
          });
        }
      }
    }
    
    stateRef.current.drawing = points;
    processDrawing();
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
            Ряды Фурье
          </h1>
          <p className="text-sm text-neutral-400">
            Нарисуйте любую непрерывную линию на холсте. Математика разложит её на сумму вращающихся кругов (эпициклов).
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <label className="text-sm font-medium text-neutral-300">Готовые фигуры</label>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => loadPreset('heart')} className="p-2 rounded-lg text-sm bg-neutral-950 border border-neutral-800 text-neutral-400 hover:bg-neutral-800 transition-colors">Сердце</button>
            <button onClick={() => loadPreset('square')} className="p-2 rounded-lg text-sm bg-neutral-950 border border-neutral-800 text-neutral-400 hover:bg-neutral-800 transition-colors">Квадрат</button>
            <button onClick={() => loadPreset('pi')} className="p-2 rounded-lg text-sm bg-neutral-950 border border-neutral-800 text-neutral-400 hover:bg-neutral-800 transition-colors">Символ Pi</button>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Количество кругов</label>
              <span className="text-sm text-neutral-500">{epicycleCount}</span>
            </div>
            <input 
              type="range" min="1" max="300" 
              value={epicycleCount} 
              onChange={(e) => setEpicycleCount(Number(e.target.value))} 
              className="w-full accent-purple-500" 
            />
            <p className="text-xs text-neutral-500">Чем больше кругов, тем точнее рисунок.</p>
          </div>
        </div>

        <div className="mt-auto flex flex-col gap-3">
          {isPlaying ? (
            <button onClick={() => setIsPlaying(false)} className="flex items-center justify-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-white px-4 py-3 rounded-xl font-medium transition-colors border border-neutral-700">
              <Pause className="w-5 h-5" /> Пауза
            </button>
          ) : stateRef.current.fourier.length > 0 ? (
            <button onClick={() => setIsPlaying(true)} className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-4 py-3 rounded-xl font-medium transition-colors">
              <Play className="w-5 h-5" /> Продолжить
            </button>
          ) : null}
          
          <button onClick={reset} className="flex items-center justify-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-white px-4 py-3 rounded-xl font-medium transition-colors border border-neutral-700">
            <RotateCcw className="w-5 h-5" /> Очистить и нарисовать
          </button>
        </div>
      </div>

      <div ref={containerRef} className="flex-1 relative bg-[#0a0a0a] min-h-[50vh] md:min-h-0 touch-none">
        <canvas 
          ref={canvasRef} 
          className={`absolute inset-0 w-full h-full ${!isPlaying ? 'cursor-crosshair' : 'cursor-default'}`}
          onMouseDown={handlePointerDown}
          onMouseMove={handlePointerMove}
          onMouseUp={handlePointerUp}
          onMouseLeave={handlePointerUp}
          onTouchStart={handlePointerDown}
          onTouchMove={handlePointerMove}
          onTouchEnd={handlePointerUp}
          onTouchCancel={handlePointerUp}
        />
        {!isPlaying && stateRef.current.drawing.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-neutral-900/80 backdrop-blur-sm border border-neutral-800 p-6 rounded-2xl text-center max-w-sm">
              <PenTool className="w-12 h-12 text-purple-500 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-white mb-2">Нарисуйте что-нибудь</h3>
              <p className="text-sm text-neutral-400">
                Зажмите левую кнопку мыши и нарисуйте любую непрерывную фигуру на этом холсте.
              </p>
            </div>
          </div>
        )}
        <div className="absolute bottom-6 right-6 left-6 bg-neutral-900/80 backdrop-blur-sm border border-neutral-800 p-4 rounded-xl text-sm text-neutral-400 pointer-events-none flex flex-col items-center justify-center shadow-lg">
          <p className="mb-2 text-neutral-300 font-medium">Дискретное преобразование Фурье (DFT)</p>
          <div className="font-serif text-lg tracking-wider text-purple-400 flex items-center gap-2">
            <span>X<sub>k</sub></span>
            <span>=</span>
            <span className="text-3xl leading-none font-light">∑</span>
            <div className="flex flex-col text-[10px] leading-none justify-center -ml-1 mr-1 text-purple-300">
              <span>N-1</span>
              <span className="mt-5">n=0</span>
            </div>
            <span>x<sub>n</sub> · e<sup>-i · 2πkn / N</sup></span>
          </div>
          <p className="mt-2 text-xs text-neutral-500 text-center max-w-lg">
            Любая сложная замкнутая линия может быть представлена как сумма вращающихся окружностей (эпициклов) с разными радиусами и скоростями.
          </p>
        </div>
      </div>
    </div>
  );
}
