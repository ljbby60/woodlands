// ============================================================================
// WOODLANDS — Dedicated Scripted Cutscene Runner
// Supports movement choreography, camera pans/shakes, screen flashes,
// crimson blood bursts/decals, audio cues, dialogue, and battle launches.
// ============================================================================

import { audio } from './audio.js?v=20270101v15';
import { dialogue } from './dialogue.js';

export class CutsceneRunner {
  constructor(world, onLaunchBattle) {
    this.world = world;
    this.onLaunchBattle = onLaunchBattle;
    this.running = false;
  }

  isRunning() {
    return this.running;
  }

  async run(scriptFn) {
    if (this.running) return;
    this.running = true;

    const api = {
      wait: (ms) => new Promise((r) => setTimeout(r, ms)),

      say: (lines) => dialogue.say(lines),

      shake: (intensity = 10, duration = 0.4) => {
        this.world.triggerShake(intensity, duration);
      },

      flash: (color = '#ffffff', duration = 0.35) => {
        this.world.triggerFlash(color, duration);
      },

      bloodBurst: (x, y, count = 34, speed = 240, decals = true) => {
        this.world.particles.spawnBloodBurst(x, y, count, speed, decals);
      },

      slash: (x, y, angle = -0.6, color = '#ff2442') => {
        this.world.particles.spawnSlashArc(x, y, angle, color);
        audio.playSlashHit(true);
      },

      sparks: (x, y, color = '#ffcf56', count = 20) => {
        this.world.particles.spawnSparkBurst(x, y, color, count);
      },

      playSfx: (name) => {
        if (name === 'slash') audio.playSlashHit(true);
        else if (name === 'hurt') audio.playPlayerHurt();
        else if (name === 'heal') audio.playHeal();
        else if (name === 'save') audio.playSaveChime();
        else if (name === 'confirm') audio.playUiConfirm();
      },

      playMusic: (mood) => {
        if (mood === 'stop') audio.stopMusic(0.5);
        else audio.playExplorationTheme(mood);
      },

      spawnActor: (actor) => {
        this.world.addCutsceneActor(actor);
      },

      removeActor: (id) => {
        this.world.removeCutsceneActor(id);
      },

      moveActor: (id, targetX, targetY, speed = 135) => {
        return this.world.moveActorTo(id, targetX, targetY, speed);
      },

      faceActor: (id, facing) => {
        this.world.setActorFacing(id, facing);
      },

      panCamera: (x, y, duration = 0.8) => {
        return this.world.panCameraTo(x, y, duration);
      },

      releaseCamera: () => {
        this.world.releaseCameraOverride();
      },

      startBattle: (enemyId) => {
        return this.onLaunchBattle(enemyId);
      },

      world: this.world,
    };

    try {
      await scriptFn(api);
    } finally {
      this.world.releaseCameraOverride();
      this.running = false;
      this.world.autoSave(false);
    }
  }
}
