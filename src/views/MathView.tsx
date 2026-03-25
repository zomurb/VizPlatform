import React, { useState } from 'react';
import { mathData, MathSimData } from '../data/mathData';
import Grapher3D from '../components/math/Grapher3D';
import FourierEpicycles from '../components/math/FourierEpicycles';
import { Activity, Sparkles, ChevronRight } from 'lucide-react';
import Footer from '../components/Footer';

export default function MathView() {
  const [activeSim, setActiveSim] = useState<string | null>(null);

  if (activeSim === 'grapher3d') {
    return <Grapher3D onBack={() => setActiveSim(null)} />;
  }
  if (activeSim === 'fourier') {
    return <FourierEpicycles onBack={() => setActiveSim(null)} />;
  }

  return (
    <div className="flex flex-col h-full w-full bg-neutral-950 text-neutral-50 overflow-y-auto p-4 sm:p-10">
      <div className="max-w-6xl mx-auto w-full flex flex-col min-h-full">
        <div className="flex-1">
          <header className="mb-8 sm:mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4 flex items-center gap-3">
            <Activity className="w-8 h-8 sm:w-10 sm:h-10 text-blue-500" />
            Высшая Математика
          </h1>
          <p className="text-base sm:text-xl text-neutral-400 max-w-2xl">
            Визуализация сложных математических концепций. От трехмерных графиков до рядов Фурье.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.values(mathData).map((sim: MathSimData) => (
            <button
              key={sim.id}
              onClick={() => setActiveSim(sim.id)}
              className="group relative bg-neutral-900 border border-neutral-800 rounded-2xl p-6 text-left hover:border-blue-500/50 transition-all duration-300 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold tracking-wider text-blue-500 uppercase">
                    {sim.category}
                  </span>
                  {sim.id === 'fourier' && (
                    <span className="flex items-center gap-1 text-xs font-medium text-purple-400 bg-purple-400/10 px-2 py-1 rounded-full">
                      <Sparkles className="w-3 h-3" /> WOW
                    </span>
                  )}
                </div>
                
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">
                  {sim.name}
                </h3>
                
                <p className="text-sm text-neutral-400 mb-6 line-clamp-3">
                  {sim.description}
                </p>
                
                <div className="flex items-center text-sm font-medium text-neutral-300 group-hover:text-white transition-colors">
                  Запустить <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </button>
          ))}
        </div>
        </div>
        <Footer />
      </div>
    </div>
  );
}
