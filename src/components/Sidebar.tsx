import React from 'react';
import { Settings2, Activity, Box, Play, Pause, SlidersHorizontal, Palette, Layers, Grid3X3, Sparkles, ChevronLeft } from 'lucide-react';
import { cn } from '../lib/utils';

interface SidebarProps {
  onBack: () => void;
  mode: 'explicit' | 'parametric';
  setMode: (m: 'explicit' | 'parametric') => void;
  formula: string;
  setFormula: (f: string) => void;
  formulaX: string;
  setFormulaX: (f: string) => void;
  formulaY: string;
  setFormulaY: (f: string) => void;
  formulaZ: string;
  setFormulaZ: (f: string) => void;
  params: { a: number; b: number; c: number };
  setParams: (p: { a: number; b: number; c: number }) => void;
  color: string;
  setColor: (c: string) => void;
  colormap: 'solid' | 'rainbow' | 'hot' | 'plasma';
  setColormap: (c: 'solid' | 'rainbow' | 'hot' | 'plasma') => void;
  wireframe: boolean;
  setWireframe: (w: boolean) => void;
  bloom: boolean;
  setBloom: (b: boolean) => void;
  showAxes: boolean;
  setShowAxes: (a: boolean) => void;
  resolution: number;
  setResolution: (r: number) => void;
  speed: number;
  setSpeed: (s: number) => void;
  zScale: number;
  setZScale: (z: number) => void;
  error: string | null;
}

const EXPLICIT_PRESETS = [
  { name: 'Рябь', formula: 'sin(sqrt(x^2 + y^2) - t * 3) * a' },
  { name: 'Интерференция', formula: 'a * sin(sqrt((x-c)^2+y^2)-t*b) + a * sin(sqrt((x+c)^2+y^2)-t*b)' },
  { name: 'Седло', formula: '(x^2 - y^2) / c * sin(t * a)' },
  { name: 'Волны', formula: 'a * sin(x/b + t) + a * cos(y/b + t)' },
  { name: 'Пульс', formula: 'a * exp(-(x^2 + y^2) / c) * cos(t * b)' },
];

const PARAMETRIC_PRESETS = [
  { name: 'Сфера', x: 'c * sin(u) * cos(v)', y: 'c * sin(u) * sin(v)', z: 'c * cos(u)' },
  { name: 'Тор', x: '(c + a * cos(v)) * cos(u)', y: '(c + a * cos(v)) * sin(u)', z: 'a * sin(v)' },
  { name: 'Мёбиус', x: '(c + (v/2) * cos(u/2)) * cos(u)', y: '(c + (v/2) * cos(u/2)) * sin(u)', z: '(v/2) * sin(u/2)' },
  { name: 'Спираль', x: 'v * cos(u * a)', y: 'v * sin(u * a)', z: 'u * b' },
  { name: 'Раковина', x: 'v * cos(u) * exp(-u/c)', y: 'v * sin(u) * exp(-u/c)', z: 'a * exp(-u/c)' },
];

const COLORS = ['#3b82f6', '#ec4899', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#ffffff'];
const COLORMAPS = [
  { id: 'solid', name: 'Сплошной' },
  { id: 'rainbow', name: 'Радуга' },
  { id: 'hot', name: 'Огонь' },
  { id: 'plasma', name: 'Плазма' },
] as const;

export default function Sidebar({
  onBack,
  mode, setMode,
  formula, setFormula,
  formulaX, setFormulaX,
  formulaY, setFormulaY,
  formulaZ, setFormulaZ,
  params, setParams,
  color, setColor,
  colormap, setColormap,
  wireframe, setWireframe,
  bloom, setBloom,
  showAxes, setShowAxes,
  resolution, setResolution,
  speed, setSpeed,
  zScale, setZScale,
  error,
}: SidebarProps) {
  return (
    <aside className="w-full md:w-80 h-1/2 md:h-full bg-neutral-900/95 backdrop-blur-xl border-b md:border-b-0 md:border-r border-neutral-800 p-4 md:p-6 flex flex-col gap-6 md:gap-8 overflow-y-auto z-10 shadow-2xl shrink-0">
      <div>
        <button onClick={onBack} className="flex items-center gap-2 text-neutral-400 hover:text-white mb-4 md:mb-6 transition-colors">
          <ChevronLeft className="w-5 h-5" /> Назад
        </button>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <Activity className="w-6 h-6 text-blue-500" />
          MathViz 3D
        </h1>
        <p className="text-sm text-neutral-400 mt-2">
          Визуализация математических функций в реальном времени.
        </p>
      </div>

      <div className="flex bg-neutral-950 rounded-lg p-1 border border-neutral-800">
        <button
          onClick={() => setMode('explicit')}
          className={cn(
            "flex-1 text-xs font-medium py-2 rounded-md transition-colors",
            mode === 'explicit' ? "bg-neutral-800 text-white" : "text-neutral-400 hover:text-neutral-200"
          )}
        >
          z = f(x, y)
        </button>
        <button
          onClick={() => setMode('parametric')}
          className={cn(
            "flex-1 text-xs font-medium py-2 rounded-md transition-colors",
            mode === 'parametric' ? "bg-neutral-800 text-white" : "text-neutral-400 hover:text-neutral-200"
          )}
        >
          Параметрическая
        </button>
      </div>

      <div className="flex flex-col gap-3">
        <label className="text-sm font-medium text-neutral-300 flex items-center gap-2">
          <Box className="w-4 h-4" />
          {mode === 'explicit' ? 'Формула z(x, y, t)' : 'Формулы (u, v, t)'}
        </label>
        
        {mode === 'explicit' ? (
          <textarea
            value={formula}
            onChange={(e) => setFormula(e.target.value)}
            className={cn(
              "w-full bg-neutral-950 border rounded-lg p-3 font-mono text-sm focus:outline-none focus:ring-1 resize-none transition-colors",
              error ? "border-red-500/50 focus:border-red-500 focus:ring-red-500 text-red-200" : "border-neutral-800 focus:border-blue-500 focus:ring-blue-500 text-neutral-200"
            )}
            rows={3}
            spellCheck={false}
          />
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="text-neutral-400 font-mono text-sm">x=</span>
              <input type="text" value={formulaX} onChange={(e) => setFormulaX(e.target.value)} className="flex-1 bg-neutral-950 border border-neutral-800 rounded-md p-2 font-mono text-sm text-neutral-200 focus:border-blue-500 focus:outline-none" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-neutral-400 font-mono text-sm">y=</span>
              <input type="text" value={formulaY} onChange={(e) => setFormulaY(e.target.value)} className="flex-1 bg-neutral-950 border border-neutral-800 rounded-md p-2 font-mono text-sm text-neutral-200 focus:border-blue-500 focus:outline-none" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-neutral-400 font-mono text-sm">z=</span>
              <input type="text" value={formulaZ} onChange={(e) => setFormulaZ(e.target.value)} className="flex-1 bg-neutral-950 border border-neutral-800 rounded-md p-2 font-mono text-sm text-neutral-200 focus:border-blue-500 focus:outline-none" />
            </div>
          </div>
        )}
        {error && (
          <p className="text-xs text-red-400 font-medium bg-red-500/10 p-2 rounded border border-red-500/20">
            {error}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="text-sm font-medium text-neutral-300 flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4" />
          Переменные
        </h2>
        <div className="flex flex-col gap-3">
          {(['a', 'b', 'c'] as const).map((key) => (
            <div key={key} className="flex flex-col gap-1">
              <div className="flex justify-between">
                <label className="text-xs text-neutral-400 font-mono">{key}</label>
                <span className="text-xs text-neutral-500">{params[key].toFixed(1)}</span>
              </div>
              <input
                type="range"
                min="-5"
                max="5"
                step="0.1"
                value={params[key]}
                onChange={(e) => setParams({ ...params, [key]: Number(e.target.value) })}
                className="w-full accent-blue-500"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <label className="text-sm font-medium text-neutral-300">Пресеты</label>
        <div className="flex flex-wrap gap-2">
          {(mode === 'explicit' ? EXPLICIT_PRESETS : PARAMETRIC_PRESETS).map((preset) => (
            <button
              key={preset.name}
              onClick={() => {
                if (mode === 'explicit') {
                  setFormula((preset as any).formula);
                } else {
                  setFormulaX((preset as any).x);
                  setFormulaY((preset as any).y);
                  setFormulaZ((preset as any).z);
                }
              }}
              className="px-3 py-1.5 text-xs font-medium bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-full transition-colors border border-neutral-700 hover:border-neutral-600"
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      <hr className="border-neutral-800" />

      <div className="flex flex-col gap-6">
        <h2 className="text-sm font-medium text-neutral-300 flex items-center gap-2">
          <Palette className="w-4 h-4" />
          Внешний вид
        </h2>

        <div className="flex flex-col gap-3">
          <label className="text-xs text-neutral-400">Цветовая схема (Colormap)</label>
          <div className="grid grid-cols-2 gap-2">
            {COLORMAPS.map((c) => (
              <button
                key={c.id}
                onClick={() => setColormap(c.id)}
                className={cn(
                  "text-xs py-1.5 rounded border transition-colors",
                  colormap === c.id ? "bg-blue-500/20 border-blue-500 text-blue-400" : "bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-600"
                )}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {colormap === 'solid' && (
          <div className="flex flex-col gap-3">
            <div className="flex justify-between">
              <label className="text-xs text-neutral-400">Цвет материала</label>
            </div>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={cn(
                    "w-6 h-6 rounded-full border-2 transition-transform",
                    color === c ? "border-white scale-110" : "border-transparent hover:scale-110"
                  )}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <label className="text-xs text-neutral-400 flex items-center gap-2"><Grid3X3 className="w-3 h-3" /> Сетка (Wireframe)</label>
            <button
              onClick={() => setWireframe(!wireframe)}
              className={cn("w-10 h-5 rounded-full transition-colors relative", wireframe ? "bg-blue-500" : "bg-neutral-700")}
            >
              <div className={cn("w-3 h-3 bg-white rounded-full absolute top-1 transition-transform", wireframe ? "translate-x-6" : "translate-x-1")} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <label className="text-xs text-neutral-400 flex items-center gap-2"><Sparkles className="w-3 h-3" /> Свечение (Bloom)</label>
            <button
              onClick={() => setBloom(!bloom)}
              className={cn("w-10 h-5 rounded-full transition-colors relative", bloom ? "bg-blue-500" : "bg-neutral-700")}
            >
              <div className={cn("w-3 h-3 bg-white rounded-full absolute top-1 transition-transform", bloom ? "translate-x-6" : "translate-x-1")} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <label className="text-xs text-neutral-400 flex items-center gap-2"><Layers className="w-3 h-3" /> Оси координат</label>
            <button
              onClick={() => setShowAxes(!showAxes)}
              className={cn("w-10 h-5 rounded-full transition-colors relative", showAxes ? "bg-blue-500" : "bg-neutral-700")}
            >
              <div className={cn("w-3 h-3 bg-white rounded-full absolute top-1 transition-transform", showAxes ? "translate-x-6" : "translate-x-1")} />
            </button>
          </div>
        </div>

        <hr className="border-neutral-800" />

        <h2 className="text-sm font-medium text-neutral-300 flex items-center gap-2">
          <Settings2 className="w-4 h-4" />
          Настройки
        </h2>

        <div className="flex flex-col gap-2">
          <div className="flex justify-between">
            <label className="text-xs text-neutral-400">Детализация (Сетка)</label>
            <span className="text-xs text-neutral-500">{resolution}x{resolution}</span>
          </div>
          <input
            type="range"
            min="10"
            max="100"
            value={resolution}
            onChange={(e) => setResolution(Number(e.target.value))}
            className="w-full accent-blue-500"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex justify-between">
            <label className="text-xs text-neutral-400">Скорость анимации (t)</label>
            <span className="text-xs text-neutral-500">{speed.toFixed(1)}x</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSpeed(speed === 0 ? 1 : 0)}
              className="p-1.5 bg-neutral-800 hover:bg-neutral-700 rounded-md text-neutral-300 transition-colors"
            >
              {speed === 0 ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min="0"
              max="5"
              step="0.1"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="flex-1 accent-blue-500"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex justify-between">
            <label className="text-xs text-neutral-400">Масштаб по оси Z</label>
            <span className="text-xs text-neutral-500">{zScale.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min="0.1"
            max="5"
            step="0.1"
            value={zScale}
            onChange={(e) => setZScale(Number(e.target.value))}
            className="w-full accent-blue-500"
          />
        </div>
      </div>
    </aside>
  );
}
