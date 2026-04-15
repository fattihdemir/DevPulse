import { useCallback } from 'react';
import ReactFlow, { Background, Controls, addEdge, BackgroundVariant, applyNodeChanges, applyEdgeChanges, MarkerType } from 'reactflow';
import 'reactflow/dist/style.css';
import { useAgentContext } from '../store/AgentContext';
import CustomNode from './CustomNode';
import { Link, Plus, Upload, Download } from 'lucide-react';

const nodeTypes = { agentNode: CustomNode };
const defaultEdgeOpts = { 
  type: 'default', 
  animated: true, 
  markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--accent)' }, 
  style: { strokeWidth: 2, stroke: 'var(--accent)' }
};

export default function AgentGraph() {
  const { state, dispatch } = useAgentContext();

  const onNodesChange = useCallback(
    (changes) => dispatch({ type: 'UPDATE_NODES', payload: { nodes: applyNodeChanges(changes, state.agents) } }),
    [state.agents, dispatch]
  );

  const onEdgesChange = useCallback(
    (changes) => dispatch({ type: 'UPDATE_EDGES', payload: { edges: applyEdgeChanges(changes, state.edges) } }),
    [state.edges, dispatch]
  );

  const onConnect = useCallback(
    (params) => {
      const edge = { ...params, ...defaultEdgeOpts };
      dispatch({ type: 'UPDATE_EDGES', payload: { edges: addEdge(edge, state.edges) } });
      dispatch({ type: 'LOG_EVENT', payload: { action: `Established communication channel between agents`, agentId: 'system', details: 'User dragged a new edge connection.', user: 'User' } });
    },
    [state.edges, dispatch]
  );

  const onPaneClick = useCallback(() => {
    dispatch({ type: 'SELECT_AGENT', payload: { id: null } });
  }, [dispatch]);

  const addAgentNode = () => {
    const id = 'agent-' + Date.now();
    const agent = { 
      id, 
      type: 'agentNode', 
      position: { x: Math.random() * 300 + 100, y: Math.random() * 300 + 100 }, 
      data: { name: 'New Agent', color: '#10b981', shape: 'circle' } 
    };
    dispatch({ type: 'ADD_AGENT', payload: { agent } });
  };

  const exportWorkspace = () => {
      const payload = { agents: state.agents, edges: state.edges };
      if (window.vscode) {
          window.vscode.postMessage({ type: 'SAVE_CONFIG', payload: JSON.stringify(payload, null, 2) });
      } else {
          // Fallback if testing outside VS Code
          const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(payload, null, 2));
          const downloadAnchorNode = document.createElement('a');
          downloadAnchorNode.setAttribute("href", dataStr);
          downloadAnchorNode.setAttribute("download", `workspace-config.json`);
          document.body.appendChild(downloadAnchorNode); 
          downloadAnchorNode.click();
          downloadAnchorNode.remove();
      }
  };

  const importWorkspace = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
          try {
             const json = JSON.parse(event.target.result);
             dispatch({ type: 'IMPORT_STATE', payload: { agents: json.agents, edges: json.edges } });
          } catch(err) {
             console.error("Failed to parse workspace config:", err);
          }
      };
      reader.readAsText(file);
      e.target.value = null; // reset
  };

  return (
    <div className="main-content" style={{ padding: 0 }}>
      {/* Bottom Center Merged Toolbar */}
      <div style={{ position: 'absolute', bottom: 10, left: '50%', transform: 'translateX(-50%)', zIndex: 10, display: 'flex', gap: '6px', flexWrap: 'nowrap', background: 'var(--glass-bg)', padding: '6px', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
         <button className="btn" style={{ padding: '4px 8px', fontSize: '11px', width: 'auto' }} onClick={addAgentNode}>
            <Plus size={12} /> Add Agent
         </button>
         <label className="btn btn-secondary" style={{ cursor: 'pointer', margin: 0, padding: '4px 8px', fontSize: '11px', width: 'auto' }}>
            <Upload size={12} /> Load Config
            <input type="file" accept=".json" style={{ display: 'none' }} onChange={importWorkspace} />
         </label>
         <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '11px', width: 'auto' }} onClick={exportWorkspace}>
            <Download size={12} /> Save Config
         </button>
      </div>

      <ReactFlow
        nodes={state.agents}
        edges={state.edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOpts}
        fitView
      >
        <Background color="rgba(255, 255, 255, 0.15)" variant={BackgroundVariant.Dots} gap={24} size={2} />
        <Controls 
          position="bottom-left"
          style={{ 
            background: 'var(--glass-bg)', 
            border: '1px solid var(--glass-border)',
            marginLeft: '260px',
            marginBottom: '15px',
            display: 'flex',
            flexDirection: 'column'
          }} 
        />
      </ReactFlow>
    </div>
  );
}
