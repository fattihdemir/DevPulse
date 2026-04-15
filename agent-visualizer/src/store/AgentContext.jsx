import { createContext, useReducer, useContext } from 'react';

const AgentContext = createContext();

const initialState = {
  agents: [
    { id: 'master-node', type: 'agentNode', position: { x: 250, y: 150 }, data: { name: 'Manager Agent', color: '#8b5cf6', shape: 'circle' } },
    { id: 'worker-node-1', type: 'agentNode', position: { x: 600, y: 100 }, data: { name: 'Developer Agent', color: '#3b82f6', shape: 'square' } },
    { id: 'worker-node-2', type: 'agentNode', position: { x: 600, y: 300 }, data: { name: 'QA Agent', color: '#10b981', shape: 'diamond' } }
  ],
  edges: [
    { id: 'e1-2', source: 'master-node', target: 'worker-node-1', animated: true, style: { stroke: '#475569', strokeWidth: 2 } },
    { id: 'e1-3', source: 'master-node', target: 'worker-node-2', animated: true, style: { stroke: '#475569', strokeWidth: 2 } }
  ],
  history: [
    { id: Date.now().toString(), timestamp: new Date().toISOString(), agentId: 'system', action: 'System Initialized', details: 'Initial bootstrap of the visualization system.', user: 'Admin' }
  ],
  selectedAgentId: null,
  isAutoMode: false
};

function agentReducer(state, action) {
  const addLog = (history, actionDesc, agentId, details = 'Standard operation', user = 'User') => {
    return [{ id: Math.random().toString(), timestamp: new Date().toISOString(), agentId, action: actionDesc, details, user }, ...history].slice(0, 500);
  };

  switch (action.type) {
    case 'SELECT_AGENT':
      return { ...state, selectedAgentId: action.payload.id };
    
    case 'UPDATE_AGENT':
      return {
        ...state,
        agents: state.agents.map(a => 
          a.id === action.payload.id 
            ? { ...a, data: { ...a.data, ...action.payload.data } } 
            : a
        ),
        history: addLog(state.history, `Updated agent settings`, action.payload.id, `Modified properties of Agent ${action.payload.id}`, 'User')
      };

    case 'ADD_AGENT':
      return {
        ...state,
        agents: [...state.agents, action.payload.agent],
        history: addLog(state.history, `Added new agent: ${action.payload.agent.data.name}`, action.payload.agent.id, `Agent ${action.payload.agent.id} joined the network.`, 'User')
      };

    case 'UPDATE_EDGES':
      return { ...state, edges: action.payload.edges };

    case 'UPDATE_NODES':
      return { ...state, agents: action.payload.nodes };

    case 'LOG_EVENT':
      return {
        ...state,
        history: addLog(state.history, action.payload.action, action.payload.agentId, action.payload.details, action.payload.user)
      };

    case 'ENABLE_AUTO_MODE': {
      return {
         ...state,
         isAutoMode: true,
         agents: [
            { id: 'master-node', type: 'agentNode', position: { x: 350, y: 150 }, data: { name: 'Auto-Orchestrator', color: '#f59e0b', shape: 'diamond' } }
         ],
         edges: [],
         history: addLog(state.history, 'Autopilot Architecture Active', 'system', 'AI has autonomously taken over the map. The map will be redrawn based on the task.', 'System Admin'),
         selectedAgentId: null
      };
    }

    case 'BUILD_AUTO_GRAPH': {
      const files = action.payload.files || [];
      const autoAgents = [
        { id: 'master-node', type: 'agentNode', position: { x: 350, y: 50 }, data: { name: 'Super AI Orchestrator', color: '#f59e0b', shape: 'diamond' } }
      ];
      const autoEdges = [];
      
      // Tespit Edilen Görev Roller (Benzersiz ajanlar yaratılacak)
      const hasUI = files.some(f => f.endsWith('.css') || f.endsWith('.html'));
      const hasLogic = files.some(f => f.endsWith('.js') || f.endsWith('.ts'));
      const hasBackend = files.some(f => f.endsWith('.py') || f.endsWith('.php') || f.endsWith('.go') || f.endsWith('.cs'));
      const hasOther = !hasUI && !hasLogic && !hasBackend;

      const activeRoles = [];
      if (hasUI) activeRoles.push({ id: 'role-ui', name: 'UI/UX Designer', color: '#ec4899' });
      if (hasLogic) activeRoles.push({ id: 'role-logic', name: 'Frontend Engineer', color: '#eab308' });
      if (hasBackend) activeRoles.push({ id: 'role-backend', name: 'Backend Engineer', color: '#10b981' });
      if (hasOther) activeRoles.push({ id: 'role-general', name: 'General Developer', color: '#3b82f6' });

      // Dinamik pozisyon hesaplama (Yan yana orta hatta dizeceğiz)
      const totalRoles = activeRoles.length;
      const startX = 350 - ((totalRoles - 1) * 80); // Merkezden sağa sola dağıt

      activeRoles.forEach((role, idx) => {
         autoAgents.push({
           id: role.id,
           type: 'agentNode',
           position: { x: startX + (idx * 160), y: 220 },
           data: { name: role.name, color: role.color, shape: 'square' }
         });
         
         // Master'dan rollere kablo çek
         autoEdges.push({
           id: `e-${idx}`, source: 'master-node', target: role.id, animated: true, style: { stroke: '#475569', strokeWidth: 2 }
         });
      });

      // Kalite Kontrol Ajanını (QA) en alta ekle
      const qaId = 'qa-node';
      autoAgents.push({
         id: qaId, type: 'agentNode', position: { x: 350, y: 400 }, data: { name: 'Code QA Reviewer', color: '#8b5cf6', shape: 'circle' }
      });

      // Her Rol uzmanından çıkan kodları QA Uzmanına çek
      activeRoles.forEach((role, idx) => {
         autoEdges.push({
           id: `q-${idx}`, source: role.id, target: qaId, animated: true, style: { stroke: '#475569', strokeWidth: 2 }
         });
      });

      return {
         ...state,
         agents: autoAgents,
         edges: autoEdges,
         history: addLog(state.history, 'Dynamic Network Created', 'system', `Deployed ${activeRoles.length} specialist agents based on task file types.`, 'System')
      };
    }

    case 'ENABLE_STUDIO_MODE': {
      return {
         ...state,
         isAutoMode: false,
         agents: [
             { id: 'master-node', type: 'agentNode', position: { x: 250, y: 150 }, data: { name: 'Manager Agent', color: '#8b5cf6', shape: 'circle' } }
         ],
         edges: [],
         history: addLog(state.history, 'Studio Architecture Active', 'system', 'Manual control: Board cleared. System is at your command.', 'System Admin'),
         selectedAgentId: null
      };
    }

    case 'AUTO_WIRE_MANUAL_NODES': {
      if (state.agents.length < 2) return state; // Bağlayacak bir şey yok

      const newEdges = [];
      const masterNode = state.agents[0]; // İlk düğümü takım lideri kabul et

      for (let i = 1; i < state.agents.length; i++) {
         const targetNode = state.agents[i];
         const edgeExists = state.edges.some(e => 
             (e.source === masterNode.id && e.target === targetNode.id) || 
             (e.target === masterNode.id && e.source === targetNode.id)
         );
         
         if (!edgeExists) {
            newEdges.push({
               id: `auto-wire-${masterNode.id}-${targetNode.id}`,
               source: masterNode.id,
               target: targetNode.id,
               animated: true,
               style: { stroke: '#475569', strokeWidth: 2 }
            });
         }
      }

      if (newEdges.length === 0) return state;

      return {
         ...state,
         edges: [...state.edges, ...newEdges],
         history: addLog(state.history, 'Autonomous Connection Established', 'system', 'Floating team members in the Studio were instantly and autonomously connected for the task.', 'System')
      };
    }

    default:
      return state;
  }
}

export function AgentProvider({ children }) {
  const [state, dispatch] = useReducer(agentReducer, initialState);
  return (
    <AgentContext.Provider value={{ state, dispatch }}>
      {children}
    </AgentContext.Provider>
  );
}

export const useAgentContext = () => useContext(AgentContext);
