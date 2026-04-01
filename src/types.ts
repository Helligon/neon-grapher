export type FunctionType = 'sin' | 'cos' | 'lissajous' | 'damped' | 'noise' | 'composite';
export type PlotType = 'line' | 'scatter' | 'both';
export type ViewMode = '2d' | '3d';

export interface GraphState {
  isPlaying: boolean;
  speed: number;
  damping: number;
  functionType: FunctionType;
  numPoints: number;
  frequency: number;
  amplitude: number;
  noiseLevel: number;
  lineThickness: number;
  pointSize: number;
  showLabels: boolean;
  zoom: number;
  plotType: PlotType;
  viewMode: ViewMode;
  densityColoring: boolean;
}

export type GraphAction =
  | { type: 'SET_PLAYING'; payload: boolean }
  | { type: 'SET_SPEED'; payload: number }
  | { type: 'SET_DAMPING'; payload: number }
  | { type: 'SET_FUNCTION_TYPE'; payload: FunctionType }
  | { type: 'SET_NUM_POINTS'; payload: number }
  | { type: 'SET_FREQUENCY'; payload: number }
  | { type: 'SET_AMPLITUDE'; payload: number }
  | { type: 'SET_NOISE_LEVEL'; payload: number }
  | { type: 'SET_LINE_THICKNESS'; payload: number }
  | { type: 'SET_POINT_SIZE'; payload: number }
  | { type: 'SET_SHOW_LABELS'; payload: boolean }
  | { type: 'SET_ZOOM'; payload: number }
  | { type: 'SET_PLOT_TYPE'; payload: PlotType }
  | { type: 'SET_VIEW_MODE'; payload: ViewMode }
  | { type: 'SET_DENSITY_COLORING'; payload: boolean };

export interface Point {
  x: number;
  y: number;
}

export interface Point3D {
  x: number;
  y: number;
  z: number;
}
