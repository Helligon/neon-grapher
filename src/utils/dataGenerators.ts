import type { FunctionType, Point, Point3D } from '../types';

export function generateData(
  functionType: FunctionType,
  t: number,
  numPoints: number,
  frequency: number,
  amplitude: number,
  noiseLevel: number,
): Point[] {
  switch (functionType) {
    case 'sin': return generateSin(t, numPoints, frequency, amplitude, noiseLevel);
    case 'cos': return generateCos(t, numPoints, frequency, amplitude, noiseLevel);
    case 'lissajous': return generateLissajous(t, numPoints, frequency, amplitude, noiseLevel);
    case 'damped': return generateDamped(t, numPoints, frequency, amplitude, noiseLevel);
    case 'noise': return generateNoise(t, numPoints, amplitude, noiseLevel);
    case 'composite': return generateComposite(t, numPoints, frequency, amplitude, noiseLevel);
  }
}

function addNoise(value: number, noiseLevel: number): number {
  return value + (Math.random() - 0.5) * 2 * noiseLevel;
}

function generateSin(t: number, n: number, freq: number, amp: number, noise: number): Point[] {
  const points: Point[] = [];
  for (let i = 0; i < n; i++) {
    const x = (i / n) * 4 * Math.PI - 2 * Math.PI;
    const y = addNoise(amp * Math.sin(freq * x + t), noise);
    points.push({ x, y });
  }
  return points;
}

function generateCos(t: number, n: number, freq: number, amp: number, noise: number): Point[] {
  const points: Point[] = [];
  for (let i = 0; i < n; i++) {
    const x = (i / n) * 4 * Math.PI - 2 * Math.PI;
    const y = addNoise(amp * Math.cos(freq * x + t), noise);
    points.push({ x, y });
  }
  return points;
}

function generateLissajous(t: number, n: number, freq: number, amp: number, noise: number): Point[] {
  const points: Point[] = [];
  const a = freq;
  const b = freq * 1.5;
  const delta = t;
  for (let i = 0; i < n; i++) {
    const param = (i / n) * 2 * Math.PI;
    const x = addNoise(amp * Math.sin(a * param + delta), noise);
    const y = addNoise(amp * Math.sin(b * param), noise);
    points.push({ x, y });
  }
  return points;
}

function generateDamped(t: number, n: number, freq: number, amp: number, noise: number): Point[] {
  const points: Point[] = [];
  for (let i = 0; i < n; i++) {
    const x = (i / n) * 4 * Math.PI - 2 * Math.PI;
    const decay = Math.exp(-0.3 * Math.abs(x));
    const y = addNoise(amp * decay * Math.sin(freq * x + t), noise);
    points.push({ x, y });
  }
  return points;
}

function generateNoise(t: number, n: number, amp: number, noiseLevel: number): Point[] {
  const points: Point[] = [];
  const effectiveNoise = Math.max(noiseLevel, 0.3);
  for (let i = 0; i < n; i++) {
    const x = (i / n) * 4 * Math.PI - 2 * Math.PI;
    // Pseudo-random walk seeded by position and time
    const y = amp * Math.sin(x * 3.7 + t) * Math.cos(x * 2.3 - t * 0.7)
      + addNoise(0, effectiveNoise * amp);
    points.push({ x, y });
  }
  return points;
}

function generateComposite(t: number, n: number, freq: number, amp: number, noise: number): Point[] {
  const points: Point[] = [];
  for (let i = 0; i < n; i++) {
    const x = (i / n) * 4 * Math.PI - 2 * Math.PI;
    const y = addNoise(
      amp * (
        0.5 * Math.sin(freq * x + t)
        + 0.3 * Math.sin(freq * 2.5 * x - t * 0.8)
        + 0.2 * Math.cos(freq * 0.5 * x + t * 1.3)
      ),
      noise,
    );
    points.push({ x, y });
  }
  return points;
}

// --- 3D generators ---

export function generateData3D(
  functionType: FunctionType,
  t: number,
  numPoints: number,
  frequency: number,
  amplitude: number,
  noiseLevel: number,
): Point3D[] {
  const gridSize = Math.max(4, Math.round(Math.sqrt(numPoints)));
  switch (functionType) {
    case 'sin': return generate3DSin(t, gridSize, frequency, amplitude, noiseLevel);
    case 'cos': return generate3DCos(t, gridSize, frequency, amplitude, noiseLevel);
    case 'lissajous': return generate3DLissajous(t, gridSize, frequency, amplitude, noiseLevel);
    case 'damped': return generate3DDamped(t, gridSize, frequency, amplitude, noiseLevel);
    case 'noise': return generate3DNoise(t, gridSize, amplitude, noiseLevel);
    case 'composite': return generate3DComposite(t, gridSize, frequency, amplitude, noiseLevel);
  }
}

function generate3DSin(t: number, g: number, freq: number, amp: number, noise: number): Point3D[] {
  const points: Point3D[] = [];
  for (let i = 0; i < g; i++) {
    for (let j = 0; j < g; j++) {
      const x = (i / (g - 1)) * 4 - 2;
      const y = (j / (g - 1)) * 4 - 2;
      const z = addNoise(amp * Math.sin(freq * x + t) * Math.cos(freq * y + t * 0.7), noise);
      points.push({ x, y, z });
    }
  }
  return points;
}

function generate3DCos(t: number, g: number, freq: number, amp: number, noise: number): Point3D[] {
  const points: Point3D[] = [];
  for (let i = 0; i < g; i++) {
    for (let j = 0; j < g; j++) {
      const x = (i / (g - 1)) * 4 - 2;
      const y = (j / (g - 1)) * 4 - 2;
      const z = addNoise(amp * Math.cos(freq * (x + y) + t), noise);
      points.push({ x, y, z });
    }
  }
  return points;
}

function generate3DLissajous(t: number, g: number, freq: number, amp: number, noise: number): Point3D[] {
  const points: Point3D[] = [];
  const n = g * g;
  const a = freq;
  const b = freq * 1.5;
  const c = freq * 0.8;
  for (let i = 0; i < n; i++) {
    const param = (i / n) * 2 * Math.PI;
    const x = addNoise(amp * Math.sin(a * param + t), noise);
    const y = addNoise(amp * Math.sin(b * param + t * 0.6), noise);
    const z = addNoise(amp * Math.cos(c * param + t * 0.3), noise);
    points.push({ x, y, z });
  }
  return points;
}

function generate3DDamped(t: number, g: number, freq: number, amp: number, noise: number): Point3D[] {
  const points: Point3D[] = [];
  for (let i = 0; i < g; i++) {
    for (let j = 0; j < g; j++) {
      const x = (i / (g - 1)) * 4 - 2;
      const y = (j / (g - 1)) * 4 - 2;
      const r = Math.sqrt(x * x + y * y);
      const z = addNoise(amp * Math.exp(-0.4 * r) * Math.sin(freq * r - t), noise);
      points.push({ x, y, z });
    }
  }
  return points;
}

function generate3DNoise(t: number, g: number, amp: number, noiseLevel: number): Point3D[] {
  const points: Point3D[] = [];
  const effectiveNoise = Math.max(noiseLevel, 0.3);
  for (let i = 0; i < g; i++) {
    for (let j = 0; j < g; j++) {
      const x = (i / (g - 1)) * 4 - 2;
      const y = (j / (g - 1)) * 4 - 2;
      const z = amp * Math.sin(x * 3.7 + t) * Math.cos(y * 2.3 - t * 0.7)
        + addNoise(0, effectiveNoise * amp);
      points.push({ x, y, z });
    }
  }
  return points;
}

function generate3DComposite(t: number, g: number, freq: number, amp: number, noise: number): Point3D[] {
  const points: Point3D[] = [];
  for (let i = 0; i < g; i++) {
    for (let j = 0; j < g; j++) {
      const x = (i / (g - 1)) * 4 - 2;
      const y = (j / (g - 1)) * 4 - 2;
      const z = addNoise(
        amp * (
          0.5 * Math.sin(freq * x + t) * Math.cos(freq * y)
          + 0.3 * Math.sin(freq * 2 * y - t * 0.8)
          + 0.2 * Math.cos(freq * 0.5 * (x + y) + t * 1.3)
        ),
        noise,
      );
      points.push({ x, y, z });
    }
  }
  return points;
}
