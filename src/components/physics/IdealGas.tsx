import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Settings2, ChevronLeft } from 'lucide-react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  mass: number;
}

export default function IdealGas({ onBack }: { onBack: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [temperature, setTemperature] = useState(300); // Kelvin
  const [volume, setVolume] = useState(100); // Percentage
  const [particleCount, setParticleCount] = useState(200);

  const stateRef = useRef({
    particles: [] as Particle[],
    pressure: 0,
    wallHits: 0,
    speeds: [] as number[],
  });

  const animationRef = useRef<number>(0);

  const initParticles = (width: number, height: number, count: number, temp: number) => {
    const p: Particle[] = [];
    const speed = Math.sqrt(temp) * 0.2;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      p.push({
        x: Math.random() * (width - 20) + 10,
        y: Math.random() * (height - 20) + 10,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 4,
        mass: 1
      });
    }
    stateRef.current.particles = p;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      initParticles(canvas.width * (volume / 100), canvas.height, particleCount, temperature);
    }
  }, [particleCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      initParticles(canvas.width * (volume / 100), canvas.height, particleCount, temperature);
    };
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // Pressure calculation interval
    const pressureInterval = setInterval(() => {
      stateRef.current.pressure = stateRef.current.wallHits;
      stateRef.current.wallHits = 0;
    }, 500);

    const render = () => {
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const currentWidth = canvas.width * (volume / 100);
      
      // Draw container
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, currentWidth, canvas.height);
      
      // Draw piston
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(currentWidth, 0, canvas.width - currentWidth, canvas.height);
      ctx.strokeStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(currentWidth, 0);
      ctx.lineTo(currentWidth, canvas.height);
      ctx.stroke();

      const particles = stateRef.current.particles;
      const targetSpeed = Math.sqrt(temperature) * 0.2;

      stateRef.current.speeds = [];

      // Physics step
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Thermostat effect: slowly adjust speed to match temperature
        const currentSpeed = Math.hypot(p.vx, p.vy);
        if (currentSpeed > 0) {
          const factor = 1 + (targetSpeed - currentSpeed) * 0.01;
          p.vx *= factor;
          p.vy *= factor;
        }

        p.x += p.vx;
        p.y += p.vy;

        // Wall collisions
        if (p.x - p.radius < 0) { p.x = p.radius; p.vx *= -1; stateRef.current.wallHits++; }
        if (p.x + p.radius > currentWidth) { p.x = currentWidth - p.radius; p.vx *= -1; stateRef.current.wallHits++; }
        if (p.y - p.radius < 0) { p.y = p.radius; p.vy *= -1; stateRef.current.wallHits++; }
        if (p.y + p.radius > canvas.height) { p.y = canvas.height - p.radius; p.vy *= -1; stateRef.current.wallHits++; }

        // Particle-Particle Collisions (Elastic)
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p2.x - p.x;
          const dy = p2.y - p.y;
          const distSq = dx * dx + dy * dy;
          const minDist = p.radius + p2.radius;

          if (distSq < minDist * minDist) {
            const dist = Math.sqrt(distSq);
            const nx = dx / dist;
            const ny = dy / dist;

            const dvx = p.vx - p2.vx;
            const dvy = p.vy - p2.vy;
            const velAlongNormal = dvx * nx + dvy * ny;

            if (velAlongNormal > 0) {
              const impulse = (2 * velAlongNormal) / (p.mass + p2.mass);
              p.vx -= impulse * p2.mass * nx;
              p.vy -= impulse * p2.mass * ny;
              p2.vx += impulse * p.mass * nx;
              p2.vy += impulse * p.mass * ny;

              // Positional correction to prevent sticking
              const overlap = minDist - dist;
              const correction = overlap / 2;
              p.x -= nx * correction;
              p.y -= ny * correction;
              p2.x += nx * correction;
              p2.y += ny * correction;
            }
          }
        }

        // Record speed for histogram
        const speed = Math.hypot(p.vx, p.vy);
        stateRef.current.speeds.push(speed);

        // Color based on speed (blue = slow, red = fast)
        const normalizedSpeed = Math.min(1, speed / (targetSpeed * 2.5));
        const hue = (1 - normalizedSpeed) * 240; // 240 is blue, 0 is red
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `hsl(${hue}, 100%, 60%)`;
        ctx.fill();
      }

      // Draw Maxwell-Boltzmann Histogram
      drawHistogram(ctx, canvas.width, canvas.height, stateRef.current.speeds, targetSpeed);

      animationRef.current = requestAnimationFrame(render);
    };

    const drawHistogram = (ctx: CanvasRenderingContext2D, w: number, h: number, speeds: number[], targetSpeed: number) => {
      const bins = 20;
      const maxSpeed = targetSpeed * 3;
      const histogram = new Array(bins).fill(0);
      
      speeds.forEach(s => {
        const bin = Math.min(bins - 1, Math.floor((s / maxSpeed) * bins));
        histogram[bin]++;
      });

      const maxCount = Math.max(...histogram, 1);
      const isMobile = w < 500;
      const graphW = isMobile ? 120 : 200;
      const graphH = isMobile ? 60 : 100;
      const graphX = w - graphW - 10;
      const graphY = 10;

      // Background
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(graphX, graphY, graphW, graphH);
      ctx.strokeStyle = '#333';
      ctx.strokeRect(graphX, graphY, graphW, graphH);

      // Title
      ctx.fillStyle = '#aaa';
      ctx.font = '10px sans-serif';
      ctx.fillText('Распределение скоростей', graphX + 5, graphY + 12);

      // Bars
      const barW = graphW / bins;
      for (let i = 0; i < bins; i++) {
        const barH = (histogram[i] / maxCount) * (graphH - 20);
        const hue = (1 - (i / bins)) * 240;
        ctx.fillStyle = `hsl(${hue}, 100%, 50%)`;
        ctx.fillRect(graphX + i * barW, graphY + graphH - barH, barW - 1, barH);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      clearInterval(pressureInterval);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [volume, temperature]);

  return (
    <div className="flex flex-col md:flex-row h-full w-full bg-neutral-950 text-neutral-50">
      <div className="w-full md:w-80 h-1/2 md:h-full bg-neutral-900 border-b md:border-b-0 md:border-r border-neutral-800 p-4 md:p-6 flex flex-col gap-6 md:gap-8 overflow-y-auto z-10 shadow-2xl shrink-0">
        <div>
          <button onClick={onBack} className="flex items-center gap-2 text-neutral-400 hover:text-white mb-4 md:mb-6 transition-colors">
            <ChevronLeft className="w-5 h-5" /> Назад
          </button>
          <h1 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
            <Settings2 className="w-6 h-6 text-purple-500" />
            Идеальный газ
          </h1>
          <p className="text-sm text-neutral-400">
            Наблюдайте за броуновским движением. Частицы сталкиваются друг с другом, обмениваясь энергией. График справа показывает распределение Максвелла.
          </p>
        </div>

        <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-4 flex flex-col items-center justify-center">
          <span className="text-neutral-400 text-sm mb-1">Давление (удары о стенки)</span>
          <span className="text-3xl font-mono text-blue-400">
            {stateRef.current.pressure}
          </span>
        </div>

        <div className="flex flex-col gap-6">
          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Температура</label>
              <span className="text-sm text-neutral-500">{temperature} K</span>
            </div>
            <input 
              type="range" min="50" max="1000" 
              value={temperature} 
              onChange={(e) => setTemperature(Number(e.target.value))} 
              className="w-full accent-red-500" 
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Объем</label>
              <span className="text-sm text-neutral-500">{volume}%</span>
            </div>
            <input 
              type="range" min="20" max="100" 
              value={volume} 
              onChange={(e) => setVolume(Number(e.target.value))} 
              className="w-full accent-blue-500" 
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-neutral-300">Количество молекул</label>
              <span className="text-sm text-neutral-500">{particleCount}</span>
            </div>
            <input 
              type="range" min="50" max="400" step="10"
              value={particleCount} 
              onChange={(e) => setParticleCount(Number(e.target.value))} 
              className="w-full accent-purple-500" 
            />
          </div>
        </div>
      </div>

      <div ref={containerRef} className="flex-1 relative bg-[#0a0a0a] min-h-[50vh] md:min-h-0">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      </div>
    </div>
  );
}
