"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/store/gameStore";
import dynamic from "next/dynamic";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";
import Link from "next/link";
import { Button } from "./ui/button";

const PhaserGame = dynamic(() => import("./PhaserGame"), { ssr: false });

export default function GameInterface() {
  const { isGenerating, aiOutput, config } = useGameStore();
  const [loadingText, setLoadingText] = useState("Initializing Agentic Director...");

  useEffect(() => {
    if (isGenerating) {
      const texts = [
        "Analyzing configuration intent...",
        "Composing gameplay mechanics...",
        "Balancing difficulty modifiers...",
        "Generating runtime UI layout...",
        "Orchestrating game world...",
      ];
      let i = 0;
      const interval = setInterval(() => {
        i = (i + 1) % texts.length;
        setLoadingText(texts[i]);
      }, 1200);
      return () => clearInterval(interval);
    }
  }, [isGenerating]);

  if (isGenerating || !aiOutput) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-950 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40vw] h-[40vw] rounded-full bg-cyan-600/10 blur-[100px]" />
        
        <div className="z-10 flex flex-col items-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="w-24 h-24 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full mb-8"
          />
          <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-400 animate-pulse">
            {loadingText}
          </h2>
          <p className="text-zinc-500 mt-4 text-sm max-w-md text-center">
            The AI is dynamically building systems that don&apos;t exist yet, adapting to your specific choices: {config.genre} in a {config.theme} setting.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col lg:flex-row bg-black">
      {/* Main Game Area */}
      <div className="flex-1 relative border-r border-zinc-800 flex flex-col">
        <header className="h-14 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur flex items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <span className="font-bold text-cyan-400">PlayForge Runtime</span>
            <Badge variant="outline" className="border-cyan-500/30 text-cyan-200 bg-cyan-500/10">
              {aiOutput.gameType}
            </Badge>
          </div>
          <Link href="/config">
            <Button variant="ghost" size="sm" className="text-zinc-400 hover:text-white">
              End Session
            </Button>
          </Link>
        </header>
        
        <div className="flex-1 relative overflow-hidden">
          {/* Runtime UI Overlay based on AI output */}
          <RuntimeUIOverlay aiOutput={aiOutput} />
          
          {/* Phaser Canvas Container */}
          <div className="absolute inset-0 z-0">
            <PhaserGame />
          </div>
        </div>
      </div>

      {/* AI Director Reasoning Panel */}
      <div className="w-full lg:w-96 bg-zinc-950 border-l border-zinc-800 flex flex-col h-[300px] lg:h-full shrink-0">
        <div className="p-4 border-b border-zinc-800 bg-zinc-900/50">
          <h3 className="font-bold text-fuchsia-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-fuchsia-500 animate-pulse" />
            AI Director
          </h3>
          <p className="text-xs text-zinc-500 mt-1">Real-time reasoning & adjustments</p>
        </div>
        
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {/* Initial generation reasoning */}
            {aiOutput.reasoning && aiOutput.reasoning.map((reason: string, i: number) => (
              <motion.div
                key={`reason-${i}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.3 }}
                className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm"
              >
                <div className="flex items-start gap-2">
                  <span className="text-cyan-500 mt-0.5">↳</span>
                  <span className="text-zinc-300">{reason}</span>
                </div>
              </motion.div>
            ))}

            {/* In a real app we'd push live runtime events here via Zustand */}
            <LiveReasoningFeed />
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function RuntimeUIOverlay({ aiOutput }: { aiOutput: any }) {
  // Dynamically render UI based on AI decisions
  const { ui } = aiOutput;
  
  if (!ui) return null;

  return (
    <div className="absolute inset-0 z-10 pointer-events-none p-4 flex flex-col justify-between">
      {/* Top HUD */}
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-2">
          {ui.hud && (
            <div className="bg-black/40 backdrop-blur border border-white/10 rounded-lg p-3 min-w-[150px]">
              <div className="text-xs text-zinc-400 mb-1">SCORE</div>
              <div className="text-2xl font-mono font-bold text-white" id="ui-score">0000</div>
            </div>
          )}
          
          {ui.objectiveTracker && (
            <div className="bg-blue-900/40 backdrop-blur border border-blue-500/30 rounded-lg p-3 min-w-[150px]">
              <div className="text-xs text-blue-300 mb-1">OBJECTIVE</div>
              <div className="text-sm font-bold text-white" id="ui-objective">Locate Exit</div>
            </div>
          )}
          
          {ui.survivalTimer && (
            <div className="bg-red-900/40 backdrop-blur border border-red-500/30 rounded-lg p-3 min-w-[150px]">
              <div className="text-xs text-red-300 mb-1">SURVIVED</div>
              <div className="text-2xl font-mono font-bold text-white" id="ui-timer">00:00</div>
            </div>
          )}

          {ui.waveCounter && (
            <div className="bg-fuchsia-900/40 backdrop-blur border border-fuchsia-500/30 rounded-lg p-3 min-w-[150px]">
              <div className="text-xs text-fuchsia-300 mb-1">CURRENT WAVE</div>
              <div className="text-2xl font-mono font-bold text-white" id="ui-wave">1</div>
            </div>
          )}
        </div>
        
        <div className="flex flex-col gap-2 items-end">
          {ui.miniMap && (
            <div className="w-32 h-32 rounded-full bg-black/40 backdrop-blur border border-cyan-500/30 overflow-hidden relative">
              {/* Fake minimap grid */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.1)_0%,transparent_100%)]" />
              <div className="absolute top-1/2 left-1/2 w-2 h-2 -translate-x-1/2 -translate-y-1/2 bg-cyan-400 rounded-full shadow-[0_0_10px_#22d3ee]" />
            </div>
          )}

          {ui.keyTracker && (
            <div className="bg-yellow-900/40 backdrop-blur border border-yellow-500/30 rounded-lg p-3 min-w-[150px] mt-2">
              <div className="text-xs text-yellow-300 mb-1">KEYS FOUND</div>
              <div className="text-2xl font-mono font-bold text-yellow-100" id="ui-keys">0/3</div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom HUD */}
      <div className="flex justify-between items-end">
        <div className="flex flex-col gap-3">
          {ui.healthBar && (
            <div className="w-48">
              <div className="text-xs font-bold text-green-400 mb-1 tracking-wider">HULL INTEGRITY</div>
              <div className="h-3 w-full bg-zinc-900 rounded-full border border-zinc-700 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-green-600 to-green-400 w-full" id="ui-health-bar" />
              </div>
            </div>
          )}

          {ui.energyBar && (
            <div className="w-48">
              <div className="text-xs font-bold text-fuchsia-400 mb-1 tracking-wider">SHIELD ENERGY</div>
              <div className="h-3 w-full bg-zinc-900 rounded-full border border-zinc-700 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-fuchsia-600 to-fuchsia-400 w-full" id="ui-energy-bar" />
              </div>
            </div>
          )}

          {ui.cooldownTimer && (
            <div className="w-48">
              <div className="text-xs font-bold text-blue-400 mb-1 tracking-wider">TIME FREEZE COOLDOWN</div>
              <div className="h-2 w-full bg-zinc-900 rounded-full border border-zinc-700 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-600 to-blue-400 w-full" id="ui-cooldown-bar" />
              </div>
            </div>
          )}
        </div>
        
        {ui.warningSystem && (
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-500/20 border border-red-500 text-red-100 px-4 py-2 rounded-lg backdrop-blur flex items-center gap-2"
            >
              <span className="animate-pulse">⚠</span>
              <span className="text-sm font-bold tracking-wider">HIGH THREAT</span>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

function LiveReasoningFeed() {
  const { agentReasoning } = useGameStore();
  
  return (
    <>
      {agentReasoning.map((reason, i) => (
        <motion.div
          key={`live-${i}`}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-fuchsia-500/10 border border-fuchsia-500/30 rounded-lg p-3 text-sm relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-1 h-full bg-fuchsia-500" />
          <div className="flex items-start gap-2 pl-2">
            <span className="text-fuchsia-400 mt-0.5">⚡</span>
            <span className="text-zinc-200">{reason}</span>
          </div>
        </motion.div>
      ))}
    </>
  );
}
