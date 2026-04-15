import { useEffect } from 'react';
import { AgentProvider, useAgentContext } from './store/AgentContext';
import AgentGraph from './components/AgentGraph';
import AgentSettings from './components/AgentSettings';
import HistoryTimeline from './components/HistoryTimeline';
import './index.css';

function VscodeIntegration() {
  const { dispatch, state } = useAgentContext();
  
  useEffect(() => {
    const handleVscodeMessage = (e) => {
      const data = e.detail;
      if (data && data.type === 'LOG_EVENT') {
        dispatch(data); 
      } else if (data && data.type === 'SIMULATE_TRAFFIC') {
         if (state.edges.length > 0) {
            const targetId = data.payload?.targetNodeId;
            const highlightedEdges = state.edges.map(edge => {
               if (!targetId || edge.target === targetId || edge.source === targetId) {
                  return { ...edge, style: { ...edge.style, stroke: '#f59e0b', strokeWidth: 4 } };
               }
               return edge;
            });
            dispatch({ type: 'UPDATE_EDGES', payload: { edges: highlightedEdges } });

            // Restore purely default edge style to prevent infinite blinking state capture lock.
            const normalEdges = state.edges.map(edge => {
               if (!edge.style) return edge;
               const newStyle = { ...edge.style };
               delete newStyle.stroke;
               delete newStyle.strokeWidth;
               return { ...edge, style: newStyle };
            });
            setTimeout(() => dispatch({ type: 'UPDATE_EDGES', payload: { edges: normalEdges } }), 1500);
         }
      } else if (data && data.type === 'DYNAMIC_NETWORK_BUILD') {
         if (state.isAutoMode) {
            dispatch({ type: 'BUILD_AUTO_GRAPH', payload: { files: data.payload.files } });
         }
      } else if (data && data.type === 'AUTO_WIRE_MANUAL_NODES') {
         if (!state.isAutoMode) {
            dispatch({ type: 'AUTO_WIRE_MANUAL_NODES' });
         }
      }
    };
    window.addEventListener('VSCODE_MESSAGE', handleVscodeMessage);
    return () => window.removeEventListener('VSCODE_MESSAGE', handleVscodeMessage);
  }, [dispatch, state.edges]);

  useEffect(() => {
    if (window.vscode) {
      window.vscode.postMessage({ 
        type: 'SYNC_STATE', 
        payload: { agents: state.agents, isAutoMode: state.isAutoMode } 
      });
    }
  }, [state.agents, state.isAutoMode]);

  return null;
}

function App() {
  return (
    <AgentProvider>
      <VscodeIntegration />
      <div className="layout-container">
        
        {/* Left Sidebar: Event Logic & Timeline */}
        <HistoryTimeline />

        {/* Center: Main Agent Node Graph Visualizer */}
        <AgentGraph />

        {/* Right Sidebar: Agent Customization Setting */}
        <AgentSettings />

      </div>
    </AgentProvider>
  );
}

export default App;
