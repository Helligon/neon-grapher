import type { GraphState, GraphAction } from '../types';
import type { Dispatch } from 'react';
import { AnimationControls } from './AnimationControls';
import { DataControls } from './DataControls';
import { VisualControls } from './VisualControls';

interface Props {
  state: GraphState;
  dispatch: Dispatch<GraphAction>;
}

export function ControlPanel({ state, dispatch }: Props) {
  return (
    <div className="control-panel">
      <AnimationControls state={state} dispatch={dispatch} />
      <DataControls state={state} dispatch={dispatch} />
      <VisualControls state={state} dispatch={dispatch} />
    </div>
  );
}
