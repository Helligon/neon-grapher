import type { GraphState, GraphAction, FunctionType } from '../types';
import type { Dispatch } from 'react';

interface Props {
  state: GraphState;
  dispatch: Dispatch<GraphAction>;
}

const FUNCTIONS: { value: FunctionType; label: string }[] = [
  { value: 'sin', label: 'Sine' },
  { value: 'cos', label: 'Cosine' },
  { value: 'lissajous', label: 'Lissajous' },
  { value: 'damped', label: 'Damped' },
  { value: 'noise', label: 'Noise' },
  { value: 'composite', label: 'Composite' },
];

export function DataControls({ state, dispatch }: Props) {
  return (
    <div className="control-section">
      <h3>Data</h3>
      <label>
        Function
        <select
          value={state.functionType}
          onChange={e => dispatch({ type: 'SET_FUNCTION_TYPE', payload: e.target.value as FunctionType })}
        >
          {FUNCTIONS.map(f => (
            <option key={f.value} value={f.value}>{f.label}</option>
          ))}
        </select>
      </label>
      <label>
        Points: {state.numPoints}
        <input
          type="range"
          min="50"
          max="2000"
          step="50"
          value={state.numPoints}
          onChange={e => dispatch({ type: 'SET_NUM_POINTS', payload: +e.target.value })}
        />
      </label>
      <label>
        Frequency: {state.frequency.toFixed(1)}
        <input
          type="range"
          min="0.1"
          max="20"
          step="0.1"
          value={state.frequency}
          onChange={e => dispatch({ type: 'SET_FREQUENCY', payload: +e.target.value })}
        />
      </label>
      <label>
        Amplitude: {state.amplitude.toFixed(1)}
        <input
          type="range"
          min="0.1"
          max="5"
          step="0.1"
          value={state.amplitude}
          onChange={e => dispatch({ type: 'SET_AMPLITUDE', payload: +e.target.value })}
        />
      </label>
      <label>
        Noise: {state.noiseLevel.toFixed(2)}
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={state.noiseLevel}
          onChange={e => dispatch({ type: 'SET_NOISE_LEVEL', payload: +e.target.value })}
        />
      </label>
    </div>
  );
}
