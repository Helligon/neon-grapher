import './App.css';
import { useGraphState } from './hooks/useGraphState';
import { GraphCanvas } from './components/GraphCanvas';
import { ControlPanel } from './components/ControlPanel';

function App() {
  const [state, dispatch] = useGraphState();

  return (
    <div className="app">
      <div className="canvas-container">
        <GraphCanvas state={state} />
      </div>
      <ControlPanel state={state} dispatch={dispatch} />
    </div>
  );
}

export default App;
