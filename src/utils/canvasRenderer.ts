import type { Point, Point3D, PlotType } from '../types';

const BG_COLOR = '#1a1a2e';
const GRID_COLOR = 'rgba(255, 255, 255, 0.08)';
const AXIS_COLOR = 'rgba(255, 255, 255, 0.3)';
const LINE_COLOR = '#00fff5';
const SCATTER_COLOR = '#ff00ff';
const LABEL_COLOR = 'rgba(255, 255, 255, 0.5)';

// --- 2D projection ---

function worldToScreen(
  x: number, y: number,
  width: number, height: number,
  zoom: number,
): [number, number] {
  const cx = width / 2;
  const cy = height / 2;
  const scale = (width / (4 * Math.PI)) * zoom;
  return [cx + x * scale, cy - y * scale];
}

// --- Isometric 3D projection ---

const ISO_ANGLE = Math.PI / 6; // 30 degrees
const COS_A = Math.cos(ISO_ANGLE);
const SIN_A = Math.sin(ISO_ANGLE);

function isoToScreen(
  x: number, y: number, z: number,
  width: number, height: number,
  zoom: number,
): [number, number] {
  const cx = width / 2;
  const cy = height / 2;
  const scale = (width / 8) * zoom;
  const sx = cx + (x - y) * COS_A * scale;
  const sy = cy - z * scale + (x + y) * SIN_A * scale;
  return [sx, sy];
}

// --- Density computation ---

function computeDensities(screenPoints: [number, number][], radius: number): number[] {
  const n = screenPoints.length;
  const densities = new Float32Array(n);
  if (n === 0) return Array.from(densities);

  // Grid-based spatial hash for O(n) average
  const cellSize = radius * 2;
  const grid = new Map<string, number[]>();

  for (let i = 0; i < n; i++) {
    const cx = Math.floor(screenPoints[i][0] / cellSize);
    const cy = Math.floor(screenPoints[i][1] / cellSize);
    const key = `${cx},${cy}`;
    let cell = grid.get(key);
    if (!cell) {
      cell = [];
      grid.set(key, cell);
    }
    cell.push(i);
  }

  const r2 = radius * radius;
  for (let i = 0; i < n; i++) {
    const px = screenPoints[i][0];
    const py = screenPoints[i][1];
    const cx = Math.floor(px / cellSize);
    const cy = Math.floor(py / cellSize);
    let count = 0;

    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const cell = grid.get(`${cx + dx},${cy + dy}`);
        if (!cell) continue;
        for (let k = 0; k < cell.length; k++) {
          const j = cell[k];
          if (j === i) continue;
          const ddx = screenPoints[j][0] - px;
          const ddy = screenPoints[j][1] - py;
          if (ddx * ddx + ddy * ddy <= r2) {
            count++;
          }
        }
      }
    }
    densities[i] = count;
  }

  return Array.from(densities);
}

function densityToColor(density: number, maxDensity: number): string {
  if (maxDensity === 0) return SCATTER_COLOR;
  const t = Math.min(density / maxDensity, 1);
  // Blue (sparse) -> Cyan -> Green -> Yellow -> Magenta (dense)
  if (t < 0.25) {
    const s = t / 0.25;
    return `rgb(${Math.round(30 + 0 * s)}, ${Math.round(80 + 175 * s)}, ${Math.round(255 - 55 * s)})`;
  } else if (t < 0.5) {
    const s = (t - 0.25) / 0.25;
    return `rgb(${Math.round(30 + 70 * s)}, ${Math.round(255 - 55 * s)}, ${Math.round(200 - 150 * s)})`;
  } else if (t < 0.75) {
    const s = (t - 0.5) / 0.25;
    return `rgb(${Math.round(100 + 155 * s)}, ${Math.round(200 + 55 * s)}, ${Math.round(50 - 50 * s)})`;
  } else {
    const s = (t - 0.75) / 0.25;
    return `rgb(${Math.round(255)}, ${Math.round(255 - 155 * s)}, ${Math.round(0 + 200 * s)})`;
  }
}

// --- Canvas drawing ---

export function clearCanvas(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = BG_COLOR;
  ctx.fillRect(0, 0, w, h);
}

export function drawGrid(
  ctx: CanvasRenderingContext2D,
  w: number, h: number,
  zoom: number,
  showLabels: boolean,
) {
  const scale = (w / (4 * Math.PI)) * zoom;
  const cx = w / 2;
  const cy = h / 2;

  const rawStep = 1 / zoom;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const normalized = rawStep / magnitude;
  let step: number;
  if (normalized <= 2) step = 2 * magnitude;
  else if (normalized <= 5) step = 5 * magnitude;
  else step = 10 * magnitude;

  ctx.strokeStyle = GRID_COLOR;
  ctx.lineWidth = 1;
  const xMin = -cx / scale;
  const xMax = cx / scale;
  const startX = Math.ceil(xMin / step) * step;
  for (let x = startX; x <= xMax; x += step) {
    const sx = cx + x * scale;
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, h);
    ctx.stroke();
  }

  const yMin = -cy / scale;
  const yMax = cy / scale;
  const startY = Math.ceil(yMin / step) * step;
  for (let y = startY; y <= yMax; y += step) {
    const sy = cy - y * scale;
    ctx.beginPath();
    ctx.moveTo(0, sy);
    ctx.lineTo(w, sy);
    ctx.stroke();
  }

  ctx.strokeStyle = AXIS_COLOR;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, cy);
  ctx.lineTo(w, cy);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, h);
  ctx.stroke();

  if (showLabels) {
    ctx.fillStyle = LABEL_COLOR;
    ctx.font = '11px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    for (let x = startX; x <= xMax; x += step) {
      if (Math.abs(x) < step * 0.1) continue;
      const sx = cx + x * scale;
      const label = Number.isInteger(x) ? x.toString() : x.toFixed(1);
      ctx.fillText(label, sx, cy + 6);
    }

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let y = startY; y <= yMax; y += step) {
      if (Math.abs(y) < step * 0.1) continue;
      const sy = cy - y * scale;
      const label = Number.isInteger(y) ? y.toString() : y.toFixed(1);
      ctx.fillText(label, cx - 6, sy);
    }
  }
}

export function drawIsoGrid(
  ctx: CanvasRenderingContext2D,
  w: number, h: number,
  zoom: number,
  showLabels: boolean,
) {
  const axisLen = 2.5;

  // Draw 3 axes: X (right-forward), Y (left-forward), Z (up)
  const origin = isoToScreen(0, 0, 0, w, h, zoom);
  const xEnd = isoToScreen(axisLen, 0, 0, w, h, zoom);
  const yEnd = isoToScreen(0, axisLen, 0, w, h, zoom);
  const zEnd = isoToScreen(0, 0, axisLen, w, h, zoom);

  ctx.lineWidth = 1.5;

  // X axis - reddish
  ctx.strokeStyle = 'rgba(255, 100, 100, 0.4)';
  ctx.beginPath();
  ctx.moveTo(origin[0], origin[1]);
  ctx.lineTo(xEnd[0], xEnd[1]);
  ctx.stroke();

  // Y axis - greenish
  ctx.strokeStyle = 'rgba(100, 255, 100, 0.4)';
  ctx.beginPath();
  ctx.moveTo(origin[0], origin[1]);
  ctx.lineTo(yEnd[0], yEnd[1]);
  ctx.stroke();

  // Z axis - bluish
  ctx.strokeStyle = 'rgba(100, 150, 255, 0.4)';
  ctx.beginPath();
  ctx.moveTo(origin[0], origin[1]);
  ctx.lineTo(zEnd[0], zEnd[1]);
  ctx.stroke();

  // Grid lines on the XY ground plane
  ctx.strokeStyle = GRID_COLOR;
  ctx.lineWidth = 0.5;
  const steps = 8;
  const range = 2;
  for (let i = -steps; i <= steps; i++) {
    const v = (i / steps) * range;
    const a = isoToScreen(v, -range, 0, w, h, zoom);
    const b = isoToScreen(v, range, 0, w, h, zoom);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();

    const c = isoToScreen(-range, v, 0, w, h, zoom);
    const d = isoToScreen(range, v, 0, w, h, zoom);
    ctx.beginPath();
    ctx.moveTo(c[0], c[1]);
    ctx.lineTo(d[0], d[1]);
    ctx.stroke();
  }

  if (showLabels) {
    ctx.fillStyle = LABEL_COLOR;
    ctx.font = '11px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('X', xEnd[0], xEnd[1] + 4);
    ctx.fillText('Y', yEnd[0], yEnd[1] + 4);
    ctx.textBaseline = 'bottom';
    ctx.fillText('Z', zEnd[0], zEnd[1] - 4);
  }
}

export function drawPlot(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  w: number, h: number,
  zoom: number,
  lineThickness: number,
  pointSize: number,
  plotType: PlotType,
  densityColoring: boolean,
) {
  if (points.length === 0) return;

  ctx.save();

  if (plotType === 'line' || plotType === 'both') {
    ctx.shadowColor = LINE_COLOR;
    ctx.shadowBlur = 12;
    ctx.strokeStyle = LINE_COLOR;
    ctx.lineWidth = lineThickness;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    ctx.beginPath();
    const [sx, sy] = worldToScreen(points[0].x, points[0].y, w, h, zoom);
    ctx.moveTo(sx, sy);
    for (let i = 1; i < points.length; i++) {
      const [px, py] = worldToScreen(points[i].x, points[i].y, w, h, zoom);
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  if ((plotType === 'scatter' || plotType === 'both') && pointSize > 0) {
    const screenPts: [number, number][] = points.map(p => worldToScreen(p.x, p.y, w, h, zoom));

    if (densityColoring) {
      const densities = computeDensities(screenPts, pointSize * 8);
      const maxD = Math.max(1, ...densities);

      for (let i = 0; i < points.length; i++) {
        const color = densityToColor(densities[i], maxD);
        ctx.shadowColor = color;
        ctx.shadowBlur = 6;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(screenPts[i][0], screenPts[i][1], pointSize, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.shadowColor = SCATTER_COLOR;
      ctx.shadowBlur = 8;
      ctx.fillStyle = SCATTER_COLOR;
      for (let i = 0; i < points.length; i++) {
        ctx.beginPath();
        ctx.arc(screenPts[i][0], screenPts[i][1], pointSize, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  ctx.restore();
}

export function drawPlot3D(
  ctx: CanvasRenderingContext2D,
  points: Point3D[],
  w: number, h: number,
  zoom: number,
  lineThickness: number,
  pointSize: number,
  plotType: PlotType,
  densityColoring: boolean,
) {
  if (points.length === 0) return;

  ctx.save();

  // Project all points
  const screenPts: [number, number][] = points.map(
    p => isoToScreen(p.x, p.y, p.z, w, h, zoom),
  );

  // Sort by depth (back to front) for correct overlap: higher (x+y) draws later
  const indices = points.map((_, i) => i);
  indices.sort((a, b) => (points[a].x + points[a].y) - (points[b].x + points[b].y));

  if (plotType === 'line' || plotType === 'both') {
    ctx.shadowColor = LINE_COLOR;
    ctx.shadowBlur = 10;
    ctx.strokeStyle = LINE_COLOR;
    ctx.lineWidth = lineThickness;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Draw wireframe: connect grid neighbors
    const gridSize = Math.round(Math.sqrt(points.length));
    for (let i = 0; i < gridSize; i++) {
      ctx.beginPath();
      for (let j = 0; j < gridSize; j++) {
        const idx = i * gridSize + j;
        if (idx >= points.length) break;
        const [px, py] = screenPts[idx];
        if (j === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    for (let j = 0; j < gridSize; j++) {
      ctx.beginPath();
      for (let i = 0; i < gridSize; i++) {
        const idx = i * gridSize + j;
        if (idx >= points.length) break;
        const [px, py] = screenPts[idx];
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  }

  if ((plotType === 'scatter' || plotType === 'both') && pointSize > 0) {
    if (densityColoring) {
      const densities = computeDensities(screenPts, pointSize * 8);
      const maxD = Math.max(1, ...densities);

      for (const i of indices) {
        const color = densityToColor(densities[i], maxD);
        ctx.shadowColor = color;
        ctx.shadowBlur = 6;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(screenPts[i][0], screenPts[i][1], pointSize, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.shadowColor = SCATTER_COLOR;
      ctx.shadowBlur = 8;
      ctx.fillStyle = SCATTER_COLOR;
      for (const i of indices) {
        ctx.beginPath();
        ctx.arc(screenPts[i][0], screenPts[i][1], pointSize, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  ctx.restore();
}
