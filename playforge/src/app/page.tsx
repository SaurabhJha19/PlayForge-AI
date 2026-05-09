"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen bg-black text-white overflow-hidden flex flex-col items-center justify-center relative">
      {/* Background glow effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] rounded-full bg-cyan-600/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-fuchsia-600/20 blur-[120px] pointer-events-none" />

      <main className="z-10 flex flex-col items-center text-center px-6 max-w-4xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="space-y-4"
        >
          <div className="inline-block px-4 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 text-sm font-medium tracking-wide mb-6">
            Agentic Runtime Gameplay Composition
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500">
            PlayForge AI
          </h1>
          <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed pt-4">
            Not just another chatbot. An autonomous AI game director that interprets your intent and dynamically constructs playable interfaces, systems, and mechanics in real-time.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="flex flex-col sm:flex-row gap-4 pt-8"
        >
          <Link href="/config">
            <Button className="h-14 px-8 text-lg bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl transition-all shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:shadow-[0_0_30px_rgba(6,182,212,0.6)]">
              Generate Your Game
            </Button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="pt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-left"
        >
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
            <div className="w-12 h-12 rounded-lg bg-cyan-500/20 flex items-center justify-center mb-4">
              <span className="text-cyan-400 text-2xl">🧠</span>
            </div>
            <h3 className="text-xl font-bold mb-2">Agentic Reasoning</h3>
            <p className="text-gray-400">The AI director analyzes your selections to logically compose game mechanics and difficulty.</p>
          </div>
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
            <div className="w-12 h-12 rounded-lg bg-fuchsia-500/20 flex items-center justify-center mb-4">
              <span className="text-fuchsia-400 text-2xl">⚡</span>
            </div>
            <h3 className="text-xl font-bold mb-2">Runtime Generation</h3>
            <p className="text-gray-400">Gameplay systems are built dynamically on-the-fly, not loaded from pre-made templates.</p>
          </div>
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
            <div className="w-12 h-12 rounded-lg bg-purple-500/20 flex items-center justify-center mb-4">
              <span className="text-purple-400 text-2xl">🎮</span>
            </div>
            <h3 className="text-xl font-bold mb-2">Dynamic UI</h3>
            <p className="text-gray-400">HUDs, minimaps, and controls adapt in real-time based on the active AI-generated ruleset.</p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
