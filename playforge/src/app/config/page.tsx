"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useGameStore, GameConfig } from "@/store/gameStore";
import { generateGameParams } from "@/app/actions/generateGame";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const options = {
  genre: ["Space Shooter", "Platformer", "Maze Runner", "Survival", "Puzzle"],
  theme: ["Cyberpunk", "Medieval", "Space", "Post-Apocalyptic", "Fantasy"],
  difficulty: ["Easy", "Medium", "Hard", "Insane"],
  mechanics: ["Gravity Shift", "Double Jump", "Time Freeze", "Enemy Waves", "Energy Shield", "Fog of War", "Teleportation"],
  environment: ["Open Arena", "Dungeon", "Endless Scroller", "Multi-Level Map"],
  objective: ["Survival", "Reach Exit", "Score Attack", "Defeat Boss", "Collect Resources"],
};

export default function ConfigPage() {
  const router = useRouter();
  const { config, setConfig, setIsGenerating, setAiOutput, clearAgentReasoning } = useGameStore();
  const [localConfig, setLocalConfig] = useState<GameConfig>(config);

  const toggleMechanic = (mechanic: string) => {
    setLocalConfig((prev) => {
      const mechanics = prev.mechanics.includes(mechanic)
        ? prev.mechanics.filter((m) => m !== mechanic)
        : [...prev.mechanics, mechanic];
      return { ...prev, mechanics };
    });
  };

  const handleGenerate = async () => {
    setConfig(localConfig);
    setIsGenerating(true);
    clearAgentReasoning();
    router.push("/play");
    
    // Call the AI generation action
    const aiResponse = await generateGameParams(localConfig);
    setAiOutput(aiResponse);
    setIsGenerating(false);
  };

  return (
    <div className="min-h-screen bg-zinc-950 p-6 relative">
      {/* Background glow effects */}
      <div className="absolute top-0 right-0 w-[30vw] h-[30vw] rounded-full bg-fuchsia-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[30vw] h-[30vw] rounded-full bg-cyan-600/10 blur-[120px] pointer-events-none" />

      <div className="max-w-5xl mx-auto z-10 relative">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center">
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500">
            Configure Your Game
          </h1>
          <p className="text-gray-400 mt-2">Select your preferences and let the AI director build the world.</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Genre */}
          <ConfigSection title="Genre">
            {options.genre.map((item) => (
              <OptionCard
                key={item}
                label={item}
                selected={localConfig.genre === item}
                onClick={() => setLocalConfig({ ...localConfig, genre: item })}
              />
            ))}
          </ConfigSection>

          {/* Theme */}
          <ConfigSection title="Theme">
            {options.theme.map((item) => (
              <OptionCard
                key={item}
                label={item}
                selected={localConfig.theme === item}
                onClick={() => setLocalConfig({ ...localConfig, theme: item })}
              />
            ))}
          </ConfigSection>

          {/* Objective */}
          <ConfigSection title="Objective">
            {options.objective.map((item) => (
              <OptionCard
                key={item}
                label={item}
                selected={localConfig.objective === item}
                onClick={() => setLocalConfig({ ...localConfig, objective: item })}
              />
            ))}
          </ConfigSection>

          {/* Environment */}
          <ConfigSection title="Environment">
            {options.environment.map((item) => (
              <OptionCard
                key={item}
                label={item}
                selected={localConfig.environment === item}
                onClick={() => setLocalConfig({ ...localConfig, environment: item })}
              />
            ))}
          </ConfigSection>

          {/* Difficulty */}
          <ConfigSection title="Difficulty">
            {options.difficulty.map((item) => (
              <OptionCard
                key={item}
                label={item}
                selected={localConfig.difficulty === item}
                onClick={() => setLocalConfig({ ...localConfig, difficulty: item })}
                variant={item === "Insane" ? "danger" : "default"}
              />
            ))}
          </ConfigSection>

          {/* Mechanics */}
          <ConfigSection title="Gameplay Mechanics (Multi-select)">
            {options.mechanics.map((item) => (
              <OptionCard
                key={item}
                label={item}
                selected={localConfig.mechanics.includes(item)}
                onClick={() => toggleMechanic(item)}
                multi
              />
            ))}
          </ConfigSection>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 flex justify-center pb-12"
        >
          <Button
            onClick={handleGenerate}
            disabled={!localConfig.genre || !localConfig.theme || !localConfig.objective || !localConfig.environment || !localConfig.difficulty}
            className="h-16 px-12 text-xl bg-gradient-to-r from-cyan-500 to-fuchsia-600 hover:from-cyan-400 hover:to-fuchsia-500 text-white font-bold rounded-2xl transition-all shadow-[0_0_20px_rgba(217,70,239,0.4)] hover:shadow-[0_0_40px_rgba(217,70,239,0.7)]"
          >
            Forge Game Runtime ⚡
          </Button>
        </motion.div>
      </div>
    </div>
  );
}

function ConfigSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="bg-zinc-900/50 border-zinc-800 backdrop-blur p-6 flex flex-col gap-3">
      <h3 className="text-lg font-semibold text-cyan-50 mb-2 border-b border-zinc-800 pb-2">{title}</h3>
      <div className="flex flex-wrap gap-2">{children}</div>
    </Card>
  );
}

function OptionCard({
  label,
  selected,
  onClick,
  variant = "default",
  multi = false,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
  variant?: "default" | "danger";
  multi?: boolean;
}) {
  const isDanger = variant === "danger";
  const selectedClass = selected
    ? isDanger
      ? "bg-red-500/20 border-red-500 text-red-100 shadow-[0_0_10px_rgba(239,68,68,0.3)]"
      : "bg-cyan-500/20 border-cyan-400 text-cyan-50 shadow-[0_0_10px_rgba(34,211,238,0.3)]"
    : "bg-zinc-950/50 border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:bg-zinc-800/50";

  return (
    <button
      onClick={onClick}
      className={`px-3 py-2 rounded-lg border transition-all duration-200 text-sm font-medium ${selectedClass}`}
    >
      {label} {multi && selected && <span className="ml-1 text-xs">✓</span>}
    </button>
  );
}
