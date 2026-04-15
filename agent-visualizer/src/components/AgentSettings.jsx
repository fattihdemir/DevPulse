import { useAgentContext } from '../store/AgentContext';
import { Settings, Trash2 } from 'lucide-react';

export default function AgentSettings() {
  const { state, dispatch } = useAgentContext();
  const selectedAgent = state.agents.find(a => a.id === state.selectedAgentId);

  if (!selectedAgent) {
    return (
      <div className="glass-panel sidebar right-sidebar" style={{ pointerEvents: 'auto' }}>
        <div className="sidebar-header" style={{ padding: '6px 10px' }}>
          <Settings size={14} color="var(--accent)" /> 
          <h1 style={{ fontSize: '13px', margin: 0 }}>System Architecture</h1>
        </div>
        <div className="sidebar-content" style={{ padding: '10px' }}>
          
          <div style={{ background: state.isAutoMode ? 'rgba(245, 158, 11, 0.15)' : 'rgba(0,0,0,0.3)', padding: '12px', borderRadius: '8px', border: state.isAutoMode ? '1px solid #f59e0b' : '1px solid rgba(255,255,255,0.05)', marginBottom: '16px', transition: 'all 0.3s' }}>
             <h3 style={{ fontSize: '12px', color: state.isAutoMode ? '#f59e0b' : '#fff', marginBottom: '8px' }}>Autopilot Mode (Auto-GPT)</h3>
             <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '10px' }}>AI creates the team on the map according to the task and builds its network.</p>
             <button 
                className="btn btn-primary" 
                style={{ width: '100%', fontSize: '11px', padding: '6px', background: state.isAutoMode ? '#f59e0b' : '' }} 
                onClick={() => dispatch({ type: 'ENABLE_AUTO_MODE' })}
             >
                {state.isAutoMode ? 'Currently Active (Autopilot)' : 'Activate Autopilot'}
             </button>
          </div>

          <div style={{ background: !state.isAutoMode ? 'rgba(59, 130, 246, 0.15)' : 'rgba(0,0,0,0.3)', padding: '12px', borderRadius: '8px', border: !state.isAutoMode ? '1px solid var(--accent)' : '1px solid rgba(255,255,255,0.05)', transition: 'all 0.3s' }}>
             <h3 style={{ fontSize: '12px', color: !state.isAutoMode ? 'var(--accent)' : '#fff', marginBottom: '8px' }}>Studio Mode (CrewAI)</h3>
             <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '10px' }}>Clears the board. The task is locked only to the specialists you added manually.</p>
             <button 
                className="btn btn-secondary" 
                style={{ width: '100%', fontSize: '11px', padding: '6px', background: !state.isAutoMode ? 'var(--accent)' : '', color: !state.isAutoMode ? 'white' : '' }} 
                onClick={() => dispatch({ type: 'ENABLE_STUDIO_MODE' })}
             >
                 {!state.isAutoMode ? 'Currently Active (Studio)' : 'Return to Studio'}
             </button>
          </div>

          <p style={{ color: 'var(--text-muted)', fontSize: '10px', marginTop: '20px', textAlign: 'center' }}>Click on an agent on the map to see its individual settings.</p>
        </div>
      </div>
    );
  }

  const { data, id } = selectedAgent;
  const updateProps = (key, value) => {
    dispatch({ type: 'UPDATE_AGENT', payload: { id, data: { [key]: value } }});
  };

  const deleteAgent = () => {
    const updatedAgents = state.agents.filter(a => a.id !== id);
    const updatedEdges = state.edges.filter(e => e.source !== id && e.target !== id);
    dispatch({ type: 'UPDATE_NODES', payload: { nodes: updatedAgents } });
    dispatch({ type: 'UPDATE_EDGES', payload: { edges: updatedEdges } });
    dispatch({ type: 'SELECT_AGENT', payload: { id: null } });
    dispatch({ type: 'LOG_EVENT', payload: { action: `Terminated Agent: ${data.name}`, agentId: 'system' } });
  };

  return (
    <div className="glass-panel sidebar right-sidebar" style={{ pointerEvents: 'auto' }}>
      <div className="sidebar-header" style={{ padding: '6px 10px' }}><Settings size={14} color="var(--accent)" /> <h1 style={{ fontSize: '13px', margin: 0 }}>Properties</h1></div>
      <div className="sidebar-content" style={{ gap: '6px' }}>
        <div className="settings-group">
          <label>Agent Name</label>
          <input 
            value={data.name} 
            onChange={e => updateProps('name', e.target.value)} 
            placeholder="e.g. Master Controller"
          />
        </div>
        
        <div className="settings-group">
          <label>Shape</label>
          <select value={data.shape} onChange={e => updateProps('shape', e.target.value)}>
            <option value="circle">Circle Node (Bot)</option>
            <option value="square">Square Node (System)</option>
            <option value="diamond">Diamond Node (User)</option>
          </select>
        </div>

        <div className="settings-group">
          <label>Theme Color</label>
          <div className="color-options">
            {['#3b82f6', '#10b981', '#8b5cf6', '#ef4444', '#f59e0b', '#ec4899', '#06b6d4', '#eab308'].map(color => (
              <div 
                key={color} 
                className={`color-swatch ${data.color === color ? 'selected' : ''}`}
                style={{ backgroundColor: color }}
                onClick={() => updateProps('color', color)}
              />
            ))}
          </div>
        </div>

        <div style={{ flexGrow: 1 }} />

        <div className="settings-group">
          <button className="btn btn-danger" onClick={deleteAgent}>
            <Trash2 size={16} /> Terminate Agent
          </button>
        </div>
      </div>
    </div>
  );
}
