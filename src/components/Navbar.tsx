import React from 'react';
import { Activity, Binary, FunctionSquare, Atom } from 'lucide-react';
import { cn } from '../lib/utils';

interface NavbarProps {
  view: 'math' | 'algorithms' | 'physics';
  setView: (v: 'math' | 'algorithms' | 'physics') => void;
}

export default function Navbar({ view, setView }: NavbarProps) {
  return (
    <nav className="h-auto sm:h-14 py-3 sm:py-0 w-full bg-neutral-900/95 backdrop-blur-xl border-b border-neutral-800 flex flex-col sm:flex-row items-center px-4 sm:px-6 justify-between z-50 gap-3 sm:gap-0">
      <div className="flex items-center gap-2 w-full sm:w-auto justify-center sm:justify-start">
        <Activity className="w-6 h-6 text-blue-500" />
        <span className="text-lg font-bold tracking-tight text-white">VizPlatform</span>
      </div>
      
      <div className="flex bg-neutral-950 rounded-lg p-1 border border-neutral-800 w-full sm:w-auto overflow-x-auto no-scrollbar">
        <button
          onClick={() => setView('math')}
          className={cn(
            "flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-4 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap",
            view === 'math' ? "bg-neutral-800 text-white" : "text-neutral-400 hover:text-neutral-200"
          )}
        >
          <FunctionSquare className="w-4 h-4 hidden sm:block" />
          Математика 3D
        </button>
        <button
          onClick={() => setView('algorithms')}
          className={cn(
            "flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-4 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap",
            view === 'algorithms' ? "bg-neutral-800 text-white" : "text-neutral-400 hover:text-neutral-200"
          )}
        >
          <Binary className="w-4 h-4 hidden sm:block" />
          Алгоритмы
        </button>
        <button
          onClick={() => setView('physics')}
          className={cn(
            "flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-4 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap",
            view === 'physics' ? "bg-neutral-800 text-white" : "text-neutral-400 hover:text-neutral-200"
          )}
        >
          <Atom className="w-4 h-4 hidden sm:block" />
          Физика
        </button>
      </div>
    </nav>
  );
}
