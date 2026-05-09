"use client";

import { useEffect, useRef } from "react";
import Phaser from "phaser";
import { useGameStore } from "@/store/gameStore";

// Base Scene with common setup logic
class BaseScene extends Phaser.Scene {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  aiOutput: any;
  player!: Phaser.Types.Physics.Arcade.ImageWithDynamicBody | Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  score: number = 0;
  startTime: number = 0;
  timeFreezeActive: boolean = false;
  lastTimeFreeze: number = 0;
  
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  init(data: { aiOutput: any }) {
    this.aiOutput = data.aiOutput;
  }

  preload() {
    const graphics = this.add.graphics();
    const primaryStr = this.aiOutput?.themeColors?.primary || "0x22d3ee";
    const primaryColor = parseInt(primaryStr.replace("#", "0x"), 16);
    const secondaryStr = this.aiOutput?.themeColors?.secondary || "0xd946ef";
    const secondaryColor = parseInt(secondaryStr.replace("#", "0x"), 16);
    const particleStr = this.aiOutput?.themeColors?.particle || "0xffffff";
    const particleColor = parseInt(particleStr.replace("#", "0x"), 16);

    // Player texture
    graphics.fillStyle(primaryColor, 1);
    graphics.fillRoundedRect(0, 0, 32, 32, 8);
    graphics.generateTexture("player_base", 32, 32);
    graphics.clear();

    // Enemy texture
    graphics.fillStyle(secondaryColor, 1);
    graphics.fillRect(0, 0, 24, 24);
    graphics.generateTexture("enemy_base", 24, 24);
    graphics.clear();

    // Projectile texture
    graphics.fillStyle(particleColor, 1);
    graphics.fillCircle(4, 4, 4);
    graphics.generateTexture("projectile", 8, 8);
    graphics.clear();
    
    // Platform / Wall texture
    graphics.fillStyle(0x3f3f46, 1);
    graphics.fillRect(0, 0, 64, 64);
    graphics.generateTexture("block", 64, 64);
    graphics.clear();

    // Key / Collectible texture
    graphics.fillStyle(0xfacc15, 1);
    graphics.fillCircle(12, 12, 12);
    graphics.generateTexture("key_item", 24, 24);
    graphics.clear();
  }

  createCommon() {
    this.startTime = this.time.now;
    const bgStr = this.aiOutput?.themeColors?.background || "0x09090b";
    this.cameras.main.setBackgroundColor(parseInt(bgStr.replace("#", "0x"), 16));
    
    // Create environment style effects based on theme
    if (this.aiOutput?.theme === "space") {
      for (let i = 0; i < 100; i++) {
        this.add.circle(Phaser.Math.Between(0, 800), Phaser.Math.Between(0, 600), Math.random() * 2, 0xffffff, Math.random() * 0.8);
      }
    } else if (this.aiOutput?.theme === "cyberpunk") {
      const grid = this.add.grid(400, 300, 800, 600, 40, 40, 0x000000, 0, parseInt(this.aiOutput?.themeColors?.primary.replace("#", "0x") || "0x22d3ee", 16), 0.1);
      grid.setDepth(-1);
    }

    this.cursors = this.input.keyboard!.createCursorKeys();
    
    if (this.aiOutput?.ui?.survivalTimer) {
      this.time.addEvent({
        delay: 1000,
        loop: true,
        callback: () => {
          const el = document.getElementById("ui-timer");
          if (el) {
            const seconds = Math.floor((this.time.now - this.startTime) / 1000);
            const m = Math.floor(seconds / 60).toString().padStart(2, "0");
            const s = (seconds % 60).toString().padStart(2, "0");
            el.innerText = `${m}:${s}`;
          }
        }
      });
    }
    
    this.events.on('updateScore', (points: number) => {
      this.score += points;
      const el = document.getElementById("ui-score");
      if (el) el.innerText = this.score.toString().padStart(4, "0");
    });
  }

  handleTimeFreeze(time: number) {
    if (!this.aiOutput?.mechanicsConfig?.timeFreezeEnabled) return;
    
    const cooldown = this.aiOutput?.mechanicsConfig?.timeFreezeCooldown || 5000;
    
    if (Phaser.Input.Keyboard.JustDown(this.input.keyboard!.addKey('F')) && time > this.lastTimeFreeze + cooldown) {
      this.timeFreezeActive = true;
      this.lastTimeFreeze = time;
      
      // Visual feedback
      const overlay = this.add.rectangle(400, 300, 800, 600, 0x3b82f6, 0.2);
      
      this.time.delayedCall(2000, () => {
        this.timeFreezeActive = false;
        overlay.destroy();
      });
    }

    // Update UI cooldown bar
    if (this.aiOutput?.ui?.cooldownTimer) {
      const el = document.getElementById("ui-cooldown-bar");
      if (el) {
        let pct = 100;
        if (time < this.lastTimeFreeze + cooldown) {
          pct = ((time - this.lastTimeFreeze) / cooldown) * 100;
        }
        el.style.width = `${pct}%`;
      }
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  handleTeleportation(time: number, player: any) {
    if (!this.aiOutput?.mechanicsConfig?.teleportEnabled) return;
    if (Phaser.Input.Keyboard.JustDown(this.input.keyboard!.addKey('SHIFT'))) {
      const dist = this.aiOutput?.mechanicsConfig?.teleportDistance || 150;
      let dx = 0; let dy = 0;
      if (this.cursors.left.isDown) dx = -dist;
      else if (this.cursors.right.isDown) dx = dist;
      if (this.cursors.up.isDown) dy = -dist;
      else if (this.cursors.down.isDown) dy = dist;

      if (dx !== 0 || dy !== 0) {
        player.x += dx;
        player.y += dy;
        // Particle effect
        const particleStr = this.aiOutput?.themeColors?.particle || "0xffffff";
        const color = parseInt(particleStr.replace("#", "0x"), 16);
        for(let i=0; i<10; i++) {
          const p = this.add.circle(player.x - dx + Math.random()*20-10, player.y - dy + Math.random()*20-10, 4, color);
          this.tweens.add({ targets: p, alpha: 0, duration: 500, onComplete: () => p.destroy() });
        }
      }
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  applyFogOfWar(target: any) {
    if (this.aiOutput?.mechanicsConfig?.fogOfWarEnabled) {
      const r = this.aiOutput?.mechanicsConfig?.fogRadius || 150;
      const maskGraphics = this.make.graphics();
      maskGraphics.fillStyle(0xffffff, 1);
      maskGraphics.fillCircle(0, 0, r);
      const mask = maskGraphics.createGeometryMask();
      this.cameras.main.setMask(mask);
      
      this.events.on('update', () => {
        maskGraphics.x = target.x;
        maskGraphics.y = target.y;
      });
    }
  }
}

// 1. Shooter Scene
class ShooterScene extends BaseScene {
  enemies!: Phaser.Physics.Arcade.Group;
  projectiles!: Phaser.Physics.Arcade.Group;
  nextSpawn: number = 0;
  wave: number = 1;
  enemiesDefeated: number = 0;

  constructor() { super("shooter_scene"); }

  create() {
    this.createCommon();
    this.player = this.physics.add.image(400, 500, "player_base");
    this.player.setCollideWorldBounds(true);
    
    this.enemies = this.physics.add.group();
    this.projectiles = this.physics.add.group();

    this.physics.add.overlap(this.projectiles, this.enemies, (p, e) => {
      p.destroy();
      e.destroy();
      this.events.emit('updateScore', 10);
      this.enemiesDefeated++;
      
      // Wave scaling
      if (this.aiOutput?.gameplayRules?.waveScaling && this.enemiesDefeated % 10 === 0) {
        this.wave++;
        const el = document.getElementById("ui-wave");
        if (el) el.innerText = this.wave.toString();
      }
    });

    this.applyFogOfWar(this.player);
  }

  update(time: number) {
    const diff = this.aiOutput?.difficulty || { enemySpeed: 1, enemySpawnRate: 1 };
    const speed = 300;
    
    this.player.setVelocity(0);
    if (this.cursors.left.isDown) this.player.setVelocityX(-speed);
    if (this.cursors.right.isDown) this.player.setVelocityX(speed);
    if (this.cursors.up.isDown) this.player.setVelocityY(-speed);
    if (this.cursors.down.isDown) this.player.setVelocityY(speed);

    // Shooting
    if (this.cursors.space.isDown && time > (this.player.getData('nextFire') || 0)) {
      const p = this.projectiles.create(this.player.x, this.player.y - 20, "projectile");
      p.setVelocityY(-500);
      this.player.setData('nextFire', time + 200);
    }

    // Spawning
    if (time > this.nextSpawn) {
      const e = this.enemies.create(Phaser.Math.Between(50, 750), 0, "enemy_base");
      const multiplier = this.aiOutput?.gameplayRules?.waveScaling ? 1 + (this.wave * 0.1) : 1;
      e.setVelocityY(150 * (diff.enemySpeed || 1) * multiplier);
      this.nextSpawn = time + (2000 / ((diff.enemySpawnRate || 1) * multiplier));
    }

    this.handleTimeFreeze(time);
    if (this.timeFreezeActive) {
      this.enemies.setVelocityY(0);
    } else {
      const multiplier = this.aiOutput?.gameplayRules?.waveScaling ? 1 + (this.wave * 0.1) : 1;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      this.enemies.getChildren().forEach((e: any) => {
        if (e.body.velocity.y === 0) e.setVelocityY(150 * (diff.enemySpeed || 1) * multiplier);
      });
    }

    this.handleTeleportation(time, this.player);
  }
}

// 2. Platformer Scene
class PlatformerScene extends BaseScene {
  platforms!: Phaser.Physics.Arcade.StaticGroup;
  jumps: number = 0;

  constructor() { super("platformer_scene"); }

  create() {
    this.createCommon();
    const inverted = this.aiOutput?.mechanicsConfig?.gravityInverted;
    
    this.player = this.physics.add.sprite(100, 450, "player_base");
    this.player.setBounce(0.1);
    this.player.setCollideWorldBounds(true);
    
    // Setup gravity dynamically
    (this.player.body as Phaser.Physics.Arcade.Body).setGravityY(inverted ? -1000 : 1000);
    
    this.platforms = this.physics.add.staticGroup();
    
    // Generate Ground and Platforms
    const yGround = inverted ? 32 : 600 - 32;
    for (let i=0; i<15; i++) {
      this.platforms.create(i * 64 + 32, yGround, "block");
    }
    
    // Jumpable platforms
    this.platforms.create(300, 450, "block");
    this.platforms.create(364, 450, "block");
    this.platforms.create(500, 300, "block");
    this.platforms.create(650, 150, "block");

    this.physics.add.collider(this.player, this.platforms);
    
    this.applyFogOfWar(this.player);
  }

  update(time: number) {
    const inverted = this.aiOutput?.mechanicsConfig?.gravityInverted;
    const hasDoubleJump = this.aiOutput?.mechanicsConfig?.hasDoubleJump;
    const speed = 250;
    
    this.player.setVelocityX(0);

    if (this.cursors.left.isDown) this.player.setVelocityX(-speed);
    if (this.cursors.right.isDown) this.player.setVelocityX(speed);

    const isTouchingFloor = inverted ? this.player.body!.blocked.up : this.player.body!.blocked.down;
    
    if (isTouchingFloor) {
      this.jumps = 0;
    }

    if (Phaser.Input.Keyboard.JustDown(this.cursors.up)) {
      if (isTouchingFloor || (hasDoubleJump && this.jumps < 1)) {
        this.player.setVelocityY(inverted ? 600 : -600);
        this.jumps++;
      }
    }

    this.handleTimeFreeze(time); // Freeze moving platforms if any exist
    this.handleTeleportation(time, this.player);
  }
}

// 3. Maze Scene
class MazeScene extends BaseScene {
  walls!: Phaser.Physics.Arcade.StaticGroup;
  keys!: Phaser.Physics.Arcade.Group;
  keysCollected: number = 0;
  totalKeys: number = 3;

  constructor() { super("maze_scene"); }

  create() {
    this.createCommon();
    this.player = this.physics.add.sprite(32, 32, "player_base");
    this.player.setCollideWorldBounds(true);

    this.walls = this.physics.add.staticGroup();
    
    // Simple Maze Generation Grid (12x9)
    const mazeLayout = [
      "111111111111",
      "100000100001",
      "101110101101",
      "100010001001",
      "111011111011",
      "100000000001",
      "101111111101",
      "100000000001",
      "111111111111"
    ];

    for (let r=0; r<mazeLayout.length; r++) {
      for (let c=0; c<mazeLayout[r].length; c++) {
        if (mazeLayout[r][c] === '1') {
          this.walls.create(c*64+32, r*64+32, "block");
        }
      }
    }
    
    this.physics.add.collider(this.player, this.walls);

    // Place keys
    this.keys = this.physics.add.group();
    this.keys.create(700, 100, "key_item");
    this.keys.create(100, 500, "key_item");
    this.keys.create(700, 500, "key_item");

    this.physics.add.overlap(this.player, this.keys, (p, k) => {
      k.destroy();
      this.keysCollected++;
      const el = document.getElementById("ui-keys");
      if (el) el.innerText = `${this.keysCollected}/${this.totalKeys}`;
      
      if (this.keysCollected >= this.totalKeys) {
        const objEl = document.getElementById("ui-objective");
        if (objEl) objEl.innerText = "Maze Solved!";
      }
    });

    this.applyFogOfWar(this.player);
  }

  update(time: number) {
    const speed = 200;
    this.player.setVelocity(0);
    if (this.cursors.left.isDown) this.player.setVelocityX(-speed);
    if (this.cursors.right.isDown) this.player.setVelocityX(speed);
    if (this.cursors.up.isDown) this.player.setVelocityY(-speed);
    if (this.cursors.down.isDown) this.player.setVelocityY(speed);

    this.handleTeleportation(time, this.player);
  }
}

// 4. Survival Scene
class SurvivalScene extends BaseScene {
  enemies!: Phaser.Physics.Arcade.Group;
  nextSpawn: number = 0;
  health: number = 100;
  
  constructor() { super("survival_scene"); }

  create() {
    this.createCommon();
    this.player = this.physics.add.sprite(400, 300, "player_base");
    this.player.setCollideWorldBounds(true);
    
    this.enemies = this.physics.add.group();
    
    this.physics.add.collider(this.enemies, this.enemies); // Enemies don't overlap fully
    this.physics.add.overlap(this.player, this.enemies, (p, e) => {
      e.destroy();
      this.cameras.main.shake(100, 0.005);
      
      let dmg = 10 * (this.aiOutput?.difficulty?.damageMultiplier || 1);
      if (this.aiOutput?.mechanicsConfig?.hasEnergyShield) {
        dmg = Math.floor(dmg / 2); // Shield halves damage
      }
      this.health = Math.max(0, this.health - dmg);
      
      const el = document.getElementById("ui-health-bar");
      if (el) el.style.width = `${this.health}%`;
    });

    this.applyFogOfWar(this.player);
  }

  update(time: number) {
    const speed = 250;
    this.player.setVelocity(0);
    if (this.cursors.left.isDown) this.player.setVelocityX(-speed);
    if (this.cursors.right.isDown) this.player.setVelocityX(speed);
    if (this.cursors.up.isDown) this.player.setVelocityY(-speed);
    if (this.cursors.down.isDown) this.player.setVelocityY(speed);

    this.handleTimeFreeze(time);

    // Spawning logic
    if (time > this.nextSpawn) {
      const x = Math.random() > 0.5 ? 0 : 800;
      const y = Math.random() > 0.5 ? 0 : 600;
      this.enemies.create(x, y, "enemy_base");
      
      // Scaling difficulty
      const elapsed = (time - this.startTime) / 1000;
      const baseSpawn = 1500 / (this.aiOutput?.difficulty?.enemySpawnRate || 1);
      const spawnRate = Math.max(300, baseSpawn - (elapsed * 15));
      this.nextSpawn = time + spawnRate;
    }

    if (this.timeFreezeActive) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      this.enemies.getChildren().forEach((e: any) => e.setVelocity(0));
    } else {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      this.enemies.getChildren().forEach((e: any) => {
        this.physics.moveToObject(e, this.player, 100 * (this.aiOutput?.difficulty?.enemySpeed || 1));
      });
    }

    this.handleTeleportation(time, this.player);
  }
}

// 5. Puzzle Scene
class PuzzleScene extends BaseScene {
  switches!: Phaser.Physics.Arcade.StaticGroup;
  boxes!: Phaser.Physics.Arcade.Group;
  switchesPressed: number = 0;
  totalSwitches: number = 3;

  constructor() { super("puzzle_scene"); }

  create() {
    this.createCommon();
    this.player = this.physics.add.sprite(400, 500, "player_base");
    this.player.setCollideWorldBounds(true);
    
    // Interactive pushable boxes
    this.boxes = this.physics.add.group();
    const box1 = this.boxes.create(400, 300, "block");
    box1.setCollideWorldBounds(true);
    box1.setDrag(500, 500); // Friction
    
    this.physics.add.collider(this.player, this.boxes);

    // Switches that boxes need to overlap
    this.switches = this.physics.add.staticGroup();
    const s1 = this.switches.create(400, 100, "key_item"); // Target zone
    s1.setTint(0xff0000);
    s1.setData('active', false);
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.physics.add.overlap(this.boxes, this.switches, (b: any, s: any) => {
      if (!s.getData('active')) {
        // Must be close to center
        if (Phaser.Math.Distance.Between(b.x, b.y, s.x, s.y) < 10) {
          s.setData('active', true);
          s.setTint(0x00ff00);
          const objEl = document.getElementById("ui-objective");
          if (objEl) objEl.innerText = "Box aligned! Puzzle Solved.";
        }
      }
    });

    this.applyFogOfWar(this.player);
  }

  update(time: number) {
    const speed = 200;
    this.player.setVelocity(0);
    if (this.cursors.left.isDown) this.player.setVelocityX(-speed);
    if (this.cursors.right.isDown) this.player.setVelocityX(speed);
    if (this.cursors.up.isDown) this.player.setVelocityY(-speed);
    if (this.cursors.down.isDown) this.player.setVelocityY(speed);

    this.handleTeleportation(time, this.player);
  }
}

export default function PhaserGame() {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const { aiOutput } = useGameStore();

  useEffect(() => {
    if (!containerRef.current || !aiOutput) return;

    const type = aiOutput.gameType || "space_shooter";
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let sceneClass: any = ShooterScene;
    
    if (type.includes("platformer")) sceneClass = PlatformerScene;
    else if (type.includes("maze")) sceneClass = MazeScene;
    else if (type.includes("survival")) sceneClass = SurvivalScene;
    else if (type.includes("puzzle")) sceneClass = PuzzleScene;

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: 800,
      height: 600,
      parent: containerRef.current,
      backgroundColor: '#000000',
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { x: 0, y: 0 },
          debug: false
        }
      },
      scene: [sceneClass],
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      }
    };

    gameRef.current = new Phaser.Game(config);
    
    gameRef.current.events.once('step', () => {
      const activeScene = gameRef.current!.scene.getScenes(true)[0];
      if (activeScene) {
        (activeScene as BaseScene).init({ aiOutput });
        activeScene.scene.restart({ aiOutput });
      }
    });

    return () => {
      gameRef.current?.destroy(true);
    };
  }, [aiOutput]);

  return <div ref={containerRef} className="w-full h-full flex items-center justify-center bg-black" />;
}
