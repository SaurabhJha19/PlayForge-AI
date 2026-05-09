import { create } from 'zustand';

export type GameConfig = {
  genre: string;
  theme: string;
  difficulty: string;
  mechanics: string[];
  environment: string;
  objective: string;
};

export type GameState = {
  config: GameConfig;
  setConfig: (config: Partial<GameConfig>) => void;
  isGenerating: boolean;
  setIsGenerating: (isGenerating: boolean) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  aiOutput: any | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setAiOutput: (output: any) => void;
  agentReasoning: string[];
  addAgentReasoning: (reasoning: string) => void;
  clearAgentReasoning: () => void;
};

export const useGameStore = create<GameState>((set) => ({
  config: {
    genre: 'Space Shooter',
    theme: 'Cyberpunk',
    difficulty: 'Medium',
    mechanics: [],
    environment: 'Open Arena',
    objective: 'Reach Exit',
  },
  setConfig: (newConfig) => set((state) => ({ config: { ...state.config, ...newConfig } })),
  isGenerating: false,
  setIsGenerating: (isGenerating) => set({ isGenerating }),
  aiOutput: null,
  setAiOutput: (aiOutput) => set({ aiOutput }),
  agentReasoning: [],
  addAgentReasoning: (reasoning) => set((state) => ({ agentReasoning: [...state.agentReasoning, reasoning] })),
  clearAgentReasoning: () => set({ agentReasoning: [] }),
}));
