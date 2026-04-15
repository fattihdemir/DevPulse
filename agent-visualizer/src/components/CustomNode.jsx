import { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Bot, User, Cpu } from 'lucide-react';
import { useAgentContext } from '../store/AgentContext';

export default memo(({ id, data }) => {
  const { state, dispatch } = useAgentContext();
  const isSelected = state.selectedAgentId === id;
  const shapeClass = `shape-${data.shape || 'circle'}`;

  const renderIcon = () => {
    if (data.shape === 'square') return <Cpu size={14} color={data.color} />;
    if (data.shape === 'diamond') return <User size={14} color={data.color} />;
    return <Bot size={14} color={data.color} />;
  };

  return (
    <div 
      className={`agent-node ${shapeClass} ${isSelected ? 'selected' : ''}`}
      onClick={() => {
        dispatch({ type: 'SELECT_AGENT', payload: { id } });
      }}
    >
      <Handle type="target" position={Position.Top} className="!bg-transparent !border-none" />
      
      <div className="node-icon-wrapper" style={{ border: `2px solid ${data.color}` }}>
        {renderIcon()}
      </div>
      <div className="node-label" style={{ color: data.color }}>
        {data.name}
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-transparent !border-none" />
    </div>
  );
});
