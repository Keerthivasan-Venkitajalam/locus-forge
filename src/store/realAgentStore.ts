import { create } from 'zustand';

export interface RealAgentState {
  sandboxId: string | null;
  sandboxUrl: string | null;
  generatedFiles: Record<string, string>;
  isGenerating: boolean;
  isCreatingSandbox: boolean;
  error: string | null;
  
  setSandbox: (sandboxId: string, sandboxUrl: string) => void;
  addGeneratedFile: (path: string, content: string) => void;
  setGenerating: (isGenerating: boolean) => void;
  setCreatingSandbox: (isCreating: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useRealAgentStore = create<RealAgentState>((set) => ({
  sandboxId: null,
  sandboxUrl: null,
  generatedFiles: {},
  isGenerating: false,
  isCreatingSandbox: false,
  error: null,
  
  setSandbox: (sandboxId, sandboxUrl) => set({ sandboxId, sandboxUrl }),
  addGeneratedFile: (path, content) => 
    set((state) => ({ 
      generatedFiles: { ...state.generatedFiles, [path]: content } 
    })),
  setGenerating: (isGenerating) => set({ isGenerating }),
  setCreatingSandbox: (isCreating) => set({ isCreatingSandbox: isCreating }),
  setError: (error) => set({ error }),
  reset: () => set({
    sandboxId: null,
    sandboxUrl: null,
    generatedFiles: {},
    isGenerating: false,
    isCreatingSandbox: false,
    error: null,
  }),
}));
