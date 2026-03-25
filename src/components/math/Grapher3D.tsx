import React, { useState } from 'react';
import MathCanvas from '../MathCanvas';
import Sidebar from '../Sidebar';

export default function Grapher3D({ onBack }: { onBack: () => void }) {
  const [mode, setMode] = useState<'explicit' | 'parametric'>('explicit');
  const [formula, setFormula] = useState('sin(sqrt(x^2 + y^2) - t * 3) * a');
  const [formulaX, setFormulaX] = useState('(c + a * cos(v)) * cos(u)');
  const [formulaY, setFormulaY] = useState('(c + a * cos(v)) * sin(u)');
  const [formulaZ, setFormulaZ] = useState('a * sin(v)');
  const [params, setParams] = useState({ a: 1, b: 1, c: 3 });
  
  const [color, setColor] = useState('#3b82f6');
  const [colormap, setColormap] = useState<'solid' | 'rainbow' | 'hot' | 'plasma'>('solid');
  const [wireframe, setWireframe] = useState(false);
  const [bloom, setBloom] = useState(false);
  const [showAxes, setShowAxes] = useState(true);
  
  const [resolution, setResolution] = useState(60);
  const [speed, setSpeed] = useState(1);
  const [zScale, setZScale] = useState(1);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col md:flex-row h-full w-full">
      <Sidebar
        onBack={onBack}
        mode={mode} setMode={setMode}
        formula={formula} setFormula={setFormula}
        formulaX={formulaX} setFormulaX={setFormulaX}
        formulaY={formulaY} setFormulaY={setFormulaY}
        formulaZ={formulaZ} setFormulaZ={setFormulaZ}
        params={params} setParams={setParams}
        color={color} setColor={setColor}
        colormap={colormap} setColormap={setColormap}
        wireframe={wireframe} setWireframe={setWireframe}
        bloom={bloom} setBloom={setBloom}
        showAxes={showAxes} setShowAxes={setShowAxes}
        resolution={resolution} setResolution={setResolution}
        speed={speed} setSpeed={setSpeed}
        zScale={zScale} setZScale={setZScale}
        error={error}
      />
      <main className="flex-1 relative min-h-[50vh] md:min-h-0">
        <MathCanvas
          mode={mode}
          formula={formula}
          formulaX={formulaX} formulaY={formulaY} formulaZ={formulaZ}
          params={params}
          color={color}
          colormap={colormap}
          wireframe={wireframe}
          bloom={bloom}
          showAxes={showAxes}
          resolution={resolution}
          speed={speed}
          zScale={zScale}
          onError={setError}
        />
      </main>
    </div>
  );
}
