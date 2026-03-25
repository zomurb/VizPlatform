import React, { useState } from 'react';
import { algorithmsData, AlgorithmData } from '../data/algorithmsData';
import SortingVisualizer from '../components/SortingVisualizer';
import PathfindingVisualizer from '../components/PathfindingVisualizer';
import { ArrowRight, BarChart2, Route } from 'lucide-react';
import Footer from '../components/Footer';

export default function AlgorithmsView() {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<AlgorithmData | null>(null);

  if (selectedAlgorithm) {
    if (selectedAlgorithm.type === 'sorting') {
      return (
        <SortingVisualizer 
          algorithm={selectedAlgorithm} 
          onBack={() => setSelectedAlgorithm(null)} 
        />
      );
    } else if (selectedAlgorithm.type === 'pathfinding') {
      return (
        <PathfindingVisualizer 
          algorithm={selectedAlgorithm} 
          onBack={() => setSelectedAlgorithm(null)} 
        />
      );
    }
  }

  return (
    <div className="flex flex-col h-full w-full bg-neutral-950 text-neutral-50 overflow-y-auto p-4 sm:p-10">
      <div className="max-w-6xl mx-auto w-full flex flex-col min-h-full">
        <div className="flex-1">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-4">Алгоритмы</h1>
        <p className="text-base sm:text-lg text-neutral-400 mb-8 sm:mb-12 max-w-3xl">
          Изучайте классические алгоритмы с помощью интерактивных визуализаций. 
          Посмотрите, как они работают шаг за шагом, и изучите примеры кода на популярных языках программирования.
        </p>

        <div className="mb-8 sm:mb-12">
          <h2 className="text-xl sm:text-2xl font-semibold text-white mb-4 sm:mb-6 flex items-center gap-2">
            <Route className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" />
            Поиск пути на графах
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Object.values(algorithmsData).filter(a => a.type === 'pathfinding').map((algo) => (
              <div 
                key={algo.id}
                onClick={() => setSelectedAlgorithm(algo)}
                className="group relative bg-neutral-900 border border-neutral-800 rounded-2xl p-6 hover:border-blue-500/50 hover:shadow-2xl hover:shadow-blue-500/10 transition-all cursor-pointer overflow-hidden flex flex-col h-full"
              >
                <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Route className="w-24 h-24 text-blue-500" />
                </div>
                
                <div className="relative z-10 flex flex-col h-full">
                  <h3 className="text-xl font-semibold text-white mb-3">{algo.name}</h3>
                  <p className="text-sm text-neutral-400 mb-6 flex-1 line-clamp-3">
                    {algo.description}
                  </p>
                  
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-neutral-800/50">
                    <div className="flex gap-3">
                      <span className="text-xs font-mono bg-neutral-950 px-2 py-1 rounded text-blue-400 border border-neutral-800">
                        {algo.timeComplexity}
                      </span>
                      <span className="text-xs font-mono bg-neutral-950 px-2 py-1 rounded text-green-400 border border-neutral-800">
                        {algo.spaceComplexity}
                      </span>
                    </div>
                    <ArrowRight className="w-5 h-5 text-neutral-500 group-hover:text-blue-400 transition-colors transform group-hover:translate-x-1" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-white mb-4 sm:mb-6 flex items-center gap-2">
            <BarChart2 className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" />
            Сортировка массивов
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Object.values(algorithmsData).filter(a => a.type === 'sorting').map((algo) => (
              <div 
                key={algo.id}
                onClick={() => setSelectedAlgorithm(algo)}
                className="group relative bg-neutral-900 border border-neutral-800 rounded-2xl p-6 hover:border-blue-500/50 hover:shadow-2xl hover:shadow-blue-500/10 transition-all cursor-pointer overflow-hidden flex flex-col h-full"
              >
                <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                  <BarChart2 className="w-24 h-24 text-blue-500" />
                </div>
                
                <div className="relative z-10 flex flex-col h-full">
                  <h3 className="text-xl font-semibold text-white mb-3">{algo.name}</h3>
                  <p className="text-sm text-neutral-400 mb-6 flex-1 line-clamp-3">
                    {algo.description}
                  </p>
                  
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-neutral-800/50">
                    <div className="flex gap-3">
                      <span className="text-xs font-mono bg-neutral-950 px-2 py-1 rounded text-blue-400 border border-neutral-800">
                        {algo.timeComplexity}
                      </span>
                      <span className="text-xs font-mono bg-neutral-950 px-2 py-1 rounded text-green-400 border border-neutral-800">
                        {algo.spaceComplexity}
                      </span>
                    </div>
                    <ArrowRight className="w-5 h-5 text-neutral-500 group-hover:text-blue-400 transition-colors transform group-hover:translate-x-1" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        </div>
        <Footer />
      </div>
    </div>
  );
}
