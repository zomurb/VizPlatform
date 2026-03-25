import React, { useState } from 'react';
import { physicsData, PhysicsSimData } from '../data/physicsData';
import DoublePendulum from '../components/physics/DoublePendulum';
import NBodyGravity from '../components/physics/NBodyGravity';
import IdealGas from '../components/physics/IdealGas';
import ElectricFields from '../components/physics/ElectricFields';
import Optics from '../components/physics/Optics';
import FluidDynamics from '../components/physics/FluidDynamics';
import DopplerEffect from '../components/physics/DopplerEffect';
import WaveInterference from '../components/physics/WaveInterference';
import Ballistics from '../components/physics/Ballistics';
import { ArrowRight, Atom } from 'lucide-react';
import Footer from '../components/Footer';

export default function PhysicsView() {
  const [selectedSim, setSelectedSim] = useState<PhysicsSimData | null>(null);

  if (selectedSim) {
    if (selectedSim.id === 'pendulum') return <DoublePendulum onBack={() => setSelectedSim(null)} />;
    if (selectedSim.id === 'nbody') return <NBodyGravity onBack={() => setSelectedSim(null)} />;
    if (selectedSim.id === 'gas') return <IdealGas onBack={() => setSelectedSim(null)} />;
    if (selectedSim.id === 'electric') return <ElectricFields onBack={() => setSelectedSim(null)} />;
    if (selectedSim.id === 'optics') return <Optics onBack={() => setSelectedSim(null)} />;
    if (selectedSim.id === 'fluid') return <FluidDynamics onBack={() => setSelectedSim(null)} />;
    if (selectedSim.id === 'doppler') return <DopplerEffect onBack={() => setSelectedSim(null)} />;
    if (selectedSim.id === 'interference') return <WaveInterference onBack={() => setSelectedSim(null)} />;
    if (selectedSim.id === 'ballistics') return <Ballistics onBack={() => setSelectedSim(null)} />;
  }

  return (
    <div className="flex flex-col h-full w-full bg-neutral-950 text-neutral-50 overflow-y-auto p-4 sm:p-10">
      <div className="max-w-6xl mx-auto w-full flex flex-col min-h-full">
        <div className="flex-1">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-4">Физика</h1>
        <p className="text-base sm:text-lg text-neutral-400 mb-8 sm:mb-12 max-w-3xl">
          Интерактивные симуляции физических процессов. Исследуйте механику, термодинамику и орбитальные движения через наглядные эксперименты.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.values(physicsData).map((sim) => (
            <div
              key={sim.id}
              onClick={() => setSelectedSim(sim)}
              className="group relative bg-neutral-900 border border-neutral-800 rounded-2xl p-6 hover:border-purple-500/50 hover:shadow-2xl hover:shadow-purple-500/10 transition-all cursor-pointer overflow-hidden flex flex-col h-full"
            >
              <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                <Atom className="w-24 h-24 text-purple-500" />
              </div>

              <div className="relative z-10 flex flex-col h-full">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-500 mb-2">{sim.category}</span>
                <h3 className="text-xl font-semibold text-white mb-3">{sim.name}</h3>
                <p className="text-sm text-neutral-400 mb-6 flex-1 line-clamp-3">
                  {sim.description}
                </p>

                <div className="flex items-center justify-end mt-auto pt-4 border-t border-neutral-800/50">
                  <ArrowRight className="w-5 h-5 text-neutral-500 group-hover:text-purple-400 transition-colors transform group-hover:translate-x-1" />
                </div>
              </div>
            </div>
          ))}
        </div>
        </div>
        <Footer />
      </div>
    </div>
  );
}
