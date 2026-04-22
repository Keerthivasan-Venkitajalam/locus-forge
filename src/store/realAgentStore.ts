import { create } from 'zustand';

export interface Sandbox {
  id: string;
  status: 'starting' | 'running' | 'stopped' | 'error';
  port: number;
  url?: string;
  createdAt: number;
}

export interface GeneratedFile {
  path: string;
  content: string;
}

export interface AgentLog {
  id: string;
  timestamp: number;
  level: 'info' | 'success' | 'warning' | 'error';
  message: string;
  agentId: string;
}

export interface RealAgentState {
  sandboxId: string | null;
  sandboxes: Sandbox[];
  generatedFiles: Record<string, GeneratedFile[]>;
  logs: AgentLog[];
  isGenerating: boolean;
  isCreatingSandbox: boolean;
  error: string | null;
  
  setSandbox: (sandbox: Sandbox) => void;
  updateSandboxStatus: (sandboxId: string, status: Sandbox['status']) => void;
  addGeneratedFile: (sandboxId: string, path: string, content: string) => void;
  addLog: (log: Omit<AgentLog, 'id' | 'timestamp'>) => void;
  setGenerating: (isGenerating: boolean) => void;
  setCreatingSandbox: (isCreating: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useRealAgentStore = create<RealAgentState>((set) => ({
  sandboxId: null,
  sandboxes: [],
  generatedFiles: {},
  logs: [],
  isGenerating: false,
  isCreatingSandbox: false,
  error: null,
  
  setSandbox: (sandbox) => set((state) => ({ 
    sandboxId: sandbox.id,
    sandboxes: [...state.sandboxes, sandbox]
  })),
  
  updateSandboxStatus: (sandboxId, status) => set((state) => ({
    sandboxes: state.sandboxes.map(s => 
      s.id === sandboxId ? { ...s, status } : s
    )
  })),
  
  addGeneratedFile: (sandboxId, path, content) => 
    set((state) => {
      const existing = state.generatedFiles[sandboxId] || [];
      return {
        generatedFiles: {
          ...state.generatedFiles,
          [sandboxId]: [...existing, { path, content }]
        }
      };
    }),
  
  addLog: (log) => set((state) => ({
    logs: [...state.logs, {
      ...log,
      id: `${Date.now()}-${Math.random()}`,
      timestamp: Date.now()
    }]
  })),
  
  setGenerating: (isGenerating) => set({ isGenerating }),
  setCreatingSandbox: (isCreating) => set({ isCreatingSandbox: isCreating }),
  setError: (error) => set({ error }),
  
  reset: () => set({
    sandboxId: null,
    sandboxes: [],
    generatedFiles: {},
    logs: [],
    isGenerating: false,
    isCreatingSandbox: false,
    error: null,
  }),
}));
