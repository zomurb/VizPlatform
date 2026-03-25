import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Settings2, ChevronLeft } from 'lucide-react';

export default function DoublePendulum({ onBack }: { onBack: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Physics parameters
  const [l1, setL1] = useState(150);
  const [l2, setL2] = useState(150);
  const [m1, setM1] = useState(20);
  const [m2, setM2] = useState(20);
  const [g, setG] = useState(1);
  const [trailLength, setTrailLength] = useState(300);

  // State refs for animation loop to avoid dependency issues
  const stateRef = useRef({
    theta1: Math.PI / 2,
    theta2: Math.PI / 2,
    omega1: 0,
    omega2: 0,
    trail: [] as {x: number, y: number}[],
    cx: 0,
    cy: 0
  });

  const animationRef = useRef<number>(0);

  const resetSimulation = () => {
    stateRef.current = {
      ...stateRef.current,
      theta1: Math.PI / 2 + (Math.random() * 0.1 - 0.05), // slight random offset
      theta2: Math.PI / 2 + (Math.random() * 0.1 - 0.05),
      omega1: 0,
      omega2: 0,
      trail: []
    };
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
      stateRef.current.cx = canvas.width / 2;
      stateRef.current.cy = canvas.height / 3;
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const render = () => {
      // Clear canvas with slight fade for motion blur effect on the pendulum itself
      ctx.fillStyle = '#0a0a0a'; // neutral-950
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const state = stateRef.current;
      const { cx, cy } = state;

      // Physics calculations (Runge-Kutta 4 would be better, but Euler is okay for visual demo with small time step)
      // We do multiple small steps per frame for stability
      const timeSteps = 5;
      const dt = 0.1;

      for (let i = 0; i < timeSteps; i++) {
        const { theta1, theta2, omega1, omega2 } = state;

        const num1 = -g * (2 * m1 + m2) * Math.sin(theta1);
        const num2 = -m2 * g * Math.sin(theta1 - 2 * theta2);
        const num3 = -2 * Math.sin(theta1 - theta2) * m2;
        const num4 = omega2 * omega2 * l2 + omega1 * omega1 * l1 * Math.cos(theta1 - theta2);
        const den = l1 * (2 * m1 + m2 - m2 * Math.cos(2 * theta1 - 2 * theta2));
        const alpha1 = (num1 + num2 + num3 * num4) / den;

        const num1_2 = 2 * Math.sin(theta1 - theta2);
        const num2_2 = (omega1 * omega1 * l1 * (m1 + m2));
        const num3_2 = g * (m1 + m2) * Math.cos(theta1);
        const num4_2 = omega2 * omega2 * l2 * m2 * Math.cos(theta1 - theta2);
        const den_2 = l2 * (2 * m1 + m2 - m2 * Math.cos(2 * theta1 - 2 * theta2));
        const alpha2 = (num1_2 * (num2_2 + num3_2 + num4_2)) / den_2;

        state.omega1 += alpha1 * dt;
        state.omega2 += alpha2 * dt;
        state.theta1 += state.omega1 * dt;
        state.theta2 += state.omega2 * dt;

        // Damping (friction)
        state.omega1 *= 0.999;
        state.omega2 *= 0.999;
      }

      // Calculate positions
      const x1 = cx + l1 * Math.sin(state.theta1);
      const y1 = cy + l1 * Math.cos(state.theta1);
      
      const x2 = x1 + l2 * Math.sin(state.theta2);
      const y2 = y1 + l2 * Math.cos(state.theta2);

      // Update trail
      state.trail.push({ x: x2, y: y2 });
      if (state.trail.length > trailLength) {
        state.trail.shift();
      }

      // Draw trail
      if (state.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(state.trail[0].x, state.trail[0].y);
        for (let i = 1; i < state.trail.length; i++) {
          ctx.lineTo(state.trail[i].x, state.trail[i].y);
        }
        
        // Gradient for trail
        const gradient = ctx.createLinearGradient(
          state.trail[0].x, state.trail[0].y, 
          state.trail[state.trail.length - 1].x, state.trail[state.trail.length - 1].y
        );
        gradient.addColorStop(0, 'rgba(59, 130, 246, 0)'); // blue-500 transparent
        gradient.addColorStop(1, 'rgba(168, 85, 247, 0.8)'); // purple-500

        ctx.strokeStyle = gradient;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
      }

      // Draw arms
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = '#525252'; // neutral-600
      ctx.lineWidth = 4;
      ctx.stroke();

      // Draw bobs
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, 2 * Math.PI);
      ctx.fillStyle = '#a3a3a3'; // neutral-400
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x1, y1, m1 * 0.8, 0, 2 * Math.PI);
      ctx.fillStyle = '#3b82f6'; // blue-500
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x2, y2, m2 * 0.8, 0, 2 * Math.PI);
      ctx.fillStyle = '#a855f7'; // purple-500
      ctx.fill();

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [l1, l2, m1, m2, g, trailLength]);

  return (
    <div className="flex flex-col md:flex-row h-full w-full bg-neutral-950 text-neutral-50">
      {/* Controls Sidebar */}
      <div className="w-full md:w-80 h-1/2 md:h-full bg-neutral-900 border-b md:border-b-0 md:border-r border-neutral-800 p-4 md:p-6 flex flex-col gap-6 md:gap-8 overflow-y-auto z-10 shadow-2xl shrink-0">
        <div>
          <button onClick={onBack} className="flex items-center gap-2 text-neutral-400 hover:text-white mb-4 md:mb-6 transition-colors">
            <ChevronLeft className="w-5 h-5" /> Назад
          </button>
          <h1 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
            <Settings2 className="w-6 h-6 text-purple-500" />
            Двойной маятник
          </h1>
          <p className="text-sm text-neutral-400">
            Классический пример хаотической системы. Даже малейшее изменение начальных условий приводит к совершенно разным траекториям.
          </p>
        </div>

        <div className="flex flex-col gap-6">
          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Длина стержня 1</label>
              <span className="text-sm text-neutral-500">{l1}</span>
            </div>
            <input 
              type="range" min="50" max="250" value={l1} 
              onChange={(e) => { setL1(Number(e.target.value)); resetSimulation(); }}
              className="w-full accent-blue-500"
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Длина стержня 2</label>
              <span className="text-sm text-neutral-500">{l2}</span>
            </div>
            <input 
              type="range" min="50" max="250" value={l2} 
              onChange={(e) => { setL2(Number(e.target.value)); resetSimulation(); }}
              className="w-full accent-purple-500"
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Масса груза 1</label>
              <span className="text-sm text-neutral-500">{m1}</span>
            </div>
            <input 
              type="range" min="5" max="40" value={m1} 
              onChange={(e) => setM1(Number(e.target.value))}
              className="w-full accent-blue-500"
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Масса груза 2</label>
              <span className="text-sm text-neutral-500">{m2}</span>
            </div>
            <input 
              type="range" min="5" max="40" value={m2} 
              onChange={(e) => setM2(Number(e.target.value))}
              className="w-full accent-purple-500"
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Гравитация</label>
              <span className="text-sm text-neutral-500">{g.toFixed(1)}</span>
            </div>
            <input 
              type="range" min="0.1" max="3" step="0.1" value={g} 
              onChange={(e) => setG(Number(e.target.value))}
              className="w-full accent-neutral-400"
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Длина следа</label>
              <span className="text-sm text-neutral-500">{trailLength}</span>
            </div>
            <input 
              type="range" min="0" max="1000" step="50" value={trailLength} 
              onChange={(e) => setTrailLength(Number(e.target.value))}
              className="w-full accent-neutral-400"
            />
          </div>
        </div>

        <button
          onClick={resetSimulation}
          className="mt-auto flex items-center justify-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-white px-4 py-3 rounded-xl font-medium transition-colors border border-neutral-700"
        >
          <RotateCcw className="w-5 h-5" />
          Сбросить позицию
        </button>
      </div>

      {/* Canvas Area */}
      <div ref={containerRef} className="flex-1 relative bg-[#0a0a0a] min-h-[50vh] md:min-h-0 touch-none">
        <canvas 
          ref={canvasRef} 
          className="absolute inset-0 w-full h-full cursor-crosshair"
          onClick={resetSimulation}
          onTouchStart={resetSimulation}
        />
        
        <div className="absolute bottom-6 right-6 bg-neutral-900/80 backdrop-blur-sm border border-neutral-800 p-4 rounded-xl text-sm text-neutral-400 pointer-events-none">
          <p>Кликните по экрану, чтобы перезапустить маятник</p>
        </div>
      </div>
    </div>
  );
}
