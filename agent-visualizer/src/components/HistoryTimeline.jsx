import { useState } from 'react';
import { useAgentContext } from '../store/AgentContext';
import { Activity, ChevronDown, ChevronRight } from 'lucide-react';

export default function HistoryTimeline() {
  const { state } = useAgentContext();
  const [expandedId, setExpandedId] = useState(null);

  return (
    <div className="glass-panel sidebar left-sidebar" style={{ pointerEvents: 'auto' }}>
      <div className="sidebar-header" style={{ justifyContent: 'space-between', padding: '6px 10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Activity size={14} color="var(--accent)" /> 
          <h1 style={{ fontSize: '13px' }}>Timeline</h1>
        </div>
      </div>
      <div className="sidebar-content" style={{ paddingRight: '8px' }}>
        {state.history.length === 0 && (
          <p style={{ color: 'var(--text-muted)' }}>No activities recorded yet.</p>
        )}
        {state.history.map(item => {
          const date = new Date(item.timestamp);
          const isExpanded = expandedId === item.id;
          const isNewTask = item.action === 'System Initialized';

          return (
            <div key={item.id}>
              {isNewTask && (
                <div style={{ 
                  margin: '20px 0 10px 0', 
                  padding: '8px 10px', 
                  background: 'rgba(100, 200, 255, 0.1)', 
                  borderTop: '1px solid rgba(100, 200, 255, 0.3)',
                  borderLeft: '4px solid var(--accent)',
                  borderRadius: '4px',
                  fontWeight: 'bold',
                  color: 'white',
                  fontSize: '12px',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
                }}>
                  🏷️ NEW TASK:<br/> 
                  <span style={{color:'var(--text-muted)', fontWeight:'normal', fontSize:'11px', marginTop:'4px', display:'inline-block'}}>
                    {item.details.split('"')[1] || item.details}
                  </span>
                </div>
              )}
              <div 
                className="history-item" 
                style={{ cursor: 'pointer', marginTop: isNewTask ? '0px' : undefined }}
                onClick={() => setExpandedId(isExpanded ? null : item.id)}
              >
                <div className="history-time">
                  <span style={{ fontWeight: 600, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {isExpanded ? <ChevronDown size={14}/> : <ChevronRight size={14}/>}
                    {item.user} ({item.agentId === 'system' ? 'System' : `ID: ${item.agentId.slice(0,6)}`})
                  </span>
                  <span>{date.toLocaleTimeString()}</span>
                </div>
                <div style={{ color: 'var(--text-main)', marginTop: '4px', paddingLeft: '18px' }}>{item.action}</div>
                
                {isExpanded && (
                  <div style={{ marginTop: '8px', padding: '10px', background: 'rgba(0,0,0,0.3)', borderRadius: '6px', fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: '18px', borderLeft: '2px solid var(--glass-border)' }}>
                      <div style={{ marginBottom: '6px' }}><strong>Details:</strong> {item.details}</div>
                      <div><strong>Timestamp:</strong> {date.toLocaleString()}</div>
                      <div><strong>Agent:</strong> {item.user}</div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
