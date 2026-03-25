import React, { useState } from 'react';
import Navbar from './components/Navbar';
import MathView from './views/MathView';
import AlgorithmsView from './views/AlgorithmsView';
import PhysicsView from './views/PhysicsView';

export default function App() {
  const [view, setView] = useState<'math' | 'algorithms' | 'physics'>('math');

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-neutral-950 text-neutral-50 overflow-hidden font-sans">
      <Navbar view={view} setView={setView} />
      <div className="flex-1 relative overflow-hidden">
        {view === 'math' && <MathView />}
        {view === 'algorithms' && <AlgorithmsView />}
        {view === 'physics' && <PhysicsView />}
      </div>
    </div>
  );
}
