import { useRef, useEffect, useCallback } from 'react';
import type { GraphState } from '../types';
import { useAnimationLoop } from '../hooks/useAnimationLoop';
import { generateData, generateData3D } from '../utils/dataGenerators';
import { clearCanvas, drawGrid, drawIsoGrid, drawPlot, drawPlot3D } from '../utils/canvasRenderer';

interface Props {
  state: GraphState;
}

export function GraphCanvas({ state }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef(state);
  const timeRef = useRef(0);

  stateRef.current = state;

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext('2d')!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }, []);

  useEffect(() => {
    setupCanvas();
    const handleResize = () => setupCanvas();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [setupCanvas]);

  const draw = useCallback((deltaTime: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const s = stateRef.current;
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    timeRef.current += deltaTime * s.speed * (1 - s.damping);

    clearCanvas(ctx, w, h);

    if (s.viewMode === '3d') {
      drawIsoGrid(ctx, w, h, s.zoom, s.showLabels);
      const points3D = generateData3D(
        s.functionType,
        timeRef.current,
        s.numPoints,
        s.frequency,
        s.amplitude,
        s.noiseLevel,
      );
      drawPlot3D(ctx, points3D, w, h, s.zoom, s.lineThickness, s.pointSize, s.plotType, s.densityColoring);
    } else {
      drawGrid(ctx, w, h, s.zoom, s.showLabels);
      const points = generateData(
        s.functionType,
        timeRef.current,
        s.numPoints,
        s.frequency,
        s.amplitude,
        s.noiseLevel,
      );
      drawPlot(ctx, points, w, h, s.zoom, s.lineThickness, s.pointSize, s.plotType, s.densityColoring);
    }
  }, []);

  useAnimationLoop(draw, state.isPlaying);

  useEffect(() => {
    if (!state.isPlaying) {
      draw(0);
    }
  }, [state, draw]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
}
