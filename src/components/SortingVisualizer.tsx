import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, ChevronLeft, Volume2, VolumeX } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { AlgorithmData } from '../data/algorithmsData';
import { bubbleSort, insertionSort, selectionSort, quickSort, mergeSort, SortState } from '../utils/sortingAlgorithms';
import { cn } from '../lib/utils';

interface SortingVisualizerProps {
  algorithm: AlgorithmData;
  onBack: () => void;
}

const ARRAY_SIZE = 30;
const MIN_VAL = 10;
const MAX_VAL = 100;

function generateRandomArray(size: number) {
  return Array.from({ length: size }, () => Math.floor(Math.random() * (MAX_VAL - MIN_VAL + 1)) + MIN_VAL);
}

export default function SortingVisualizer({ algorithm, onBack }: SortingVisualizerProps) {
  const [array, setArray] = useState<number[]>([]);
  const [state, setState] = useState<SortState>({ array: [], comparing: [], swapping: [], sorted: [] });
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(50); // ms delay
  const [language, setLanguage] = useState<'cpp' | 'python' | 'javascript'>('cpp');
  const [soundEnabled, setSoundEnabled] = useState(true);
  
  const generatorRef = useRef<Generator<SortState, void, unknown> | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playNote = (val: number) => {
    if (!soundEnabled) return;
    
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    // Map value (MIN_VAL to MAX_VAL) to frequency (e.g., 200Hz to 1200Hz)
    const freq = 200 + ((val - MIN_VAL) / (MAX_VAL - MIN_VAL)) * 1000;
    
    osc.type = 'square'; // 8-bit style
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    
    // Envelope to avoid clicking and sound like 8-bit beep
    gainNode.gain.setValueAtTime(0.05, ctx.currentTime); 
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  };

  const initArray = () => {
    const newArr = generateRandomArray(ARRAY_SIZE);
    setArray(newArr);
    setState({ array: newArr, comparing: [], swapping: [], sorted: [] });
    setIsPlaying(false);
    generatorRef.current = null;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  };

  useEffect(() => {
    initArray();
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [algorithm]);

  const getGenerator = () => {
    switch (algorithm.id) {
      case 'bubble': return bubbleSort(state.array.length > 0 ? state.array : array);
      case 'insertion': return insertionSort(state.array.length > 0 ? state.array : array);
      case 'selection': return selectionSort(state.array.length > 0 ? state.array : array);
      case 'quick': return quickSort(state.array.length > 0 ? state.array : array);
      case 'merge': return mergeSort(state.array.length > 0 ? state.array : array);
      default: return bubbleSort(array);
    }
  };

  const step = () => {
    if (!generatorRef.current) {
      generatorRef.current = getGenerator();
    }
    const result = generatorRef.current.next();
    if (result.done) {
      setIsPlaying(false);
      return false;
    }
    if (result.value) {
      setState(result.value);
      
      // Play sound for active elements
      if (soundEnabled) {
        const activeIndices = result.value.swapping.length > 0 ? result.value.swapping : result.value.comparing;
        activeIndices.forEach(idx => {
          if (result.value && result.value.array[idx] !== undefined) {
            playNote(result.value.array[idx]);
          }
        });
      }
    }
    return true;
  };

  useEffect(() => {
    if (isPlaying) {
      timeoutRef.current = window.setTimeout(() => {
        const hasMore = step();
        if (!hasMore) setIsPlaying(false);
      }, speed);
    }
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [isPlaying, state, speed]);

  const handlePlayPause = () => {
    if (state.sorted.length === array.length) {
      // If already sorted, reset and play
      const newArr = generateRandomArray(ARRAY_SIZE);
      setArray(newArr);
      setState({ array: newArr, comparing: [], swapping: [], sorted: [] });
      generatorRef.current = null;
      // Need to wait for state to update before playing, but for simplicity:
      setTimeout(() => setIsPlaying(true), 0);
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-neutral-950 text-neutral-50 overflow-y-auto">
      <div className="p-4 sm:p-6 max-w-6xl mx-auto w-full flex flex-col gap-4 sm:gap-6">
        
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-neutral-400 hover:text-white w-fit transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
          Назад к алгоритмам
        </button>

        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">{algorithm.name}</h1>
          <p className="text-sm sm:text-base text-neutral-400 max-w-3xl">{algorithm.description}</p>
          <div className="flex flex-wrap gap-2 sm:gap-4 mt-4">
            <span className="bg-neutral-900 px-3 py-1 rounded-md text-xs sm:text-sm text-neutral-300 border border-neutral-800">
              Время: <strong className="text-blue-400">{algorithm.timeComplexity}</strong>
            </span>
            <span className="bg-neutral-900 px-3 py-1 rounded-md text-xs sm:text-sm text-neutral-300 border border-neutral-800">
              Память: <strong className="text-green-400">{algorithm.spaceComplexity}</strong>
            </span>
          </div>
        </div>

        {/* Visualizer Area */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 sm:p-6 flex flex-col gap-4 sm:gap-6">
          <div className="flex items-end justify-center gap-0.5 sm:gap-1 h-48 sm:h-64 w-full">
            {state.array.map((val, idx) => {
              let color = 'bg-blue-500';
              if (state.swapping.includes(idx)) color = 'bg-red-500';
              else if (state.comparing.includes(idx)) color = 'bg-yellow-500';
              else if (state.sorted.includes(idx)) color = 'bg-green-500';

              return (
                <div
                  key={idx}
                  className={cn("w-full rounded-t-sm transition-all duration-100", color)}
                  style={{ height: `${(val / MAX_VAL) * 100}%` }}
                ></div>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-t border-neutral-800 pt-4 sm:pt-6 gap-4 sm:gap-0">
            <div className="flex flex-wrap items-center gap-2 sm:gap-4 w-full sm:w-auto">
              <button
                onClick={handlePlayPause}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 sm:px-6 py-2 rounded-lg font-medium transition-colors text-sm sm:text-base"
              >
                {isPlaying ? <Pause className="w-4 h-4 sm:w-5 sm:h-5" /> : <Play className="w-4 h-4 sm:w-5 sm:h-5" />}
                {isPlaying ? 'Пауза' : 'Старт'}
              </button>
              <button
                onClick={initArray}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-white px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors text-sm sm:text-base"
              >
                <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
                Сброс
              </button>
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={cn(
                  "flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors border text-sm sm:text-base whitespace-nowrap",
                  soundEnabled 
                    ? "bg-purple-500/20 text-purple-400 border-purple-500/50 hover:bg-purple-500/30" 
                    : "bg-neutral-800 text-neutral-500 border-neutral-700 hover:bg-neutral-700"
                )}
              >
                {soundEnabled ? <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" /> : <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" />}
                <span className="hidden sm:inline">{soundEnabled ? 'Звук вкл' : 'Звук выкл'}</span>
              </button>
            </div>

            <div className="flex items-center gap-4 w-full sm:w-64">
              <span className="text-sm text-neutral-400 whitespace-nowrap">Скорость:</span>
              <input
                type="range"
                min="10"
                max="200"
                step="10"
                value={210 - speed} // Invert so right is faster
                onChange={(e) => setSpeed(210 - Number(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Code Snippets */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden flex flex-col">
          <div className="flex bg-neutral-950 border-b border-neutral-800 overflow-x-auto no-scrollbar">
            {(['cpp', 'python', 'javascript'] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className={cn(
                  "px-4 sm:px-6 py-3 text-sm font-medium transition-colors border-b-2 whitespace-nowrap",
                  language === lang 
                    ? "border-blue-500 text-blue-400 bg-neutral-900" 
                    : "border-transparent text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/50"
                )}
              >
                {lang === 'cpp' ? 'C++' : lang === 'python' ? 'Python' : 'JavaScript'}
              </button>
            ))}
          </div>
          <div className="p-4 bg-[#1e1e1e] overflow-x-auto">
            <SyntaxHighlighter
              language={language === 'cpp' ? 'cpp' : language}
              style={vscDarkPlus}
              customStyle={{ margin: 0, background: 'transparent' }}
              showLineNumbers
            >
              {algorithm.snippets[language]}
            </SyntaxHighlighter>
          </div>
        </div>
      </div>
    </div>
  );
}
