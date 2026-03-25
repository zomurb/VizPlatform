import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, ContactShadows, Text } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import * as math from 'mathjs';

interface MathSurfaceProps {
  mode: 'explicit' | 'parametric';
  formula: string;
  formulaX: string;
  formulaY: string;
  formulaZ: string;
  params: { a: number, b: number, c: number };
  color: string;
  colormap: string;
  wireframe: boolean;
  bloom: boolean;
  showAxes: boolean;
  resolution: number;
  speed: number;
  zScale: number;
  onError: (err: string | null) => void;
}

function Axes() {
  return (
    <group>
      <arrowHelper args={[new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 0), 6, 0xff4444]} />
      <arrowHelper args={[new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 0), 6, 0x44ff44]} />
      <arrowHelper args={[new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, 0), 6, 0x4444ff]} />
      <Text position={[6.5, 0, 0]} color="#ff4444" fontSize={0.4}>X</Text>
      <Text position={[0, 6.5, 0]} color="#44ff44" fontSize={0.4}>Y</Text>
      <Text position={[0, 0, 6.5]} color="#4444ff" fontSize={0.4}>Z</Text>
    </group>
  );
}

function MathSurface({ mode, formula, formulaX, formulaY, formulaZ, params, color, colormap, wireframe, resolution, speed, zScale, onError }: MathSurfaceProps) {
  const geometryRef = useRef<THREE.BufferGeometry>(null);
  const compiledRef = useRef<any>({});

  useEffect(() => {
    try {
      if (mode === 'explicit') {
        compiledRef.current.z = math.compile(formula);
      } else {
        compiledRef.current.x = math.compile(formulaX);
        compiledRef.current.y = math.compile(formulaY);
        compiledRef.current.z = math.compile(formulaZ);
      }
      onError(null);
    } catch (err: any) {
      onError(err.message);
    }
  }, [mode, formula, formulaX, formulaY, formulaZ, onError]);

  const { positions, indices, colors } = useMemo(() => {
    const count = (resolution + 1) * (resolution + 1);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const indices = [];

    for (let i = 0; i <= resolution; i++) {
      for (let j = 0; j <= resolution; j++) {
        const index = (i * (resolution + 1) + j) * 3;
        // Initialize arrays
        positions[index] = 0;
        positions[index + 1] = 0;
        positions[index + 2] = 0;
        colors[index] = 1;
        colors[index + 1] = 1;
        colors[index + 2] = 1;
      }
    }

    for (let i = 0; i < resolution; i++) {
      for (let j = 0; j < resolution; j++) {
        const a = i * (resolution + 1) + j;
        const b = i * (resolution + 1) + j + 1;
        const c = (i + 1) * (resolution + 1) + j;
        const d = (i + 1) * (resolution + 1) + j + 1;

        indices.push(a, c, b);
        indices.push(c, d, b);
      }
    }

    return { positions, indices: new Uint16Array(indices), colors };
  }, [resolution]);

  useFrame(({ clock }) => {
    if (!geometryRef.current) return;
    const scope = { t: clock.elapsedTime * speed, a: params.a, b: params.b, c: params.c, x: 0, y: 0, u: 0, v: 0 };
    const posAttribute = geometryRef.current.attributes.position;
    const colorAttribute = geometryRef.current.attributes.color;
    const baseColorObj = new THREE.Color(color);
    const tempColor = new THREE.Color();

    for (let i = 0; i <= resolution; i++) {
      for (let j = 0; j <= resolution; j++) {
        const index = i * (resolution + 1) + j;
        let x = 0, y = 0, z = 0;

        if (mode === 'explicit') {
          x = (i / resolution - 0.5) * 10;
          y = (j / resolution - 0.5) * 10;
          scope.x = x;
          scope.y = y;
          try {
            if (compiledRef.current.z) z = compiledRef.current.z.evaluate(scope);
          } catch (e) {}
        } else {
          const u = (i / resolution - 0.5) * 2 * Math.PI;
          const v = (j / resolution - 0.5) * 2 * Math.PI;
          scope.u = u;
          scope.v = v;
          try {
            if (compiledRef.current.x) x = compiledRef.current.x.evaluate(scope);
            if (compiledRef.current.y) y = compiledRef.current.y.evaluate(scope);
            if (compiledRef.current.z) z = compiledRef.current.z.evaluate(scope);
          } catch (e) {}
        }

        if (!isFinite(x)) x = 0;
        if (!isFinite(y)) y = 0;
        if (!isFinite(z)) z = 0;

        posAttribute.setXYZ(index, x, y, z * zScale);

        if (colormap === 'solid') {
          colorAttribute.setXYZ(index, baseColorObj.r, baseColorObj.g, baseColorObj.b);
        } else {
          // Normalize z roughly between -5 and 5 for color mapping
          const n = Math.max(0, Math.min(1, (z * zScale + 5) / 10));
          if (colormap === 'rainbow') tempColor.setHSL((1 - n) * 0.8, 1, 0.5);
          else if (colormap === 'hot') tempColor.setRGB(n, Math.pow(n, 3), Math.pow(n, 5));
          else if (colormap === 'plasma') tempColor.setHSL(0.8 - n * 0.8, 1, n * 0.5 + 0.2);
          colorAttribute.setXYZ(index, tempColor.r, tempColor.g, tempColor.b);
        }
      }
    }
    posAttribute.needsUpdate = true;
    colorAttribute.needsUpdate = true;
    geometryRef.current.computeVertexNormals();
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <bufferGeometry ref={geometryRef}>
        <bufferAttribute attach="attributes-position" count={positions.length / 3} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={colors.length / 3} array={colors} itemSize={3} />
        <bufferAttribute attach="index" count={indices.length} array={indices} itemSize={1} />
      </bufferGeometry>
      <meshPhysicalMaterial
        color={colormap === 'solid' ? color : '#ffffff'}
        vertexColors={colormap !== 'solid'}
        wireframe={wireframe}
        side={THREE.DoubleSide}
        roughness={0.1}
        metalness={0.8}
        clearcoat={1}
        clearcoatRoughness={0.1}
      />
    </mesh>
  );
}

export default function MathCanvas(props: MathSurfaceProps) {
  return (
    <Canvas camera={{ position: [8, 6, 8], fov: 45 }}>
      <color attach="background" args={['#050505']} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 10]} intensity={1.5} />
      <directionalLight position={[-10, -10, -10]} intensity={0.5} />
      <Environment preset="city" />
      
      <MathSurface {...props} />
      {props.showAxes && <Axes />}
      
      {props.bloom && (
        <EffectComposer>
          <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.9} height={300} intensity={1.5} />
        </EffectComposer>
      )}

      <OrbitControls makeDefault enableDamping dampingFactor={0.05} />
      <Grid infiniteGrid fadeDistance={30} sectionColor="#333" cellColor="#111" position={[0, -5, 0]} />
      <ContactShadows position={[0, -5, 0]} opacity={0.4} scale={20} blur={2} far={10} />
    </Canvas>
  );
}
