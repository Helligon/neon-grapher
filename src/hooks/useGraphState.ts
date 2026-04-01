import { useReducer } from 'react';
import type { GraphState, GraphAction } from '../types';

const initialState: GraphState = {
  isPlaying: true,
  speed: 1.0,
  damping: 0.0,
  functionType: 'sin',
  numPoints: 500,
  frequency: 2.0,
  amplitude: 1.5,
  noiseLevel: 0.0,
  lineThickness: 2,
  pointSize: 0,
  showLabels: true,
  zoom: 1.0,
  plotType: 'line',
  viewMode: '2d',
  densityColoring: false,
};

function graphReducer(state: GraphState, action: GraphAction): GraphState {
  switch (action.type) {
    case 'SET_PLAYING': return { ...state, isPlaying: action.payload };
    case 'SET_SPEED': return { ...state, speed: action.payload };
    case 'SET_DAMPING': return { ...state, damping: action.payload };
    case 'SET_FUNCTION_TYPE': return { ...state, functionType: action.payload };
    case 'SET_NUM_POINTS': return { ...state, numPoints: action.payload };
    case 'SET_FREQUENCY': return { ...state, frequency: action.payload };
    case 'SET_AMPLITUDE': return { ...state, amplitude: action.payload };
    case 'SET_NOISE_LEVEL': return { ...state, noiseLevel: action.payload };
    case 'SET_LINE_THICKNESS': return { ...state, lineThickness: action.payload };
    case 'SET_POINT_SIZE': return { ...state, pointSize: action.payload };
    case 'SET_SHOW_LABELS': return { ...state, showLabels: action.payload };
    case 'SET_ZOOM': return { ...state, zoom: action.payload };
    case 'SET_PLOT_TYPE': return { ...state, plotType: action.payload };
    case 'SET_VIEW_MODE': return { ...state, viewMode: action.payload };
    case 'SET_DENSITY_COLORING': return { ...state, densityColoring: action.payload };
    default: return state;
  }
}

export function useGraphState() {
  return useReducer(graphReducer, initialState);
}
