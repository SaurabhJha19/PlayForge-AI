"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";
import { GameConfig } from "@/store/gameStore";

const apiKey = process.env.GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(apiKey);

export async function generateGameParams(config: GameConfig) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
      You are an elite AI Game Director orchestrating a dynamic runtime game.
      A user has requested a game with the following configuration:
      Genre: ${config.genre}
      Theme: ${config.theme}
      Difficulty: ${config.difficulty}
      Mechanics: ${config.mechanics.join(", ")}
      Environment: ${config.environment}
      Objective: ${config.objective}

      Return ONLY valid JSON without markdown formatting like \`\`\`json:
      {
        "gameType": "string (space_shooter, platformer, maze_runner, survival, puzzle)",
        "theme": "string",
        "themeColors": {
          "primary": "hex code (e.g. 0x22d3ee)",
          "secondary": "hex code",
          "background": "hex code",
          "particle": "hex code"
        },
        "difficulty": {
          "enemySpawnRate": number,
          "playerHealth": number,
          "enemySpeed": number,
          "damageMultiplier": number
        },
        "mechanicsConfig": {
          "gravityInverted": boolean,
          "hasDoubleJump": boolean,
          "timeFreezeEnabled": boolean,
          "timeFreezeCooldown": number,
          "hasEnergyShield": boolean,
          "shieldDuration": number,
          "teleportEnabled": boolean,
          "teleportDistance": number,
          "fogOfWarEnabled": boolean,
          "fogRadius": number
        },
        "ui": {
          "hud": boolean,
          "miniMap": boolean,
          "energyBar": boolean,
          "cooldownTimer": boolean,
          "objectiveTracker": boolean,
          "warningSystem": boolean,
          "survivalTimer": boolean,
          "waveCounter": boolean,
          "keyTracker": boolean,
          "healthBar": boolean
        },
        "environment": {
          "style": "string (cyberpunk, medieval, space, post_apocalyptic, fantasy)",
          "hazards": boolean,
          "lighting": "string"
        },
        "gameplayRules": {
          "waveScaling": boolean,
          "bossSpawn": boolean,
          "winCondition": "string"
        },
        "reasoning": ["string array explaining 4 agentic design decisions"]
      }
    `;

    if (!apiKey) {
      console.warn("No GEMINI_API_KEY found, simulating AI response.");
      return simulateAIResponse(config);
    }

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    
    return JSON.parse(cleanText);
  } catch (error) {
    console.error("AI Generation Error:", error);
    return simulateAIResponse(config);
  }
}

function simulateAIResponse(config: GameConfig) {
  const gameTypeStr = config.genre.toLowerCase().replace(/ /g, "_");
  
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const themeColors: Record<string, any> = {
    cyberpunk: { primary: "0x22d3ee", secondary: "0xd946ef", background: "0x09090b", particle: "0x06b6d4" },
    medieval: { primary: "0xd97706", secondary: "0x78716c", background: "0x292524", particle: "0xfcd34d" },
    space: { primary: "0x3b82f6", secondary: "0x9333ea", background: "0x020617", particle: "0xffffff" },
    "post-apocalyptic": { primary: "0xb45309", secondary: "0x4ade80", background: "0x1c1917", particle: "0x78716c" },
    fantasy: { primary: "0xa855f7", secondary: "0xfcd34d", background: "0x1e1b4b", particle: "0xc084fc" }
  };
  const colors = themeColors[config.theme.toLowerCase()] || themeColors.space;

  const mechanicsConfig = {
    gravityInverted: config.mechanics.includes("Gravity Shift"),
    hasDoubleJump: config.mechanics.includes("Double Jump"),
    timeFreezeEnabled: config.mechanics.includes("Time Freeze"),
    timeFreezeCooldown: 5000,
    hasEnergyShield: config.mechanics.includes("Energy Shield"),
    shieldDuration: 3000,
    teleportEnabled: config.mechanics.includes("Teleportation"),
    teleportDistance: 150,
    fogOfWarEnabled: config.mechanics.includes("Fog of War"),
    fogRadius: 120
  };

  const ui = {
    hud: true,
    miniMap: config.genre === "Maze Runner",
    energyBar: config.mechanics.includes("Energy Shield") || config.mechanics.includes("Teleportation"),
    cooldownTimer: config.mechanics.includes("Time Freeze"),
    objectiveTracker: config.genre === "Puzzle",
    warningSystem: config.difficulty === "Insane" || config.objective === "Defeat Boss",
    survivalTimer: config.genre === "Survival",
    waveCounter: config.mechanics.includes("Enemy Waves") || config.genre === "Space Shooter",
    keyTracker: config.genre === "Maze Runner",
    healthBar: config.genre === "Survival" || config.difficulty === "Insane"
  };

  return {
    gameType: gameTypeStr,
    theme: config.theme.toLowerCase(),
    themeColors: colors,
    difficulty: {
      enemySpawnRate: config.difficulty === "Hard" ? 2.0 : config.difficulty === "Insane" ? 3.5 : 1.0,
      playerHealth: config.difficulty === "Easy" ? 100 : config.difficulty === "Medium" ? 75 : 50,
      enemySpeed: config.difficulty === "Easy" ? 0.8 : config.difficulty === "Medium" ? 1.0 : config.difficulty === "Hard" ? 1.5 : 2.0,
      damageMultiplier: config.difficulty === "Hard" ? 1.5 : config.difficulty === "Insane" ? 2.0 : 1.0
    },
    mechanics: config.mechanics,
    mechanicsConfig,
    ui,
    environment: {
      style: config.theme.toLowerCase().replace(/ /g, "_"),
      hazards: config.difficulty === "Hard" || config.difficulty === "Insane",
      lighting: config.mechanics.includes("Fog of War") ? "dark" : "normal"
    },
    gameplayRules: {
      waveScaling: config.mechanics.includes("Enemy Waves") || config.genre === "Survival",
      bossSpawn: config.objective === "Defeat Boss",
      winCondition: config.objective
    },
    reasoning: [
      `${config.genre} framework selected. Instantiating modular ${config.genre.toLowerCase()} engine.`,
      `Theme adapted to ${config.theme}. Applying specific color palettes and particle emission rules.`,
      `Mechanics engine parsed. Injected ${config.mechanics.length} active physics modifiers.`,
      `UI composite assembled based on mechanical needs (e.g., tracking keys, energy, timers).`
    ]
  };
}
