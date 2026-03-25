import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, ChevronLeft, Trash2, Wand2 } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { AlgorithmData } from '../data/algorithmsData';
import { dijkstra, astar, getNodesInShortestPathOrder, NodeType } from '../utils/pathfindingAlgorithms';
import { cn } from '../lib/utils';

interface PathfindingVisualizerProps {
  algorithm: AlgorithmData;
  onBack: () => void;
}

const ROWS = 20;
const COLS = 40;
const START_NODE_ROW = 10;
const START_NODE_COL = 5;
const FINISH_NODE_ROW = 10;
const FINISH_NODE_COL = 34;

const createNode = (col: number, row: number): NodeType => {
  return {
    col,
    row,
    isStart: row === START_NODE_ROW && col === START_NODE_COL,
    isEnd: row === FINISH_NODE_ROW && col === FINISH_NODE_COL,
    distance: Infinity,
    isVisited: false,
    isWall: false,
    previousNode: null,
    f: Infinity,
    g: Infinity,
    h: Infinity,
  };
};

const getInitialGrid = () => {
  const grid: NodeType[][] = [];
  for (let row = 0; row < ROWS; row++) {
    const currentRow: NodeType[] = [];
    for (let col = 0; col < COLS; col++) {
      currentRow.push(createNode(col, row));
    }
    grid.push(currentRow);
  }
  return grid;
};

const getNewGridWithWallToggled = (grid: NodeType[][], row: number, col: number) => {
  const newGrid = grid.slice();
  const node = newGrid[row][col];
  if (node.isStart || node.isEnd) return newGrid;
  const newNode = {
    ...node,
    isWall: !node.isWall,
  };
  newGrid[row][col] = newNode;
  return newGrid;
};

export default function PathfindingVisualizer({ algorithm, onBack }: PathfindingVisualizerProps) {
  const [grid, setGrid] = useState<NodeType[][]>([]);
  const [mouseIsPressed, setMouseIsPressed] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [language, setLanguage] = useState<'cpp' | 'python' | 'javascript'>('cpp');

  useEffect(() => {
    setGrid(getInitialGrid());
  }, []);

  const handleMouseDown = (row: number, col: number) => {
    if (isRunning) return;
    const newGrid = getNewGridWithWallToggled(grid, row, col);
    setGrid(newGrid);
    setMouseIsPressed(true);
  };

  const handleMouseEnter = (row: number, col: number) => {
    if (!mouseIsPressed || isRunning) return;
    const newGrid = getNewGridWithWallToggled(grid, row, col);
    setGrid(newGrid);
  };

  const handleMouseUp = () => {
    setMouseIsPressed(false);
  };

  const clearPath = () => {
    if (isRunning) return;
    const newGrid = grid.map(row => 
      row.map(node => ({
        ...node,
        isVisited: false,
        distance: Infinity,
        previousNode: null,
        f: Infinity,
        g: Infinity,
        h: Infinity,
      }))
    );
    setGrid(newGrid);
    
    // Clear DOM classes
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const el = document.getElementById(`node-${row}-${col}`);
        if (el) {
          el.className = `node w-5 h-5 border border-neutral-800/30 transition-all duration-200 ${
            row === START_NODE_ROW && col === START_NODE_COL ? 'bg-green-500 rounded-sm scale-110 shadow-[0_0_10px_rgba(34,197,94,0.5)] z-10' :
            row === FINISH_NODE_ROW && col === FINISH_NODE_COL ? 'bg-red-500 rounded-sm scale-110 shadow-[0_0_10px_rgba(239,68,68,0.5)] z-10' :
            newGrid[row][col].isWall ? 'bg-neutral-700 scale-105 rounded-sm' : 'bg-neutral-900'
          }`;
        }
      }
    }
  };

  const clearBoard = () => {
    if (isRunning) return;
    setGrid(getInitialGrid());
    clearPath();
  };

  const generateRandomMaze = () => {
    if (isRunning) return;
    clearPath();
    const newGrid = grid.map(row => 
      row.map(node => {
        if (node.isStart || node.isEnd) return { ...node, isWall: false };
        // 30% chance to be a wall
        return { ...node, isWall: Math.random() < 0.3 };
      })
    );
    setGrid(newGrid);
  };

  const animateShortestPath = (nodesInShortestPathOrder: NodeType[]) => {
    for (let i = 0; i < nodesInShortestPathOrder.length; i++) {
      setTimeout(() => {
        const node = nodesInShortestPathOrder[i];
        if (!node.isStart && !node.isEnd) {
          const el = document.getElementById(`node-${node.row}-${node.col}`);
          if (el) el.className = 'node w-5 h-5 border border-neutral-800/30 bg-yellow-400 scale-105 rounded-sm shadow-[0_0_10px_rgba(250,204,21,0.5)] transition-all duration-300 z-10';
        }
        if (i === nodesInShortestPathOrder.length - 1) {
          setIsRunning(false);
        }
      }, 30 * i);
    }
  };

  const animateAlgorithm = (visitedNodesInOrder: NodeType[], nodesInShortestPathOrder: NodeType[]) => {
    for (let i = 0; i <= visitedNodesInOrder.length; i++) {
      if (i === visitedNodesInOrder.length) {
        setTimeout(() => {
          animateShortestPath(nodesInShortestPathOrder);
        }, 10 * i);
        return;
      }
      setTimeout(() => {
        const node = visitedNodesInOrder[i];
        if (!node.isStart && !node.isEnd) {
          const el = document.getElementById(`node-${node.row}-${node.col}`);
          if (el) el.className = 'node w-5 h-5 border border-neutral-800/30 bg-blue-500/80 scale-105 rounded-full transition-all duration-500 animate-pulse';
        }
      }, 10 * i);
    }
  };

  const visualize = () => {
    if (isRunning) return;
    clearPath();
    setIsRunning(true);
    
    // Deep copy grid for algorithm to mutate safely
    const gridCopy = grid.map(row => row.map(node => ({...node})));
    const startNode = gridCopy[START_NODE_ROW][START_NODE_COL];
    const finishNode = gridCopy[FINISH_NODE_ROW][FINISH_NODE_COL];
    
    let visitedNodesInOrder: NodeType[] = [];
    if (algorithm.id === 'dijkstra') {
      visitedNodesInOrder = dijkstra(gridCopy, startNode, finishNode);
    } else if (algorithm.id === 'astar') {
      visitedNodesInOrder = astar(gridCopy, startNode, finishNode);
    }
    
    const nodesInShortestPathOrder = getNodesInShortestPathOrder(finishNode);
    animateAlgorithm(visitedNodesInOrder, nodesInShortestPathOrder);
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
          
          <div className="flex items-center justify-between">
            <div className="flex flex-wrap items-center gap-3 sm:gap-6 text-xs sm:text-sm text-neutral-400">
              <div className="flex items-center gap-2"><div className="w-3 h-3 sm:w-4 sm:h-4 bg-green-500 rounded-sm"></div> Старт</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 sm:w-4 sm:h-4 bg-red-500 rounded-sm"></div> Финиш</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 sm:w-4 sm:h-4 bg-neutral-700 rounded-sm"></div> Стена</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 sm:w-4 sm:h-4 bg-blue-500/80 rounded-full"></div> Проверено</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 sm:w-4 sm:h-4 bg-yellow-400 rounded-sm"></div> Путь</div>
            </div>
          </div>

          <div 
            className="flex flex-col items-center justify-center select-none overflow-x-auto py-4"
            onMouseLeave={handleMouseUp}
          >
            {grid.map((row, rowIdx) => (
              <div key={rowIdx} className="flex">
                {row.map((node, nodeIdx) => {
                  const { row, col, isStart, isEnd, isWall } = node;
                  const extraClass = isStart ? 'bg-green-500 rounded-sm scale-110 shadow-[0_0_10px_rgba(34,197,94,0.5)] z-10' :
                                     isEnd ? 'bg-red-500 rounded-sm scale-110 shadow-[0_0_10px_rgba(239,68,68,0.5)] z-10' :
                                     isWall ? 'bg-neutral-700 scale-105 rounded-sm' : 'bg-neutral-900';
                  return (
                    <div
                      key={`${row}-${col}`}
                      id={`node-${row}-${col}`}
                      className={`node w-5 h-5 border border-neutral-800/30 transition-all duration-200 ${extraClass}`}
                      onMouseDown={() => handleMouseDown(row, col)}
                      onMouseEnter={() => handleMouseEnter(row, col)}
                      onMouseUp={handleMouseUp}
                    ></div>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-4 border-t border-neutral-800 pt-4 sm:pt-6">
            <button
              onClick={visualize}
              disabled={isRunning}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-600/50 disabled:cursor-not-allowed text-white px-4 sm:px-6 py-2 rounded-lg font-medium transition-colors text-sm sm:text-base"
            >
              <Play className="w-4 h-4 sm:w-5 sm:h-5" />
              Найти путь
            </button>
            <button
              onClick={clearPath}
              disabled={isRunning}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-neutral-800 hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors text-sm sm:text-base"
            >
              <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
              Очистить путь
            </button>
            <button
              onClick={clearBoard}
              disabled={isRunning}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-neutral-800 hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors text-sm sm:text-base"
            >
              <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
              Очистить всё
            </button>
            <button
              onClick={generateRandomMaze}
              disabled={isRunning}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 disabled:bg-purple-600/50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-medium transition-colors sm:ml-auto text-sm sm:text-base"
            >
              <Wand2 className="w-4 h-4 sm:w-5 sm:h-5" />
              Случайный лабиринт
            </button>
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
