import type { GraphState, GraphAction } from '../types';
import type { Dispatch } from 'react';

interface Props {
  state: GraphState;
  dispatch: Dispatch<GraphAction>;
}

export function AnimationControls({ state, dispatch }: Props) {
  return (
    <div className="control-section">
      <h3>Animation</h3>
      <button
        className="play-btn"
        onClick={() => dispatch({ type: 'SET_PLAYING', payload: !state.isPlaying })}
      >
        {state.isPlaying ? 'Pause' : 'Play'}
      </button>
      <label>
        Speed: {state.speed.toFixed(1)}
        <input
          type="range"
          min="0.1"
          max="5"
          step="0.1"
          value={state.speed}
          onChange={e => dispatch({ type: 'SET_SPEED', payload: +e.target.value })}
        />
      </label>
      <label>
        Damping: {state.damping.toFixed(2)}
        <input
          type="range"
          min="0"
          max="0.99"
          step="0.01"
          value={state.damping}
          onChange={e => dispatch({ type: 'SET_DAMPING', payload: +e.target.value })}
        />
      </label>
    </div>
  );
}
