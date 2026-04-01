import type { GraphState, GraphAction, PlotType, ViewMode } from '../types';
import type { Dispatch } from 'react';

interface Props {
  state: GraphState;
  dispatch: Dispatch<GraphAction>;
}

export function VisualControls({ state, dispatch }: Props) {
  return (
    <div className="control-section">
      <h3>Visual</h3>
      <label>
        View Mode
        <select
          value={state.viewMode}
          onChange={e => dispatch({ type: 'SET_VIEW_MODE', payload: e.target.value as ViewMode })}
        >
          <option value="2d">2D</option>
          <option value="3d">Isometric 3D</option>
        </select>
      </label>
      <label>
        Plot Type
        <select
          value={state.plotType}
          onChange={e => dispatch({ type: 'SET_PLOT_TYPE', payload: e.target.value as PlotType })}
        >
          <option value="line">Line</option>
          <option value="scatter">Scatter</option>
          <option value="both">Both</option>
        </select>
      </label>
      <label>
        Line Thickness: {state.lineThickness}
        <input
          type="range"
          min="1"
          max="8"
          step="0.5"
          value={state.lineThickness}
          onChange={e => dispatch({ type: 'SET_LINE_THICKNESS', payload: +e.target.value })}
        />
      </label>
      <label>
        Point Size: {state.pointSize}
        <input
          type="range"
          min="0"
          max="10"
          step="0.5"
          value={state.pointSize}
          onChange={e => dispatch({ type: 'SET_POINT_SIZE', payload: +e.target.value })}
        />
      </label>
      <label>
        Zoom: {state.zoom.toFixed(1)}x
        <input
          type="range"
          min="0.5"
          max="4"
          step="0.1"
          value={state.zoom}
          onChange={e => dispatch({ type: 'SET_ZOOM', payload: +e.target.value })}
        />
      </label>
      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={state.showLabels}
          onChange={e => dispatch({ type: 'SET_SHOW_LABELS', payload: e.target.checked })}
        />
        Show Labels
      </label>
      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={state.densityColoring}
          onChange={e => dispatch({ type: 'SET_DENSITY_COLORING', payload: e.target.checked })}
        />
        Density Coloring
      </label>
    </div>
  );
}
