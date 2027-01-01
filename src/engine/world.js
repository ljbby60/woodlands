// ============================================================================
// WOODLANDS — 2D World Exploration Engine ("Void & Vibrance" Rendering)
// ============================================================================

import { audio } from './audio.js?v=20270101v16';
import { input } from './input.js';
import { store } from './state.js';
import { dialogue } from './dialogue.js';
import { ParticleSystem } from './particles.js';
import { modals } from './ui_modals.js';
import { shop } from './shop.js';
import { chapterGate } from './chapter_gate.js';
import {
  renderDetailedOverworldSprite,
  renderPixelTree,
  renderPixelMushrooms,
  renderOldTimeyHouse,
  renderRoyalCastle,
  renderRoyalThrone,
  renderRoyalPillar,
  renderStreetLamp,
  renderBurnBarrel,
} from './characters.js?v=20270101v16';
import { ITEMS } from '../content/chapter1/items.js?v=20270101v16';
import { filterText } from './content_filter.js';

const shrineArchImg = new Image();
shrineArchImg.src = './assets/logo.png';

// Exact separate freakout reactions when you blast & explode someone in front of your friends!
export const FRIEND_MURDER_LINES = [
  'WHAT THE FUCK! Are you OuTta your FUCKING MIND!!!',
  'YOU ASSHOLE!!!',
  'SON OF A FUCKING BITCH!!!',
  'What the hell dickhead!??',
  'OH FUCK OH FUCK OH FUCK OH FUUUUUUUCK!!!!',
  'We gotta get the shit outta here!',
];

function createForestFloorTile() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#03050a';
  g.fillRect(0, 0, 256, 256);

  // Subtle retro-RPG dark moss & soil pixel grain
  for (let i = 0; i < 48; i++) {
    const x = (i * 73) % 256;
    const y = (i * 131) % 256;
    const r = 14 + (i % 5) * 9;
    const grad = g.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, i % 3 === 0 ? 'rgba(14, 24, 34, 0.34)' : 'rgba(10, 14, 22, 0.42)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 160; i++) {
    const x = ((i * 97 + 19) % 256) & ~1;
    const y = ((i * 53 + 41) % 256) & ~1;
    g.fillStyle =
      i % 29 === 0
        ? 'rgba(44, 244, 255, 0.16)'
        : i % 37 === 0
        ? 'rgba(158, 91, 255, 0.14)'
        : 'rgba(255, 255, 255, 0.04)';
    g.fillRect(x, y, 2, 2);
  }
  return c;
}

function createForestGreenGrassTile() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  // Rich, vibrant emerald forest-city grass turf (NOT black!)
  g.fillStyle = '#194d2c';
  g.fillRect(0, 0, 256, 256);

  // Soft mossy patches
  for (let i = 0; i < 40; i++) {
    const x = (i * 67 + 11) % 256;
    const y = (i * 113 + 23) % 256;
    const r = 18 + (i % 5) * 10;
    const grad = g.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, i % 2 === 0 ? 'rgba(42, 118, 64, 0.45)' : 'rgba(16, 56, 32, 0.45)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  // Crisp pixel grass blades & tiny glowing forest flowers
  for (let i = 0; i < 190; i++) {
    const x = ((i * 89 + 13) % 256) & ~1;
    const y = ((i * 59 + 37) % 256) & ~1;
    if (i % 23 === 0) {
      g.fillStyle = '#ffcf56'; // Tiny golden woodland buttercup
      g.fillRect(x, y, 3, 3);
    } else if (i % 31 === 0) {
      g.fillStyle = '#63e6a8'; // Luminous clover speckle
      g.fillRect(x, y, 3, 2);
    } else {
      g.fillStyle = i % 2 === 0 ? '#26693d' : '#123a21';
      g.fillRect(x, y, 2, 4);
    }
  }
  return c;
}

export class WorldEngine {
  constructor({ rooms, cutscenes, onLaunchBattle, onReturnToTitle, onChapterEnd, onStartChapter2, onStartChapter3, onPlayCinematic }) {
    this.rooms = rooms;
    this.cutscenes = cutscenes;
    this.onLaunchBattle = onLaunchBattle;
    this.onReturnToTitle = onReturnToTitle;
    this.onChapterEnd = onChapterEnd;
    this.onStartChapter2 = onStartChapter2;
    this.onStartChapter3 = onStartChapter3;
    this.onPlayCinematic = onPlayCinematic;

    this.particles = new ParticleSystem();
    this.floorTile = createForestFloorTile();
    this.greenGrassTile = createForestGreenGrassTile();
    this.floorPattern = null;
    this.greenGrassPattern = null;
    this.currentRoom = null;
    this.time = 0;

    // Camera & juice
    this.camX = 0;
    this.camY = 0;
    this.camOverride = null; // { x, y }
    this.camPanTask = null;
    this.shakeTimer = 0;
    this.shakeIntensity = 0;
    this.flashColor = null;
    this.flashTimer = 0;
    this.flashDuration = 0.35;

    // Player, Companion & Kirby-style Recruited Friend Squad trail
    this.playerRadius = 15;
    this.footstepAccum = 0;
    this.trail = [];
    this.companionPos = { x: 340, y: 400, facing: 'down' };
    this.friendPositions = [];

    // Overworld Magic Wand Bolts, Body Explosions & Floating Friend Reaction Bubble
    this.overworldBullets = [];
    this.explosions = [];
    this.wandCooldown = 0;
    this.friendBubble = null; // { x, y, speaker, text, timer }

    // Dynamic cutscene actors & move tasks
    this.cutsceneActors = [];
    this.moveTasks = [];
    this.cutsceneRunner = null;

    // Biome lighting interpolation
    this.biomeTint = { r: 10, g: 24, b: 36 };
    this.targetTint = { r: 10, g: 24, b: 36 };

    // Interaction target & Firefly City Police chase state
    this.nearestInteractable = null;
    this.portalCooldown = 0;
    this.paused = false;
    this.policeUnits = [];
    this.policeGraceTimer = 0;
    this.policeAmbushPending = false;
    this.interactionPending = false;

    // HUD & Pause DOM
    this.hudEl = document.getElementById('world-hud');
    this.zoneNameEl = document.getElementById('hud-zone-name');
    this.hpFillEl = document.getElementById('hud-hp-fill');
    this.hpTextEl = document.getElementById('hud-hp-text');
    this.goldTextEl = document.getElementById('hud-gold-text');
    this.wantedPillEl = document.getElementById('hud-wanted-pill');
    this.wantedStarsEl = document.getElementById('hud-wanted-stars');
    this.squadPillEl = document.getElementById('hud-squad-pill');
    this.squadTextEl = document.getElementById('hud-squad-text');
    this.wandBtnEl = document.getElementById('btn-hud-wand');
    this.promptEl = document.getElementById('interact-prompt');
    this.promptLabelEl = document.getElementById('interact-prompt-label');
    this.pauseModal = document.getElementById('pause-modal');
    this.pauseBody = document.getElementById('pause-body');
    this.activePauseTab = 'party';

    this._bindUI();
  }

  setCutsceneRunner(runner) {
    this.cutsceneRunner = runner;
  }

  _bindUI() {
    document.getElementById('btn-hud-save').addEventListener('click', () => {
      if (this.canOpenMenu()) {
        audio.playUiConfirm();
        input.resetJoystick();
        modals.openSaveSlots({
          mode: 'save',
          zoneName: this.currentRoom?.name || 'THE WOODLANDS',
        });
      }
    });
    document.getElementById('btn-hud-menu').addEventListener('click', () => {
      if (this.canOpenMenu()) this.openPauseMenu();
    });
    document.getElementById('btn-close-pause').addEventListener('click', () => {
      this.closePauseMenu();
    });

    // Clean optional touch button ONLY shown when a Magic Wand is actively equipped from Inventory!
    if (this.wandBtnEl) {
      this.wandBtnEl.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!this.isBusy()) this.castOverworldWand();
      });
    }

    // Optional keyboard shortcut ONLY when wand is equipped from Inventory (no permanent HUD clutter!)
    window.addEventListener('keydown', (e) => {
      if (!this.currentRoom || this.hudEl.classList.contains('hidden') || this.isBusy()) return;
      if (e.code === 'KeyF' && store.game.wandEquipped && store.hasWand()) {
        e.preventDefault();
        this.castOverworldWand();
      }
    });

    // Tapping the floating "INSPECT / TALK" pill on iPad interacts directly
    this.promptEl.addEventListener('click', () => {
      if (this.nearestInteractable && !dialogue.isActive() && !this.isBusy()) {
        this._interactWith(this.nearestInteractable);
      }
    });

    document.querySelectorAll('.pause-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.playUiMove();
        this.activePauseTab = btn.dataset.tab;
        document.querySelectorAll('.pause-tab').forEach((b) =>
          b.classList.toggle('active', b.dataset.tab === this.activePauseTab)
        );
        this._renderPauseTab();
      });
    });
  }

  autoSave(silent = true) {
    if (!this.currentRoom) return;
    const ok = store.saveAuto(this.currentRoom.name);
    if (ok && !silent) {
      modals.showSaveToast('✦ AUTO-SAVED');
    }
  }

  isBusy() {
    return (
      this.paused ||
      this.interactionPending ||
      modals.isOpen() ||
      shop.isOpen() ||
      chapterGate.isOpen() ||
      dialogue.isActive() ||
      this.policeAmbushPending ||
      (this.cutsceneRunner && this.cutsceneRunner.isRunning())
    );
  }

  canOpenMenu() {
    return (
      !this.paused &&
      !modals.isOpen() &&
      !shop.isOpen() &&
      !chapterGate.isOpen() &&
      !dialogue.isActive() &&
      !this.policeAmbushPending &&
      !(this.cutsceneRunner && this.cutsceneRunner.isRunning())
    );
  }

  enterWorld(roomId = store.game.roomId, spawnX = null, spawnY = null, suppressOnEnter = false) {
    document.getElementById('title-overlay')?.classList.add('hidden');
    document.getElementById('chapter-end-overlay')?.classList.add('hidden');
    this.hudEl.classList.remove('hidden');
    input.setGameplayContext(true);
    this.loadRoom(roomId, spawnX, spawnY, true, suppressOnEnter);
    this.updateHUD();
  }

  hideWorldUI() {
    this.hudEl.classList.add('hidden');
    this.promptEl.classList.add('hidden');
    this.pauseModal.classList.add('hidden');
    this.paused = false;
  }

  loadRoom(roomId, spawnX = null, spawnY = null, snapCamera = false, suppressOnEnter = false) {
    const room = this.rooms[roomId];
    if (!room) return;
    this.currentRoom = room;
    store.game.roomId = roomId;

    if (spawnX !== null && spawnY !== null) {
      store.game.player.x = spawnX;
      store.game.player.y = spawnY;
    }

    this.trail = [];
    for (let i = 0; i < 84; i++) {
      this.trail.push({ x: store.game.player.x, y: store.game.player.y - 2, facing: store.game.player.facing });
    }
    this.companionPos = {
      x: store.game.player.x - 32,
      y: store.game.player.y - 12,
      facing: store.game.player.facing,
    };
    this.friendPositions = (store.game.partyFriends || []).map((_, idx) => ({
      x: store.game.player.x - 42 - idx * 24,
      y: store.game.player.y - 8,
      facing: store.game.player.facing,
    }));

    this.particles.clear();
    this.overworldBullets = [];
    this.explosions = [];
    this.cutsceneActors = [];
    this.policeUnits = [];
    this.policeGraceTimer = 2.0;
    this.portalCooldown = 0.55;

    if (room.isCity && store.game.wantedLevel > 0) {
      this.triggerPoliceAlert(false);
    }

    // Seed ambient spores across the room
    for (let i = 0; i < 36; i++) {
      this.particles.spawnAmbientSpore(
        Math.random() * room.width,
        Math.random() * room.height,
        room.sporePalette
      );
    }

    this.targetTint = room.ambientTint || { r: 8, g: 24, b: 36 };
    if (snapCamera) {
      this.biomeTint = { ...this.targetTint };
      this.camX = store.game.player.x;
      this.camY = store.game.player.y;
    }

    this.zoneNameEl.textContent = room.name;
    audio.playExplorationTheme(room.musicMood || 'thicket');
    this.updateHUD();

    // Auto-save progress on room entry (once opening cutscene has played)
    if (store.game.flags.introCutsceneSeen) {
      this.autoSave(true);
    }

    // Trigger room entry cutscene if defined and not suppressed
    if (!suppressOnEnter && room.onEnter && this.cutsceneRunner) {
      setTimeout(() => {
        room.onEnter({
          store,
          runCutscene: (name) => {
            if (this.cutscenes[name]) {
              this.cutsceneRunner.run(this.cutscenes[name]);
            }
          },
          world: this,
        });
      }, 120);
    }
  }

  updateHUD() {
    const p = store.game.player;
    const pct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
    this.hpFillEl.style.width = `${pct}%`;
    this.hpTextEl.textContent = `${p.hp}/${p.maxHp}`;
    if (this.goldTextEl) {
      this.goldTextEl.textContent = `${p.gold || 0} G`;
    }
    if (this.wantedPillEl && this.wantedStarsEl) {
      const stars = store.game.wantedLevel || 0;
      this.wantedPillEl.classList.toggle('hidden', stars <= 0);
      if (stars > 0) {
        this.wantedStarsEl.textContent = '★'.repeat(stars);
      }
    }
    if (this.squadPillEl && this.squadTextEl) {
      const friends = store.game.partyFriends || [];
      this.squadPillEl.classList.toggle('hidden', friends.length === 0);
      if (friends.length > 0) {
        this.squadTextEl.textContent = `SQUAD (${friends.length}): ${friends.map((f) => f.name.split(' ')[0]).join(', ')}`;
      }
    }
    if (this.wandBtnEl) {
      const showWand = Boolean(store.game.wandEquipped && store.hasWand());
      this.wandBtnEl.classList.toggle('hidden', !showWand);
    }
  }

  // ==========================================================================
  // CUTSCENE HELPERS
  // ==========================================================================
  triggerShake(intensity, duration) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTimer = Math.max(this.shakeTimer, duration);
  }

  triggerFlash(color, duration = 0.35) {
    this.flashColor = color;
    this.flashDuration = duration;
    this.flashTimer = duration;
  }

  addCutsceneActor(actor) {
    const existing = this.cutsceneActors.findIndex((a) => a.id === actor.id);
    if (existing !== -1) this.cutsceneActors.splice(existing, 1);
    this.cutsceneActors.push({ facing: 'down', ...actor });
  }

  removeCutsceneActor(id) {
    this.cutsceneActors = this.cutsceneActors.filter((a) => a.id !== id);
  }

  _getActorObj(id) {
    if (id === 'player') return store.game.player;
    if (id === 'companion') return this.companionPos;
    return (
      this.cutsceneActors.find((a) => a.id === id) ||
      this.currentRoom?.npcs?.find((n) => n.id === id) ||
      null
    );
  }

  setActorFacing(id, facing) {
    const a = this._getActorObj(id);
    if (a) a.facing = facing;
  }

  moveActorTo(id, targetX, targetY, speed = 135) {
    return new Promise((resolve) => {
      this.moveTasks.push({ id, targetX, targetY, speed, resolve });
    });
  }

  panCameraTo(x, y, duration = 0.8) {
    return new Promise((resolve) => {
      this.camPanTask = {
        startX: this.camX,
        startY: this.camY,
        targetX: x,
        targetY: y,
        elapsed: 0,
        duration: Math.max(0.05, duration),
        resolve,
      };
      this.camOverride = { x: this.camX, y: this.camY };
    });
  }

  releaseCameraOverride() {
    this.camOverride = null;
    this.camPanTask = null;
  }

  // ==========================================================================
  // PAUSE / PARTY / ITEMS / JOURNAL / SYSTEM MENU
  // ==========================================================================
  openPauseMenu() {
    audio.playUiConfirm();
    this.paused = true;
    input.resetJoystick();
    this._renderPauseTab();
    this.pauseModal.classList.remove('hidden');
  }

  closePauseMenu() {
    audio.playUiCancel();
    this.paused = false;
    this.pauseModal.classList.add('hidden');
  }

  _renderPauseTab() {
    const tab = this.activePauseTab;
    this.pauseBody.innerHTML = '';

    if (tab === 'party') {
      const p = store.game.player;
      const c = store.game.companion;
      this.pauseBody.innerHTML = `
        <div class="party-card">
          <div class="party-card-head">
            <strong>${p.name}</strong>
            <span style="color:var(--cyan);font-family:var(--font-mono);font-size:.82rem;">LV ${p.lv}</span>
          </div>
          <div class="party-card-stats">
            <span>HP: <strong style="color:var(--crimson-bright)">${p.hp}/${p.maxHp}</strong></span>
            <span>ATK: ${p.atk}</span>
            <span>DEF: ${p.def}</span>
            <span>GOLD: <strong style="color:var(--gold)">${p.gold || 0} G</strong></span>
            <span>XP: ${p.xp}</span>
          </div>
          <p style="margin:6px 0 0;font-size:.76rem;font-family:var(--font-mono);color:var(--cyan)">
            WEAPON: ${p.weapon || 'Pocketknife'} · ARMOR: ${p.armor || 'Torn Jacket'}
          </p>
          <p style="margin:8px 0 0;font-size:.82rem;color:var(--text-muted)">
            Stranded in the Woodlands with a cracked watch, blood on their sleeve, and no memory of how they crossed the treeline.
          </p>
        </div>
        ${
          c.joined
            ? `<div class="party-card">
                <div class="party-card-head">
                  <strong style="color:var(--gold)">${c.name}</strong>
                  <span style="color:var(--gold);font-family:var(--font-mono);font-size:.8rem;">LANTERN-BEARER</span>
                </div>
                <div class="party-card-stats">
                  <span>HP: ${c.hp}/${c.maxHp}</span>
                  <span>WEAPON: Brass Oil Lantern</span>
                </div>
                <p style="margin:8px 0 0;font-size:.82rem;color:var(--text-muted)">
                  Sarcastic, foul-mouthed, and suspiciously familiar with the dark. Keeps the black roots at bay with a warm flame.
                </p>
              </div>`
            : `<p style="color:var(--text-muted);font-size:.86rem;">Traveling alone.</p>`
        }
      `;
    } else if (tab === 'items') {
      if (store.game.inventory.length === 0) {
        this.pauseBody.innerHTML = `<p style="color:var(--text-muted)">Your pockets are completely empty.</p>`;
        return;
      }
      store.game.inventory.forEach((slot) => {
        const def = ITEMS[slot.id];
        if (!def) return;
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `
          <div>
            <h4>${def.name} <span style="color:var(--cyan);font-family:var(--font-mono);font-size:.8rem;">x${slot.qty}</span></h4>
            <p>${def.desc}</p>
          </div>
        `;
        if (def.heal) {
          const useBtn = document.createElement('button');
          useBtn.className = 'rpg-pill-btn primary';
          useBtn.textContent = `USE (+${def.heal} HP)`;
          useBtn.addEventListener('click', () => {
            if (store.game.player.hp >= store.game.player.maxHp) {
              audio.playUiCancel();
              return;
            }
            store.consumeItem(slot.id);
            store.game.player.hp = Math.min(store.game.player.maxHp, store.game.player.hp + def.heal);
            audio.playHeal();
            this.updateHUD();
            this._renderPauseTab();
          });
          row.appendChild(useBtn);
        } else if (def.isWand) {
          const actions = document.createElement('div');
          actions.style.display = 'flex';
          actions.style.gap = '6px';
          actions.style.flexWrap = 'wrap';

          const isEq = Boolean(store.game.wandEquipped && store.game.wandName === def.name);
          const eqBtn = document.createElement('button');
          eqBtn.className = `rpg-pill-btn ${isEq ? 'danger' : 'primary'}`;
          eqBtn.textContent = isEq ? 'STASH WAND' : 'EQUIP WAND';
          eqBtn.addEventListener('click', () => {
            audio.playUiConfirm();
            if (isEq) {
              store.game.wandEquipped = false;
            } else {
              store.game.wandEquipped = true;
              store.game.wandName = def.name;
            }
            this.updateHUD();
            this._renderPauseTab();
          });

          const castBtn = document.createElement('button');
          castBtn.className = 'rpg-pill-btn';
          castBtn.textContent = '🪄 CAST NOW';
          castBtn.addEventListener('click', () => {
            store.game.wandEquipped = true;
            store.game.wandName = def.name;
            this.closePauseMenu();
            this.updateHUD();
            setTimeout(() => this.castOverworldWand(), 80);
          });

          actions.append(eqBtn, castBtn);
          row.appendChild(actions);
        }
        this.pauseBody.appendChild(row);
      });
    } else if (tab === 'journal') {
      const list = store.game.journal;
      list.forEach((entry) => {
        const card = document.createElement('div');
        card.className = 'party-card';
        card.innerHTML = `<p style="margin:0;font-size:.86rem;line-height:1.5;color:#e4e9f5;">◆ ${entry}</p>`;
        this.pauseBody.appendChild(card);
      });
    } else if (tab === 'system') {
      const wrap = document.createElement('div');
      wrap.style.display = 'flex';
      wrap.style.flexDirection = 'column';
      wrap.style.gap = '10px';

      const btnSettings = document.createElement('button');
      btnSettings.className = 'rpg-pill-btn primary';
      btnSettings.textContent = 'OPEN SETTINGS';
      btnSettings.addEventListener('click', () => {
        audio.playUiConfirm();
        modals.openSettings();
      });

      const btnQuickSave = document.createElement('button');
      btnQuickSave.className = 'rpg-pill-btn';
      btnQuickSave.textContent = 'SAVE PROGRESS (SLOTS)';
      btnQuickSave.addEventListener('click', () => {
        audio.playUiConfirm();
        modals.openSaveSlots({
          mode: 'save',
          zoneName: this.currentRoom?.name || 'THE WOODLANDS',
        });
      });

      const btnTitle = document.createElement('button');
      btnTitle.className = 'rpg-pill-btn danger';
      btnTitle.textContent = 'RETURN TO TITLE SCREEN';
      btnTitle.addEventListener('click', () => {
        audio.playUiCancel();
        this.closePauseMenu();
        this.hideWorldUI();
        this.onReturnToTitle();
      });

      wrap.append(btnSettings, btnQuickSave, btnTitle);
      this.pauseBody.appendChild(wrap);
    }
  }

  // ==========================================================================
  // UPDATE LOOP
  // ==========================================================================
  update(dt, canvasW, canvasH) {
    if (!this.currentRoom) return;
    this.time += dt;
    store.game.playTimeSeconds += dt;

    // Smooth biome color transition
    const lerpSpeed = Math.min(1, dt * 2.5);
    this.biomeTint.r += (this.targetTint.r - this.biomeTint.r) * lerpSpeed;
    this.biomeTint.g += (this.targetTint.g - this.biomeTint.g) * lerpSpeed;
    this.biomeTint.b += (this.targetTint.b - this.biomeTint.b) * lerpSpeed;

    // Update shake & flash
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.flashTimer > 0) this.flashTimer = Math.max(0, this.flashTimer - dt);
    if (this.portalCooldown > 0) this.portalCooldown = Math.max(0, this.portalCooldown - dt);

    // Update camera pan tasks (cutscenes)
    if (this.camPanTask) {
      const task = this.camPanTask;
      task.elapsed += dt;
      const p = Math.min(1, task.elapsed / task.duration);
      const ease = p * p * (3 - 2 * p);
      this.camOverride = {
        x: task.startX + (task.targetX - task.startX) * ease,
        y: task.startY + (task.targetY - task.startY) * ease,
      };
      if (p >= 1) {
        const res = task.resolve;
        this.camPanTask = null;
        if (res) res();
      }
    }

    // Update scripted actor movement tasks
    for (let i = this.moveTasks.length - 1; i >= 0; i--) {
      const mt = this.moveTasks[i];
      const actor = this._getActorObj(mt.id);
      if (!actor) {
        this.moveTasks.splice(i, 1);
        mt.resolve();
        continue;
      }
      const dx = mt.targetX - actor.x;
      const dy = mt.targetY - actor.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= mt.speed * dt + 2) {
        actor.x = mt.targetX;
        actor.y = mt.targetY;
        this.moveTasks.splice(i, 1);
        mt.resolve();
      } else {
        actor.x += (dx / dist) * mt.speed * dt;
        actor.y += (dy / dist) * mt.speed * dt;
        if (Math.abs(dx) > Math.abs(dy)) actor.facing = dx > 0 ? 'right' : 'left';
        else actor.facing = dy > 0 ? 'down' : 'up';
      }
    }

    // Spawn ambient floating spores
    if (Math.random() < dt * 9) {
      this.particles.spawnAmbientSpore(
        this.camX + (Math.random() - 0.5) * (canvasW + 160),
        this.camY + (Math.random() - 0.5) * (canvasH + 160),
        this.currentRoom.sporePalette
      );
    }
    this.particles.update(dt);
    shop.update(dt);
    if (this.wandCooldown > 0) this.wandCooldown = Math.max(0, this.wandCooldown - dt);
    if (this.friendBubble) {
      this.friendBubble.timer -= dt;
      if (this.friendBubble.timer <= 0) this.friendBubble = null;
    }
    this._updateOverworldBullets(dt);

    // Menu button check
    if (input.consumeMenu()) {
      if (this.paused) this.closePauseMenu();
      else if (this.canOpenMenu()) this.openPauseMenu();
    }

    // Player exploration movement (when not in dialogue/cutscene/pause)
    if (!this.isBusy()) {
      this._updatePlayerMovement(dt);
      this._updatePoliceChase(dt);
      this._checkPortals();
      this._updateInteractables();

      if (this.nearestInteractable && input.consumeConfirm()) {
        this._interactWith(this.nearestInteractable);
      }
    } else {
      this.promptEl.classList.add('hidden');
    }

    // Smooth camera tracking clamped to zoomed room bounds
    const targetCamX = this.camOverride ? this.camOverride.x : store.game.player.x;
    const targetCamY = this.camOverride ? this.camOverride.y : store.game.player.y;
    const camFollow = Math.min(1, dt * 7.5);
    this.camX += (targetCamX - this.camX) * camFollow;
    this.camY += (targetCamY - this.camY) * camFollow;

    this._updateCameraBounds(canvasW, canvasH);
  }

  // ==========================================================================
  // INVENTORY MAGIC WAND CASTING + BODY EXPLOSIONS!
  // ==========================================================================
  castOverworldWand() {
    if (!store.hasWand() || this.wandCooldown > 0) return;
    const isElder = Boolean(store.game.wandName && store.game.wandName.includes('Supernova'));
    this.wandCooldown = isElder ? 0.36 : 0.24;

    const p = store.game.player;
    let dx = 0;
    let dy = 0;
    if (p.facing === 'right') dx = 1;
    else if (p.facing === 'left') dx = -1;
    else if (p.facing === 'up') dy = -1;
    else dy = 1;

    const baseAng = Math.atan2(dy, dx);
    const spreads = isElder ? [-0.22, 0, 0.22] : [0];
    const spd = 610;

    spreads.forEach((off) => {
      const ang = baseAng + off;
      this.overworldBullets.push({
        x: p.x + Math.cos(ang) * 20,
        y: p.y - 12 + Math.sin(ang) * 16,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.72,
        color: isElder ? '#ff2ebd' : '#ff2442',
      });
    });

    audio.playGunshot(isElder);
    this.triggerShake(isElder ? 7 : 4, 0.14);
    this.particles.spawnSparkBurst(p.x + dx * 22, p.y - 12 + dy * 14, isElder ? '#ff2ebd' : '#ff2442', isElder ? 18 : 10);
  }

  _updateOverworldBullets(dt) {
    // Update explosion shockwave rings
    for (let i = this.explosions.length - 1; i >= 0; i--) {
      const ex = this.explosions[i];
      ex.age += dt;
      if (ex.age >= ex.maxAge) this.explosions.splice(i, 1);
    }

    if (!this.currentRoom) return;

    for (let i = this.overworldBullets.length - 1; i >= 0; i--) {
      const b = this.overworldBullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;

      if (b.life <= 0 || b.x < 0 || b.y < 0 || b.x > this.currentRoom.width || b.y > this.currentRoom.height) {
        this.overworldBullets.splice(i, 1);
        continue;
      }

      // Check hit against any living NPC in the current room!
      let hit = false;
      for (const npc of this.currentRoom.npcs || []) {
        if (npc.condition && !npc.condition(store)) continue;
        if (store.isNpcKilled(npc.id)) continue;
        if (Math.hypot(b.x - npc.x, b.y - (npc.y - 14)) < 32) {
          this.overworldBullets.splice(i, 1);
          this.explodeTarget({
            npcId: npc.id,
            name: npc.prompt ? npc.prompt.replace(/^(TALK TO|SHOP —|FACE)\s*/i, '') : npc.id,
            x: npc.x,
            y: npc.y,
            roomId: this.currentRoom.id,
            goldDrop: 25,
            wantedDelta: npc.sprite === 'firefly_cop' ? 2 : 1,
          });
          hit = true;
          break;
        }
      }
      if (hit) continue;

      // Check hit against chasing Firefly Police officers!
      for (let cIdx = this.policeUnits.length - 1; cIdx >= 0; cIdx--) {
        const cop = this.policeUnits[cIdx];
        if (Math.hypot(b.x - cop.x, b.y - (cop.y - 14)) < 32) {
          this.overworldBullets.splice(i, 1);
          this.policeUnits.splice(cIdx, 1);
          this.explodeTarget({
            npcId: cop.id,
            name: 'Firefly Police Officer',
            x: cop.x,
            y: cop.y,
            roomId: this.currentRoom.id,
            goldDrop: 38,
            wantedDelta: 1,
          });
          break;
        }
      }
    }
  }

  /**
   * LITERALLY BLOWS UP THE TARGET'S ENTIRE BODY in a crimson pixel explosion!
   * Triggers Police Wanted Stars AND makes one of your friends yell one of the exact freakout lines!
   */
  explodeTarget({ npcId, name, x, y, roomId, goldDrop = 25, wantedDelta = 1 }) {
    store.markNpcKilled(npcId, { roomId, x, y, name });
    if (npcId === 'bridge_troll') {
      store.game.flags.bridgeTrollCleared = true;
      store.game.flags.bridgeTrollOutcome = 'killed';
    }
    store.addGold(goldDrop);
    const stars = store.addWanted(wantedDelta);

    // Massive body explosion FX!
    audio.playBodyExplosion();
    this.triggerShake(16, 0.45);
    this.triggerFlash('#ff2442', 0.34);
    this.particles.spawnBloodBurst(x, y - 10, 68, 340, true);
    this.particles.spawnSparkBurst(x, y - 10, '#ff7b24', 32);
    this.explosions.push({ x, y: y - 12, age: 0, maxAge: 0.55 });

    if (this.currentRoom?.isCity) {
      audio.playPoliceSiren();
      this.triggerPoliceAlert(false);
    }
    this.updateHUD();
    modals.showSaveToast(`💥 ${name.toUpperCase()} EXPLODED! +${goldDrop} G · ${'★'.repeat(stars)}`);

    // If any recruited friends OR Marlowe are with you, one of them IMMEDIATELY yells one of the exact lines!
    const witnesses = [];
    if (store.game.partyFriends && store.game.partyFriends.length > 0) {
      witnesses.push(...store.game.partyFriends);
    }
    if (store.game.companion.joined) {
      witnesses.push({ name: 'MARLOWE', portrait: 'marlowe', voice: 'marlowe' });
    }
    if (witnesses.length > 0) {
      const speaker = witnesses[Math.floor(Math.random() * witnesses.length)];
      const line = FRIEND_MURDER_LINES[Math.floor(Math.random() * FRIEND_MURDER_LINES.length)];
      const fx = this.friendPositions[0]?.x ?? this.companionPos.x;
      const fy = this.friendPositions[0]?.y ?? this.companionPos.y;
      this.friendBubble = {
        x: fx,
        y: fy - 54,
        speaker: speaker.name.toUpperCase(),
        text: filterText(line),
        timer: 3.8,
      };
      // Also fire a quick crisp dialogue line if dialogue isn't already open
      if (!dialogue.isActive()) {
        dialogue.say([
          {
            speaker: speaker.name.toUpperCase(),
            portrait: speaker.portrait || 'marlowe',
            mood: 'shocked',
            voice: speaker.voice || 'marlowe',
            text: `{red}{shake}${line}{/}`,
          },
        ]);
      }
    }
  }

  // ==========================================================================
  // FIREFLY CITY POLICE CHASE SYSTEM (Active pursuit when Wanted > 0!)
  // ==========================================================================
  triggerPoliceAlert(playSiren = true) {
    if (!this.currentRoom || !this.currentRoom.isCity) return;
    const stars = store.game.wantedLevel || 0;
    if (stars <= 0) return;
    if (playSiren) audio.playPoliceSiren();

    const desired = Math.min(3, Math.max(1, stars));
    const p = store.game.player;
    const spawnOffsets = [
      [-340, -220],
      [340, -200],
      [0, 320],
    ];
    while (this.policeUnits.length < desired) {
      const idx = this.policeUnits.length;
      const [ox, oy] = spawnOffsets[idx % spawnOffsets.length];
      this.policeUnits.push({
        id: `chase_cop_${Date.now()}_${idx}`,
        x: Math.max(120, Math.min(this.currentRoom.width - 120, p.x + ox)),
        y: Math.max(200, Math.min(this.currentRoom.height - 190, p.y + oy)),
        facing: 'down',
        speed: 132 + Math.min(45, stars * 9),
      });
    }
    this.policeGraceTimer = Math.max(this.policeGraceTimer, 2.2);
  }

  _updatePoliceChase(dt) {
    if (!this.currentRoom || !this.currentRoom.isCity) {
      this.policeUnits = [];
      return;
    }
    const stars = store.game.wantedLevel || 0;
    if (stars <= 0) {
      this.policeUnits = [];
      return;
    }
    if (this.policeGraceTimer > 0) {
      this.policeGraceTimer = Math.max(0, this.policeGraceTimer - dt);
    }
    if (this.policeUnits.length === 0) {
      this.triggerPoliceAlert(false);
    }

    const p = store.game.player;
    for (const cop of this.policeUnits) {
      const dx = p.x - cop.x;
      const dy = p.y - cop.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 8) {
        const nx = cop.x + (dx / dist) * cop.speed * dt;
        const ny = cop.y + (dy / dist) * cop.speed * dt;
        if (!this._collides(nx, cop.y)) cop.x = nx;
        if (!this._collides(cop.x, ny)) cop.y = ny;
        cop.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      }

      if (dist < 34 && this.policeGraceTimer <= 0 && !this.policeAmbushPending) {
        this._launchPoliceAmbush(cop);
        break;
      }
    }
  }

  async _launchPoliceAmbush(cop) {
    this.policeAmbushPending = true;
    input.resetJoystick();
    audio.playPoliceSiren();
    this.triggerFlash('#3884ff', 0.35);
    this.triggerShake(8, 0.3);

    const stars = store.game.wantedLevel || 1;
    const isChief = stars >= 3;
    await dialogue.say([
      {
        speaker: isChief ? 'CHIEF CAPTAIN BRASS' : 'FIREFLY CITY POLICE',
        portrait: 'firefly_cop',
        mood: 'angry',
        voice: 'cop',
        text: isChief
          ? `FREEZE, KILLER! ${stars} WANTED STARS — CHIEF BRASS IS TAKING YOU DOWN RIGHT HERE!`
          : `HALT! FIREFLY CITY POLICE! HANDS UP OR WE DROP YOU ON THE COBBLESTONES!`,
      },
    ]);

    const res = await this.onLaunchBattle(isChief ? 'firefly_chief' : 'firefly_cop');
    this.policeAmbushPending = false;
    this.policeGraceTimer = 6.5;

    if (res.outcome === 'killed') {
      store.addWanted(1);
      this.policeUnits = this.policeUnits.filter((u) => u !== cop);
      this.particles.spawnBloodBurst(cop.x, cop.y, 28, 210, true);
      modals.showSaveToast(`★ WANTED ${'★'.repeat(store.game.wantedLevel)} — MORE POLICE INBOUND!`);
    } else if (store.game.wantedLevel <= 0) {
      this.policeUnits = [];
    } else {
      cop.x = Math.max(120, Math.min(this.currentRoom.width - 120, cop.x + 260));
    }
    this.updateHUD();
  }

  _updatePlayerMovement(dt) {
    const vec = input.getMoveVector();
    const speed = input.isRunning() ? 255 : 165;
    const p = store.game.player;

    if (Math.hypot(vec.x, vec.y) > 0.08) {
      const nextX = p.x + vec.x * speed * dt;
      const nextY = p.y + vec.y * speed * dt;

      if (!this._collides(nextX, p.y)) p.x = nextX;
      if (!this._collides(p.x, nextY)) p.y = nextY;

      // Keep inside room margins
      p.x = Math.max(36, Math.min(this.currentRoom.width - 36, p.x));
      p.y = Math.max(46, Math.min(this.currentRoom.height - 36, p.y));

      if (Math.abs(vec.x) > Math.abs(vec.y)) {
        p.facing = vec.x > 0 ? 'right' : 'left';
      } else {
        p.facing = vec.y > 0 ? 'down' : 'up';
      }

      // Breadcrumb trail for Marlowe + Kirby-style Recruited Friend Squad!
      const head = this.trail[0];
      if (!head || Math.hypot(p.x - head.x, p.y - head.y) > 4.5) {
        this.trail.unshift({ x: p.x, y: p.y, facing: p.facing });
        if (this.trail.length > 96) this.trail.pop();
      }

      // Subtle footsteps
      this.footstepAccum += Math.hypot(vec.x, vec.y) * speed * dt;
      if (this.footstepAccum > 58) {
        this.footstepAccum = 0;
        audio.playFootstep();
      }
    }

    // Companion smoothly follows trail index 11
    if (store.game.companion.joined && this.trail.length > 10) {
      const target = this.trail[Math.min(11, this.trail.length - 1)];
      this.companionPos.x += (target.x - this.companionPos.x) * Math.min(1, dt * 10);
      this.companionPos.y += (target.y - this.companionPos.y) * Math.min(1, dt * 10);
      this.companionPos.facing = target.facing || p.facing;
    }

    // Kirby-style recruited friends smoothly follow in a conga line behind Marlowe!
    const friends = store.game.partyFriends || [];
    while (this.friendPositions.length < friends.length) {
      this.friendPositions.push({ x: p.x - 36, y: p.y, facing: p.facing });
    }
    if (this.friendPositions.length > friends.length) {
      this.friendPositions.length = friends.length;
    }
    for (let i = 0; i < friends.length; i++) {
      const trailIdx = Math.min(22 + i * 12, Math.max(0, this.trail.length - 1));
      const target = this.trail[trailIdx] || p;
      const fp = this.friendPositions[i];
      fp.x += (target.x - fp.x) * Math.min(1, dt * 9.5);
      fp.y += (target.y - fp.y) * Math.min(1, dt * 9.5);
      fp.facing = target.facing || p.facing;
    }
  }

  _collides(x, y) {
    const r = this.playerRadius;
    for (const box of this.currentRoom.colliders || []) {
      if (box.condition && !box.condition(store)) continue;
      if (x + r > box.x && x - r < box.x + box.w && y + r > box.y && y - r < box.y + box.h) {
        return true;
      }
    }
    return false;
  }

  _checkPortals() {
    if (this.portalCooldown > 0) return;
    const p = store.game.player;
    for (const portal of this.currentRoom.portals || []) {
      if (portal.condition && !portal.condition(store)) continue;
      if (
        p.x >= portal.x &&
        p.x <= portal.x + portal.w &&
        p.y >= portal.y &&
        p.y <= portal.y + portal.h
      ) {
        if (portal.onBeforeEnter) {
          this.portalCooldown = 0.8;
          this._runPortalEvent(portal);
          return;
        }
        audio.playUiMove();
        this.loadRoom(portal.toRoom, portal.toX, portal.toY, false);
        return;
      }
    }
  }

  async _runPortalEvent(portal) {
    if (this.interactionPending) return;
    this.interactionPending = true;
    try {
      const proceed = await portal.onBeforeEnter({
        store,
        dialogue,
        world: this,
        portal,
        startBattle: (enemyId, overrides) => this.onLaunchBattle(enemyId, overrides),
      });
      this.updateHUD();
      if (proceed !== false) {
        audio.playUiMove();
        this.loadRoom(portal.toRoom, portal.toX, portal.toY, false);
      }
    } finally {
      this.interactionPending = false;
      this.portalCooldown = 0.7;
      input.justPressed.clear();
    }
  }

  _updateInteractables() {
    const p = store.game.player;
    let best = null;
    let bestDist = 66;

    const candidates = [
      ...(this.currentRoom.interactables || []),
      ...(this.currentRoom.npcs || []),
      ...(this.currentRoom.saveLanterns || []),
    ];

    for (const item of candidates) {
      if (item.condition && !item.condition(store)) continue;
      if (item.id && store.isNpcKilled(item.id)) continue;
      const d = Math.hypot(p.x - item.x, p.y - item.y);
      if (d < bestDist) {
        bestDist = d;
        best = item;
      }
    }

    this.nearestInteractable = best;
    if (best) {
      this.promptLabelEl.textContent = best.prompt || (best.isSave ? 'SAVE LANTERN' : 'INSPECT');
      this.promptEl.classList.remove('hidden');
    } else {
      this.promptEl.classList.add('hidden');
    }
  }

  async _interactWith(obj) {
    if (this.interactionPending) return;
    this.interactionPending = true;
    if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
      document.activeElement.blur();
    }
    try {
      audio.playUiConfirm();
      if (obj.isSave) {
        store.game.player.hp = store.game.player.maxHp;
        this.updateHUD();
        audio.playSaveChime();
        this.particles.spawnSparkBurst(obj.x, obj.y - 12, '#ffcf56', 24);
        await dialogue.say([
          {
            text: obj.flavor || 'The brass lantern burns warm against the pitch-black roots. Your wounds feel lighter. {gold}(HP fully restored.){/}',
          },
        ]);
        modals.openSaveSlots({
          mode: 'save',
          zoneName: this.currentRoom.name,
        });
        return;
      }

      if (obj.onInteract) {
        await obj.onInteract({
          store,
          dialogue,
          world: this,
          runCutscene: (name) => this.cutsceneRunner.run(this.cutscenes[name]),
          startBattle: (enemyId, overrides) => this.onLaunchBattle(enemyId, overrides),
          endChapter: (info) => this.onChapterEnd(info),
          playCinematic: (cinematicId, opts) => (this.onPlayCinematic ? this.onPlayCinematic(cinematicId, opts) : Promise.resolve()),
        });
        this.updateHUD();
      }
    } finally {
      this.interactionPending = false;
      input.justPressed.clear();
    }
  }

  getCameraZoom(w, h) {
    // Generous zoomed-out view so the player sees plenty of the glowing Woodlands on phones, iPads & desktop
    const minDim = Math.min(w, h);
    if (minDim < 460) return 0.54;
    if (minDim < 700) return 0.64;
    if (minDim < 900) return 0.72;
    return 0.8;
  }

  _updateCameraBounds(canvasW, canvasH) {
    const zoom = this.getCameraZoom(canvasW, canvasH);
    const halfW = (canvasW * 0.5) / zoom;
    const halfH = (canvasH * 0.5) / zoom;
    if (this.currentRoom.width > halfW * 2) {
      this.camX = Math.max(halfW, Math.min(this.currentRoom.width - halfW, this.camX));
    } else {
      this.camX = this.currentRoom.width * 0.5;
    }
    if (this.currentRoom.height > halfH * 2) {
      this.camY = Math.max(halfH, Math.min(this.currentRoom.height - halfH, this.camY));
    } else {
      this.camY = this.currentRoom.height * 0.5;
    }
  }

  // ==========================================================================
  // RENDERING ("VOID & VIBRANCE" + BLOOD CONTRAST + DYNAMIC LIGHTING)
  // ==========================================================================
  render(ctx, w, h) {
    if (!this.currentRoom) return;
    const room = this.currentRoom;
    const zoom = this.getCameraZoom(w, h);

    // Base background: rich forest-green for Firefly City / Mansion, pitch-black for Chapter 1 void
    const isGreenForest = room.floorStyle === 'forest_city';
    ctx.fillStyle = isGreenForest ? '#123820' : '#000000';
    ctx.fillRect(0, 0, w, h);

    // Camera transform + shake + zoomed-out view
    let sx = 0;
    let sy = 0;
    if (this.shakeTimer > 0) {
      sx = (Math.random() - 0.5) * this.shakeIntensity * 2;
      sy = (Math.random() - 0.5) * this.shakeIntensity * 2;
    }

    ctx.save();
    ctx.translate(Math.round(w * 0.5 + sx), Math.round(h * 0.5 + sy));
    ctx.scale(zoom, zoom);
    ctx.translate(Math.round(-this.camX), Math.round(-this.camY));

    // 1. Ground texture (Forest-Green Grass for Firefly City, Wood for Interiors, Dark Void for Ch1)
    this._renderGround(ctx, room);

    // 2. Neon Rivers (if present in room)
    for (const rv of room.rivers || []) {
      this._renderNeonRiver(ctx, rv);
    }

    // 3. Crimson blood trails & splatters (high-contrast pop!)
    for (const b of room.bloodTrails || []) {
      this._renderBloodTrail(ctx, b);
    }
    const killedMap = store.game.killedNpcs || {};
    for (const kId of Object.keys(killedMap)) {
      const dead = killedMap[kId];
      if (dead && dead.roomId === room.id) {
        this._renderBloodTrail(ctx, {
          x: dead.x,
          y: dead.y + 4,
          rx: 26,
          ry: 11,
          rot: 0.12,
          bright: true,
          drops: [[22, -6, 4], [-20, 8, 3.5], [10, 12, 3], [-12, -10, 3]],
        });
      }
    }
    this.particles.renderDecals(ctx);

    // 4. Zone Portals (soft glowing exit indicators)
    for (const portal of room.portals || []) {
      if (portal.condition && !portal.condition(store)) continue;
      this._renderPortalGlow(ctx, portal);
    }

    // 5. Hidden Glowing Eyes in the Roots
    for (const eye of room.rootEyes || []) {
      this._renderRootEyes(ctx, eye);
    }

    // 6. Y-sorted entities (Houses, Streetlamps, Barrels, Trees, Mushrooms, Props, NPCs, Police, Squad Friends, Marlowe, Rowan)
    const drawList = [];

    for (const house of room.houses || []) {
      drawList.push({
        y: house.y,
        fn: () =>
          house.isCastle || house.isMegaPalace
            ? renderRoyalCastle(ctx, house, this.time)
            : renderOldTimeyHouse(ctx, house, this.time),
      });
    }
    for (const lamp of room.streetLamps || []) {
      drawList.push({ y: lamp.y, fn: () => renderStreetLamp(ctx, lamp.x, lamp.y, this.time) });
    }
    for (const barrel of room.burnBarrels || []) {
      drawList.push({ y: barrel.y, fn: () => renderBurnBarrel(ctx, barrel.x, barrel.y, this.time) });
    }
    for (const tr of room.trees || []) {
      drawList.push({ y: tr.y, fn: () => this._renderObsidianTree(ctx, tr) });
    }
    for (const m of room.mushrooms || []) {
      drawList.push({ y: m.y, fn: () => this._renderMushroomCluster(ctx, m) });
    }
    for (const prop of room.props || []) {
      if (prop.condition && !prop.condition(store)) continue;
      drawList.push({ y: prop.y, fn: () => this._renderProp(ctx, prop) });
    }
    for (const sl of room.saveLanterns || []) {
      drawList.push({ y: sl.y, fn: () => this._renderSaveLantern(ctx, sl) });
    }
    const activeNpcSprites = new Set();
    for (const npc of room.npcs || []) {
      if (npc.condition && !npc.condition(store)) continue;
      if (store.isNpcKilled(npc.id)) continue;
      const npcSprite = typeof npc.getSprite === 'function' ? npc.getSprite(store) : npc.sprite;
      activeNpcSprites.add(npcSprite);
      drawList.push({ y: npc.y, fn: () => this._renderCharacter(ctx, npc, npcSprite) });
    }
    for (const cop of this.policeUnits) {
      drawList.push({
        y: cop.y,
        fn: () => renderDetailedOverworldSprite(ctx, cop, 'firefly_cop', this.time, true),
      });
    }
    for (const actor of this.cutsceneActors) {
      drawList.push({ y: actor.y, fn: () => this._renderCharacter(ctx, actor, actor.sprite) });
    }

    const moveVec = input.getMoveVector();
    const playerMoving = !this.isBusy() && Math.hypot(moveVec.x, moveVec.y) > 0.1;

    // Kirby-style recruited squad friends following Rowan (never duplicate NPCs already placed in the room!)
    if (!room.hideFollowers) {
      const friends = store.game.partyFriends || [];
      for (let i = 0; i < friends.length; i++) {
        const fr = friends[i];
        const fp = this.friendPositions[i];
        if (!fp) continue;
        const fSprite = fr.sprite || 'firefly_folk';
        if (activeNpcSprites.has(fSprite)) continue;
        drawList.push({
          y: fp.y,
          fn: () => renderDetailedOverworldSprite(ctx, fp, fSprite, this.time, playerMoving),
        });
      }
    }

    if (store.game.companion.joined && !activeNpcSprites.has('marlowe')) {
      drawList.push({
        y: this.companionPos.y,
        fn: () => this._renderCharacter(ctx, this.companionPos, 'marlowe'),
      });
    }

    drawList.push({
      y: store.game.player.y,
      fn: () => this._renderCharacter(ctx, store.game.player, 'rowan'),
    });

    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) item.fn();

    // 7. Overworld Magic Wand Bolts & Fiery Body Explosion Shockwaves!
    for (const b of this.overworldBullets) {
      const col = b.color || '#ff2ebd';
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = col;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    for (const ex of this.explosions) {
      const p = ex.age / ex.maxAge;
      const rad = 14 + p * 76;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.fillStyle = p < 0.35 ? '#fff4b5' : '#ff3b24';
      ctx.beginPath();
      ctx.arc(ex.x, ex.y, rad * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ff2442';
      ctx.lineWidth = 6 * (1 - p);
      ctx.beginPath();
      ctx.arc(ex.x, ex.y, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 8. Particles (spores, blood chunks, explosions, sparks)
    this.particles.render(ctx);

    // 9. Dramatic floating Friend Freakout Speech Bubble!
    if (this.friendBubble) {
      const fb = this.friendBubble;
      ctx.save();
      ctx.font = '800 13px "JetBrains Mono", monospace';
      const label = `${fb.speaker}: "${fb.text}"`;
      const tw = Math.min(440, ctx.measureText(label).width + 24);
      const bx = fb.x - tw * 0.5;
      const by = fb.y - 22;
      ctx.fillStyle = 'rgba(10, 4, 8, 0.94)';
      ctx.strokeStyle = '#ff2442';
      ctx.lineWidth = 2.5;
      ctx.fillRect(bx, by, tw, 32);
      ctx.strokeRect(bx, by, tw, 32);
      ctx.fillStyle = '#ffcf56';
      ctx.textAlign = 'center';
      ctx.fillText(label, fb.x, by + 20, tw - 14);
      ctx.restore();
    }

    // 10. Highlight ring on nearest interactable
    if (this.nearestInteractable && !this.isBusy()) {
      const it = this.nearestInteractable;
      const pulse = 0.55 + 0.45 * Math.sin(this.time * 5);
      ctx.save();
      ctx.strokeStyle = `rgba(255, 207, 86, ${0.45 + pulse * 0.45})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(it.x, it.y + 8, 22 + pulse * 3, 11 + pulse * 1.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    // 11. Dynamic Lighting Vignette (Screen Space — lush & open in Forest-Green City!)
    this._renderLightingOverlay(ctx, w, h, zoom, sx, sy);

    // 12. Screen Flash (Cutscene impacts / body explosions)
    if (this.flashTimer > 0 && this.flashColor) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.flashTimer / this.flashDuration) * 0.85;
      ctx.fillStyle = this.flashColor;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }

  _renderGround(ctx, room) {
    if (room.floorStyle === 'eclipse_city') {
      // CHAPTER V: ECLIPSE CITY — Floating Neon Violet-Gold Astral Casino Metropolis above the Clouds!
      const bg = ctx.createLinearGradient(0, 0, 0, room.height);
      bg.addColorStop(0, '#090618');
      bg.addColorStop(0.5, '#150b2e');
      bg.addColorStop(1, '#0c071f');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, room.width, room.height);

      // Twinkling astral stars & slow rotating giant golden clockwork gears under the glass sky!
      for (let i = 0; i < 120; i++) {
        const sx = (i * 197 + 41) % room.width;
        const sy = (i * 131 + 29) % room.height;
        const tw = 0.35 + 0.65 * Math.sin(this.time * 2.5 + i);
        ctx.fillStyle = i % 3 === 0 ? `rgba(255, 207, 86, ${tw * 0.65})` : `rgba(44, 244, 255, ${tw * 0.55})`;
        ctx.fillRect(sx, sy, 3, 3);
      }

      // Giant slowly turning clockwork gears beneath the floating city
      const gearSpots = [
        [room.width * 0.25, room.height * 0.3, 130, 0.25],
        [room.width * 0.75, room.height * 0.3, 145, -0.2],
        [room.width * 0.5, room.height * 0.65, 180, 0.18],
      ];
      for (const [gx, gy, gr, spd] of gearSpots) {
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(this.time * spd);
        ctx.strokeStyle = 'rgba(255, 207, 86, 0.18)';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(0, 0, gr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, gr * 0.58, 0, Math.PI * 2);
        ctx.stroke();
        for (let t = 0; t < 12; t++) {
          const a = (t / 12) * Math.PI * 2;
          ctx.fillStyle = 'rgba(255, 207, 86, 0.18)';
          ctx.fillRect(Math.cos(a) * gr - 10, Math.sin(a) * gr - 10, 20, 20);
        }
        ctx.restore();
      }

      // Gleaming neon-trimmed obsidian & velvet walkways (room.paths)
      for (const path of room.paths || []) {
        ctx.save();
        ctx.fillStyle = path.color || 'rgba(28, 16, 48, 0.94)';
        ctx.beginPath();
        ctx.roundRect(path.x, path.y, path.w, path.h, path.r || 18);
        ctx.fill();
        ctx.strokeStyle = path.edgeColor || 'rgba(255, 46, 189, 0.72)';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
      }
      return;
    }

    if (room.floorStyle === 'shattered_heavens') {
      // CHAPTER VI: THE SHATTERED HEAVENS — Cosmic Nebula, Floating Obsidian-Gold Sky Islands & Starlight Bridges!
      const neb = ctx.createRadialGradient(
        room.width * 0.5,
        room.height * 0.25,
        60,
        room.width * 0.5,
        room.height * 0.5,
        room.width * 0.72
      );
      neb.addColorStop(0, '#361133');
      neb.addColorStop(0.45, '#190b30');
      neb.addColorStop(1, '#060412');
      ctx.fillStyle = neb;
      ctx.fillRect(0, 0, room.width, room.height);

      // Blazing cosmic eclipse corona & floating stars in the sky void
      for (let i = 0; i < 150; i++) {
        const sx = (i * 223 + 17) % room.width;
        const sy = (i * 157 + 53) % room.height;
        const tw = 0.4 + 0.6 * Math.sin(this.time * 3.1 + i * 0.7);
        ctx.fillStyle = i % 4 === 0 ? `rgba(255, 224, 120, ${tw * 0.85})` : `rgba(255, 180, 240, ${tw * 0.55})`;
        ctx.fillRect(sx, sy, i % 5 === 0 ? 4 : 2, i % 5 === 0 ? 4 : 2);
      }

      // Floating Golden-Marble Sky Islands & Blazing Starlight Bridges (room.paths)
      for (const path of room.paths || []) {
        ctx.save();
        // Radiant under-glow beneath every floating island/bridge!
        ctx.shadowColor = path.glowColor || '#ffcf56';
        ctx.shadowBlur = 22;
        ctx.fillStyle = path.color || 'rgba(34, 24, 56, 0.96)';
        ctx.beginPath();
        ctx.roundRect(path.x, path.y, path.w, path.h, path.r || 22);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = path.edgeColor || '#ffcf56';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
      }
      return;
    }

    if (room.floorStyle === 'royal_sewer') {
      // THE ROYAL GOLDEN SEWERS — Emerald-Turquoise Underground Canals, Brick Walkways & Glinting Sunken Gold!
      ctx.fillStyle = '#071c1b';
      ctx.fillRect(0, 0, room.width, room.height);

      // Shimmering glowing emerald-gold canal water filling the recessed sewer basins
      const shimmer = 0.85 + 0.15 * Math.sin(this.time * 2.6);
      const waterGrad = ctx.createLinearGradient(0, 0, 0, room.height);
      waterGrad.addColorStop(0, '#0a3a36');
      waterGrad.addColorStop(0.5, '#0e4c44');
      waterGrad.addColorStop(1, '#082d2a');
      ctx.fillStyle = waterGrad;
      ctx.fillRect(60, 120, room.width - 120, room.height - 170);

      // Animated golden-emerald canal ripples & sparkling dropped coins drifting in the water!
      for (let wy = 155; wy < room.height - 70; wy += 48) {
        for (let wx = 90; wx < room.width - 90; wx += 110) {
          const drift = Math.sin(this.time * 1.9 + wx * 0.03 + wy * 0.02) * 14;
          ctx.fillStyle = `rgba(99, 230, 168, ${0.14 * shimmer})`;
          ctx.fillRect(Math.round(wx + drift), wy, 44, 4);
          if ((wx + wy) % 3 === 0) {
            ctx.fillStyle = `rgba(255, 207, 86, ${0.35 * shimmer})`;
            ctx.fillRect(Math.round(wx + drift + 16), wy + 12, 5, 5);
          }
        }
      }

      // Arched mossy-brick Royal Sewer back wall + glowing drainage pipes pouring golden water!
      ctx.fillStyle = '#182b2e';
      ctx.fillRect(0, 0, room.width, 122);
      ctx.fillStyle = '#253d40';
      for (let bx = 0; bx < room.width; bx += 52) {
        ctx.fillRect(bx, 18, 48, 22);
        ctx.fillRect(bx + 24, 46, 48, 22);
        ctx.fillRect(bx, 74, 48, 22);
      }
      ctx.fillStyle = '#ffcf56';
      ctx.fillRect(0, 114, room.width, 8);

      // Glowing arched sewer runoff pipes along the north wall
      for (let px = 210; px < room.width - 140; px += 280) {
        ctx.fillStyle = '#091114';
        ctx.beginPath();
        ctx.arc(px, 92, 34, Math.PI, 0);
        ctx.lineTo(px + 34, 118);
        ctx.lineTo(px - 34, 118);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ffcf56';
        ctx.lineWidth = 4;
        ctx.stroke();
        // Pouring turquoise-gold water cascade
        ctx.fillStyle = 'rgba(44, 244, 255, 0.38)';
        ctx.fillRect(px - 18, 96, 36, 38);
      }

      // Raised royal stone walkways & bridges (room.paths rendered on top of the canal!)
      for (const path of room.paths || []) {
        ctx.save();
        ctx.fillStyle = path.color || '#334047';
        ctx.beginPath();
        ctx.roundRect(path.x, path.y, path.w, path.h, path.r || 12);
        ctx.fill();
        ctx.strokeStyle = path.edgeColor || 'rgba(255, 207, 86, 0.65)';
        ctx.lineWidth = 4;
        ctx.stroke();
        // Stone flagstone tile lines
        ctx.strokeStyle = 'rgba(10, 18, 22, 0.35)';
        ctx.lineWidth = 2;
        for (let tx = path.x + 36; tx < path.x + path.w; tx += 36) {
          ctx.beginPath();
          ctx.moveTo(tx, path.y + 4);
          ctx.lineTo(tx, path.y + path.h - 4);
          ctx.stroke();
        }
        ctx.restore();
      }
      return;
    }

    if (room.floorStyle === 'royal_palace') {
      // OPULENT ROYAL FROG PALACE — Checkered Cream & Gold Marble, Stained Glass & Plush Crimson Velvet Carpet!
      ctx.fillStyle = '#0e1124';
      ctx.fillRect(0, 0, room.width, room.height);

      const rx = 70;
      const ry = 148;
      const rw = room.width - 140;
      const rh = room.height - 196;

      // Gleaming checkered marble tiles
      const tile = 44;
      for (let ty = ry; ty < ry + rh; ty += tile) {
        for (let tx = rx; tx < rx + rw; tx += tile) {
          const odd = ((Math.floor((tx - rx) / tile) + Math.floor((ty - ry) / tile)) % 2) === 0;
          ctx.fillStyle = odd ? '#efe7d6' : '#d6c8ad';
          ctx.fillRect(tx, ty, Math.min(tile, rx + rw - tx), Math.min(tile, ry + rh - ty));
        }
      }

      // Gold marble floor inlay border
      ctx.strokeStyle = '#ffcf56';
      ctx.lineWidth = 5;
      ctx.strokeRect(rx + 8, ry + 8, rw - 16, rh - 16);

      // Ornate Royal Sapphire & Gold Back Wall
      ctx.fillStyle = '#1b2652';
      ctx.fillRect(rx, 30, rw, ry - 30);
      ctx.fillStyle = '#ffcf56';
      ctx.fillRect(rx, 30, rw, 8);
      ctx.fillRect(rx, ry - 10, rw, 10);

      // Tall Glowing Stained-Glass Cathedral Windows along the palace back wall!
      const winCount = Math.max(4, Math.floor(rw / 170));
      const winSpacing = rw / (winCount + 1);
      for (let i = 1; i <= winCount; i++) {
        const wx = Math.round(rx + i * winSpacing);
        const wy = 78;
        ctx.fillStyle = '#0b0e1c';
        ctx.beginPath();
        ctx.arc(wx, wy, 22, Math.PI, 0);
        ctx.lineTo(wx + 22, ry - 14);
        ctx.lineTo(wx - 22, ry - 14);
        ctx.closePath();
        ctx.fill();

        const gCol = i % 2 === 0 ? '#2cf4ff' : '#ffcf56';
        ctx.fillStyle = gCol;
        ctx.shadowColor = gCol;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(wx, wy + 2, 17, Math.PI, 0);
        ctx.lineTo(wx + 17, ry - 16);
        ctx.lineTo(wx - 17, ry - 16);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;

        // Soft golden sunbeam spilling onto the marble floor
        const beam = ctx.createLinearGradient(wx, ry, wx, ry + 135);
        beam.addColorStop(0, 'rgba(255, 228, 140, 0.22)');
        beam.addColorStop(1, 'rgba(255, 228, 140, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(wx - 22, ry);
        ctx.lineTo(wx + 22, ry);
        ctx.lineTo(wx + 46, ry + 135);
        ctx.lineTo(wx - 46, ry + 135);
        ctx.closePath();
        ctx.fill();
      }

      // Plush Crimson & Gold Royal Carpet running straight up the center aisle to King Ribbert's Throne!
      const carpetW = 138;
      const carpetX = Math.round(room.width * 0.5 - carpetW * 0.5);
      ctx.fillStyle = '#9e0d2a';
      ctx.fillRect(carpetX, ry + 10, carpetW, rh - 10);
      ctx.fillStyle = '#c41436';
      ctx.fillRect(carpetX + 12, ry + 10, carpetW - 24, rh - 10);
      // Gold embroidered carpet trims
      ctx.fillStyle = '#ffcf56';
      ctx.fillRect(carpetX, ry + 10, 6, rh - 10);
      ctx.fillRect(carpetX + carpetW - 6, ry + 10, 6, rh - 10);
      ctx.fillRect(carpetX + 12, ry + 10, 3, rh - 10);
      ctx.fillRect(carpetX + carpetW - 15, ry + 10, 3, rh - 10);

      // Golden diamond royal motifs woven down the carpet
      for (let cy = ry + 64; cy < ry + rh - 24; cy += 74) {
        ctx.fillStyle = 'rgba(255, 207, 86, 0.55)';
        ctx.beginPath();
        ctx.moveTo(room.width * 0.5, cy - 12);
        ctx.lineTo(room.width * 0.5 + 14, cy);
        ctx.lineTo(room.width * 0.5, cy + 12);
        ctx.lineTo(room.width * 0.5 - 14, cy);
        ctx.closePath();
        ctx.fill();
      }
      return;
    }

    if (room.floorStyle === 'wood') {
      // Warm old-timey wooden floorboards & dark timber interior walls!
      ctx.fillStyle = '#0c1c12';
      ctx.fillRect(0, 0, room.width, room.height);

      const rx = 70;
      const ry = 128;
      const rw = room.width - 140;
      const rh = room.height - 178;
      ctx.fillStyle = '#291c15';
      ctx.fillRect(rx, ry, rw, rh);

      ctx.strokeStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.lineWidth = 2;
      for (let py = ry + 26; py < ry + rh; py += 26) {
        ctx.beginPath();
        ctx.moveTo(rx, py);
        ctx.lineTo(rx + rw, py);
        ctx.stroke();
      }

      ctx.fillStyle = '#1f1614';
      ctx.fillRect(rx, 42, rw, ry - 42);
      ctx.fillStyle = '#4f3524';
      ctx.fillRect(rx, 42, rw, 8);
      ctx.fillRect(rx, ry - 8, rw, 8);
      for (let wx = rx; wx <= rx + rw; wx += 95) {
        ctx.fillRect(wx, 42, 7, ry - 42);
      }

      const rugW = Math.min(280, rw * 0.5);
      const rugH = 120;
      const rugX = Math.round(room.width * 0.5 - rugW * 0.5);
      const rugY = Math.round(ry + rh * 0.54 - rugH * 0.5);
      ctx.fillStyle = '#45192b';
      ctx.strokeStyle = '#c49845';
      ctx.lineWidth = 3;
      ctx.fillRect(rugX, rugY, rugW, rugH);
      ctx.strokeRect(rugX + 6, rugY + 6, rugW - 12, rugH - 12);
      return;
    }

    // Lush emerald FOREST-GREEN GRASS for Firefly City, Toll Bridge, and Livy's Mansion!
    if (room.floorStyle === 'forest_city') {
      if (!this.greenGrassPattern) {
        this.greenGrassPattern = ctx.createPattern(this.greenGrassTile, 'repeat');
      }
      ctx.fillStyle = this.greenGrassPattern || '#194d2c';
      ctx.fillRect(0, 0, room.width, room.height);
    } else {
      if (!this.floorPattern) {
        this.floorPattern = ctx.createPattern(this.floorTile, 'repeat');
      }
      ctx.fillStyle = this.floorPattern || '#03050a';
      ctx.fillRect(0, 0, room.width, room.height);

      ctx.fillStyle = `rgba(${Math.round(this.biomeTint.r)}, ${Math.round(this.biomeTint.g)}, ${Math.round(this.biomeTint.b)}, 0.14)`;
      ctx.fillRect(0, 0, room.width, room.height);
    }

    // Woodland trails / old-timey cobblestone streets!
    for (const path of room.paths || []) {
      ctx.save();
      const cx = path.x + path.w * 0.5;
      const cy = path.y + path.h * 0.5;
      ctx.fillStyle = path.color || 'rgba(18, 25, 36, 0.55)';
      ctx.shadowColor = path.color || 'rgba(18, 25, 36, 0.65)';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.roundRect(path.x + 6, path.y + 6, Math.max(20, path.w - 12), Math.max(20, path.h - 12), path.r || 36);
      ctx.fill();
      ctx.shadowBlur = 0;

      if (room.floorStyle === 'cobble' || room.floorStyle === 'forest_city') {
        ctx.strokeStyle = 'rgba(255, 224, 150, 0.14)';
        ctx.lineWidth = 1.5;
        for (let bx = path.x + 20; bx < path.x + path.w - 20; bx += 38) {
          for (let by = path.y + 18; by < path.y + path.h - 18; by += 26) {
            const offset = ((Math.floor(by / 26) % 2) * 16);
            ctx.strokeRect(bx + offset, by, 30, 18);
          }
        }
      }

      // Subtle worn inner footpath + scattered dark stones
      ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
      ctx.beginPath();
      ctx.roundRect(path.x + 18, path.y + 18, Math.max(12, path.w - 36), Math.max(12, path.h - 36), (path.r || 36) * 0.8);
      ctx.fill();

      // Organic stepping flagstones along path center
      ctx.fillStyle = 'rgba(18, 22, 32, 0.65)';
      ctx.strokeStyle = path.edgeColor || 'rgba(44, 244, 255, 0.12)';
      ctx.lineWidth = 1;
      const vertical = path.h > path.w;
      const steps = Math.max(2, Math.floor((vertical ? path.h : path.w) / 72));
      for (let i = 0; i < steps; i++) {
        const frac = (i + 0.5) / steps;
        const sx = vertical ? cx + Math.sin(i * 2.3) * 14 : path.x + path.w * frac;
        const sy = vertical ? path.y + path.h * frac : cy + Math.cos(i * 2.1) * 12;
        ctx.beginPath();
        ctx.ellipse(sx, sy, 14 + (i % 3) * 3, 8 + (i % 2) * 3, (i % 4) * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Ancient carved stone ruin circles with subtle radial glow
    for (const ring of room.ruinCircles || []) {
      ctx.save();
      const rg = ctx.createRadialGradient(ring.x, ring.y, 10, ring.x, ring.y, ring.rx);
      rg.addColorStop(0, 'rgba(255, 207, 86, 0.09)');
      rg.addColorStop(0.7, 'rgba(158, 91, 255, 0.06)');
      rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.ellipse(ring.x, ring.y, ring.rx * 1.15, ring.ry * 1.15, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = ring.color || 'rgba(158, 91, 255, 0.42)';
      ctx.lineWidth = 2.2;
      ctx.shadowColor = ring.color || '#9e5bff';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.ellipse(ring.x, ring.y, ring.rx, ring.ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([8, 10]);
      ctx.beginPath();
      ctx.ellipse(ring.x, ring.y, ring.rx * 0.72, ring.ry * 0.72, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  _renderNeonRiver(ctx, rv) {
    ctx.save();
    const grad = ctx.createLinearGradient(rv.x, rv.y, rv.x + rv.w, rv.y + rv.h);
    grad.addColorStop(0, '#021826');
    grad.addColorStop(0.25, '#07455e');
    grad.addColorStop(0.5, '#0b738f');
    grad.addColorStop(0.75, '#07455e');
    grad.addColorStop(1, '#021826');
    ctx.fillStyle = grad;
    ctx.shadowColor = '#2cf4ff';
    ctx.shadowBlur = 28;
    ctx.fillRect(rv.x, rv.y, rv.w, rv.h);
    ctx.shadowBlur = 0;

    // Luminous shoreline moss edge
    ctx.strokeStyle = 'rgba(44, 244, 255, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(rv.x, rv.y); ctx.lineTo(rv.x, rv.y + rv.h);
    ctx.moveTo(rv.x + rv.w, rv.y); ctx.lineTo(rv.x + rv.w, rv.y + rv.h);
    ctx.stroke();

    // Animated glowing water currents
    ctx.strokeStyle = 'rgba(130, 250, 255, 0.52)';
    ctx.lineWidth = 1.8;
    const count = Math.floor(rv.h / 24);
    for (let i = 0; i < count; i++) {
      const ry = rv.y + ((i * 24 + this.time * 32) % rv.h);
      const rx = rv.x + 14 + Math.sin(this.time * 2.2 + i) * 9;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rv.x + rv.w * 0.5, ry - 6, rv.x + rv.w - 14, ry);
      ctx.stroke();
    }

    // Weathered timber bridge with lantern posts
    if (rv.bridge) {
      const b = rv.bridge;
      ctx.fillStyle = '#1b1416';
      ctx.strokeStyle = '#c49845';
      ctx.lineWidth = 2.4;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = 'rgba(255, 224, 150, 0.16)';
      ctx.lineWidth = 1.5;
      for (let px = b.x + 14; px < b.x + b.w; px += 15) {
        ctx.beginPath();
        ctx.moveTo(px, b.y + 2);
        ctx.lineTo(px, b.y + b.h - 2);
        ctx.stroke();
      }
      // Corner bridge lantern posts
      [[b.x + 6, b.y + 6], [b.x + b.w - 6, b.y + 6], [b.x + 6, b.y + b.h - 6], [b.x + b.w - 6, b.y + b.h - 6]].forEach(([lx, ly]) => {
        ctx.fillStyle = '#ffcf56';
        ctx.shadowColor = '#ffcf56';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(lx, ly, 3.5, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();
  }

  _renderBloodTrail(ctx, b) {
    ctx.save();
    // Deep coagulated outer crimson pool
    ctx.fillStyle = b.bright ? '#9c081e' : '#630412';
    ctx.shadowColor = 'rgba(230, 20, 48, 0.45)';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.ellipse(b.x, b.y, (b.rx || 16) * 1.12, (b.ry || 8) * 1.12, b.rot || 0, 0, Math.PI * 2);
    ctx.fill();

    // Vivid glossy wet crimson core
    ctx.shadowBlur = 0;
    ctx.fillStyle = b.bright ? '#e61938' : '#a80c24';
    ctx.beginPath();
    ctx.ellipse(b.x - 1, b.y - 1, (b.rx || 16) * 0.78, (b.ry || 8) * 0.75, b.rot || 0, 0, Math.PI * 2);
    ctx.fill();

    // Specular wet sheen
    ctx.fillStyle = 'rgba(255, 160, 175, 0.32)';
    ctx.beginPath();
    ctx.ellipse(b.x - (b.rx || 16) * 0.25, b.y - (b.ry || 8) * 0.25, (b.rx || 16) * 0.24, (b.ry || 8) * 0.16, b.rot || 0, 0, Math.PI * 2);
    ctx.fill();

    if (b.drops) {
      ctx.fillStyle = '#d91634';
      for (const [dx, dy, dr] of b.drops) {
        ctx.beginPath();
        ctx.arc(b.x + dx, b.y + dy, dr, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  _renderPortalGlow(ctx, portal) {
    ctx.save();
    const pulse = 0.4 + 0.35 * Math.sin(this.time * 3.2);
    const cx = portal.x + portal.w * 0.5;
    const cy = portal.y + portal.h * 0.5;
    const col = portal.color || '#2cf4ff';
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(portal.w, portal.h) * 0.75);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = pulse * 0.58;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(portal.w, portal.h) * 0.75, 0, Math.PI * 2);
    ctx.fill();

    if (portal.label) {
      ctx.globalAlpha = 0.85;
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 10;
      ctx.textAlign = 'center';
      ctx.fillText(portal.label, cx, cy + 4);
    }
    ctx.restore();
  }

  _renderRootEyes(ctx, eye) {
    const blinkCycle = Math.sin(this.time * 0.9 + eye.phase);
    const open = blinkCycle > -0.88 ? 1 : 0.1;
    const p = store.game.player;
    const ang = Math.atan2(p.y - eye.y, p.x - eye.x);
    const lookX = Math.cos(ang) * 2.2;
    const lookY = Math.sin(ang) * 1.2;

    ctx.save();
    ctx.fillStyle = eye.color || '#ffcf56';
    ctx.shadowColor = eye.color || '#ffcf56';
    ctx.shadowBlur = 12;
    [-7, 7].forEach((ox) => {
      ctx.beginPath();
      ctx.ellipse(eye.x + ox, eye.y, 4.8, 2.9 * open, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#000000';
    [-7, 7].forEach((ox) => {
      ctx.beginPath();
      ctx.arc(eye.x + ox + lookX, eye.y + lookY, 1.5 * open, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  _renderObsidianTree(ctx, tr) {
    renderPixelTree(ctx, tr.x, tr.y, tr.scale || 1, tr.rimColor || null);
  }

  _renderMushroomCluster(ctx, m) {
    renderPixelMushrooms(ctx, m.x, m.y, m.scale || 1, m.color || '#2cf4ff', this.time);
  }

  _renderSaveLantern(ctx, sl) {
    const flicker = 0.86 + 0.14 * Math.sin(this.time * 6.5);
    ctx.save();
    ctx.translate(sl.x, sl.y);

    // Warm golden sanctuary halo
    const g = ctx.createRadialGradient(0, -28, 6, 0, -28, 108 * flicker);
    g.addColorStop(0, 'rgba(255, 218, 110, 0.58)');
    g.addColorStop(0.45, 'rgba(44, 244, 255, 0.16)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -28, 108 * flicker, 0, Math.PI * 2);
    ctx.fill();

    // Mossy stone base
    ctx.fillStyle = '#181a24';
    ctx.beginPath();
    ctx.ellipse(0, 6, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ornate wrought-iron shepherd hook
    ctx.strokeStyle = '#3d4054';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(0, -52);
    ctx.quadraticCurveTo(0, -66, 16, -62);
    ctx.quadraticCurveTo(22, -59, 18, -50);
    ctx.stroke();

    // Hanging gothic brass lantern
    const sway = Math.sin(this.time * 2.1) * 2.8;
    ctx.translate(16 + sway, -40);
    ctx.fillStyle = '#221d18';
    ctx.beginPath();
    ctx.moveTo(-9, -10); ctx.lineTo(0, -17); ctx.lineTo(9, -10);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fff3b5';
    ctx.shadowColor = '#ffcf56';
    ctx.shadowBlur = 22;
    ctx.fillRect(-7, -10, 14, 18);
    ctx.strokeStyle = '#2a2219';
    ctx.lineWidth = 2;
    ctx.strokeRect(-7, -10, 14, 18);
    ctx.beginPath();
    ctx.moveTo(0, -10); ctx.lineTo(0, 8);
    ctx.stroke();
    ctx.restore();
  }

  _renderProp(ctx, prop) {
    ctx.save();
    ctx.translate(prop.x, prop.y);
    if (prop.kind === 'shattered_lantern') {
      ctx.fillStyle = '#2b2c38';
      ctx.fillRect(-12, -5, 24, 11);
      ctx.fillStyle = 'rgba(255, 207, 86, 0.72)';
      ctx.shadowColor = '#ffcf56';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(3, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop.kind === 'camp_pack') {
      ctx.fillStyle = '#232e3c';
      ctx.strokeStyle = '#60738a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-18, -13, 36, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e61938';
      ctx.beginPath();
      ctx.ellipse(6, -2, 9, 5.5, 0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop.kind === 'dead_fire') {
      ctx.fillStyle = '#1b161c';
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      const ember = 0.7 + 0.3 * Math.sin(this.time * 5);
      ctx.fillStyle = '#ff3a24';
      ctx.shadowColor = '#ff3a24';
      ctx.shadowBlur = 14 * ember;
      ctx.beginPath();
      ctx.arc(-5, -2, 3.6, 0, Math.PI * 2);
      ctx.arc(7, 2, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop.kind === 'archway') {
      // Grand Hollow Shrine Archway — uses the actual Woodlands Tree Archway & Hanging Lantern art!
      const archImg = shrineArchImg.complete && shrineArchImg.naturalWidth > 0 ? shrineArchImg : null;
      const flick = 0.85 + 0.15 * Math.sin(this.time * 3.8);
      const aura = ctx.createRadialGradient(0, -110, 12, 0, -110, 155 * flick);
      aura.addColorStop(0, 'rgba(255, 214, 102, 0.48)');
      aura.addColorStop(0.5, 'rgba(158, 91, 255, 0.22)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -110, 155 * flick, 0, Math.PI * 2);
      ctx.fill();

      if (archImg) {
        const aw = 290;
        const ah = aw * (archImg.naturalHeight / Math.max(1, archImg.naturalWidth));
        ctx.drawImage(archImg, -aw * 0.5, -ah + 28, aw, ah);
      } else {
        ctx.strokeStyle = '#9e5bff';
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.arc(0, -18, 92, Math.PI, 0);
        ctx.stroke();
      }
    } else if (prop.kind === 'monolith') {
      ctx.fillStyle = '#11121c';
      ctx.strokeStyle = '#e61938';
      ctx.shadowColor = '#e61938';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-18, 8);
      ctx.lineTo(-12, -58);
      ctx.lineTo(12, -64);
      ctx.lineTo(18, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (prop.kind === 'journal') {
      ctx.fillStyle = '#e8dcc8';
      ctx.fillRect(-11, -7, 22, 15);
      ctx.fillStyle = '#e61938';
      ctx.fillRect(-3, -4, 10, 6);
    } else if (prop.kind === 'shop_counter') {
      // Old-timey wooden merchant / precinct desk counter
      ctx.fillStyle = '#0c0806';
      ctx.fillRect(-116, -20, 232, 42);
      ctx.fillStyle = '#523421';
      ctx.fillRect(-112, -16, 224, 34);
      ctx.fillStyle = '#7a5233';
      ctx.fillRect(-112, -16, 224, 8);
      // Glowing lantern & brass register on counter
      ctx.fillStyle = '#ffcf56';
      ctx.fillRect(66, -26, 22, 14);
      ctx.fillStyle = '#2cf4ff';
      ctx.shadowColor = '#2cf4ff';
      ctx.shadowBlur = 12;
      ctx.fillRect(-84, -24, 14, 12);
    } else if (prop.kind === 'shop_shelf') {
      ctx.fillStyle = '#3b2517';
      ctx.strokeStyle = '#080607';
      ctx.lineWidth = 3;
      ctx.fillRect(-52, -54, 104, 58);
      ctx.strokeRect(-52, -54, 104, 58);
      // Glowing potion bottles & blades on shelves
      const cols = ['#2cf4ff', '#ffcf56', '#ff2ebd', '#ff2442', '#63e6a8'];
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = cols[i];
        ctx.fillRect(-40 + i * 18, -44, 10, 14);
        ctx.fillStyle = cols[(i + 2) % 5];
        ctx.fillRect(-40 + i * 18, -20, 10, 14);
      }
    } else if (prop.kind === 'hearth') {
      // Warm old-timey brick fireplace with flickering pixel fire!
      ctx.fillStyle = '#2b2226';
      ctx.strokeStyle = '#080607';
      ctx.lineWidth = 3;
      ctx.fillRect(-38, -56, 76, 58);
      ctx.strokeRect(-38, -56, 76, 58);
      ctx.fillStyle = '#0a0708';
      ctx.fillRect(-22, -30, 44, 30);
      const fh = Math.round(14 + Math.sin(this.time * 14) * 4);
      ctx.fillStyle = '#ff4b24';
      ctx.shadowColor = '#ff7b24';
      ctx.shadowBlur = 18;
      ctx.fillRect(-14, -fh - 4, 28, fh);
      ctx.fillStyle = '#ffcf56';
      ctx.fillRect(-8, -Math.round(fh * 0.7) - 4, 16, Math.round(fh * 0.7));
    } else if (prop.kind === 'wood_table') {
      ctx.fillStyle = '#472d1c';
      ctx.strokeStyle = '#0a0706';
      ctx.lineWidth = 3;
      ctx.fillRect(-42, -24, 84, 42);
      ctx.strokeRect(-42, -24, 84, 42);
      ctx.fillStyle = '#ffcf56';
      ctx.fillRect(-6, -14, 10, 12);
    } else if (prop.kind === 'old_bed') {
      ctx.fillStyle = '#422a1b';
      ctx.fillRect(-34, -44, 68, 72);
      ctx.fillStyle = '#d9cfc2';
      ctx.fillRect(-28, -36, 56, 18);
      ctx.fillStyle = '#781d34';
      ctx.fillRect(-28, -16, 56, 38);
    } else if (prop.kind === 'royal_throne') {
      renderRoyalThrone(ctx, 0, 0, this.time);
    } else if (prop.kind === 'royal_pillar') {
      renderRoyalPillar(ctx, 0, 0, this.time);
    } else if (prop.kind === 'royal_fence_h') {
      // Ornate wrought-iron & solid-gold spiked castle perimeter fence (horizontal)
      const w = prop.w || 340;
      const half = Math.round(w * 0.5);
      // Stone curb base
      ctx.fillStyle = '#c8c0b2';
      ctx.fillRect(-half, -10, w, 14);
      ctx.fillStyle = '#ffcf56';
      ctx.fillRect(-half, -12, w, 4);
      // Wrought-iron horizontal rails
      ctx.fillStyle = '#181c2b';
      ctx.fillRect(-half, -48, w, 6);
      ctx.fillRect(-half, -24, w, 5);
      // Vertical golden-tipped spear bars
      for (let bx = -half + 10; bx <= half - 10; bx += 16) {
        ctx.fillStyle = '#20263b';
        ctx.fillRect(bx - 2, -56, 4, 46);
        ctx.fillStyle = '#ffcf56';
        ctx.fillRect(bx - 3, -62, 6, 7);
      }
      // Corner stone-and-gold fence posts
      [-half, half - 16].forEach((px) => {
        ctx.fillStyle = '#ded6c7';
        ctx.fillRect(px, -64, 16, 68);
        ctx.fillStyle = '#ffcf56';
        ctx.fillRect(px - 2, -70, 20, 8);
      });
    } else if (prop.kind === 'royal_fence_v') {
      // Ornate wrought-iron & solid-gold spiked castle perimeter fence (vertical side flank)
      const h = prop.h || 290;
      const top = -h;
      ctx.fillStyle = '#c8c0b2';
      ctx.fillRect(-8, top, 16, h + 6);
      ctx.fillStyle = '#1c2236';
      ctx.fillRect(-5, top - 16, 10, h + 14);
      for (let py = top; py <= 0; py += 26) {
        ctx.fillStyle = '#ffcf56';
        ctx.fillRect(-7, py - 18, 14, 6);
      }
    } else if (prop.kind === 'royal_outer_gate') {
      // GRAND ROYAL CASTLE OUTER PASSWORD GATE (Closed with glowing golden padlock OR swung open!)
      const isOpen = Boolean(prop.isOpen);
      const flick = 0.88 + 0.12 * Math.sin(this.time * 4.2);
      // Twin massive stone-and-gold gatehouse pillars
      [-82, 54].forEach((px) => {
        ctx.fillStyle = '#dcd4c5';
        ctx.fillRect(px, -96, 28, 102);
        ctx.strokeStyle = '#121521';
        ctx.lineWidth = 3;
        ctx.strokeRect(px, -96, 28, 102);
        ctx.fillStyle = '#ffcf56';
        ctx.fillRect(px - 4, -104, 36, 10);
        // Glowing golden gate lantern orb atop each pillar
        ctx.shadowColor = '#ffcf56';
        ctx.shadowBlur = 16 * flick;
        ctx.beginPath();
        ctx.arc(px + 14, -112, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });
      // Overhead royal golden arch spanning the outer gate
      ctx.strokeStyle = '#ffcf56';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(0, -88, 68, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = '#181c2b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -88, 73, Math.PI, 0);
      ctx.stroke();

      if (!isOpen) {
        // CLOSED & LOCKED IRON-AND-GOLD DOUBLE GATE BARS!
        ctx.fillStyle = '#171c2c';
        ctx.fillRect(-54, -76, 108, 76);
        for (let bx = -46; bx <= 46; bx += 14) {
          ctx.fillStyle = '#2d354f';
          ctx.fillRect(bx - 2, -82, 5, 82);
          ctx.fillStyle = '#ffcf56';
          ctx.fillRect(bx - 3, -88, 7, 7);
        }
        // Horizontal gold crossbars
        ctx.fillStyle = '#ffcf56';
        ctx.fillRect(-54, -56, 108, 6);
        ctx.fillRect(-54, -22, 108, 6);
        // Giant glowing golden padlock emblem in center!
        ctx.save();
        ctx.fillStyle = '#ffcf56';
        ctx.shadowColor = '#ffcf56';
        ctx.shadowBlur = 18 * flick;
        ctx.fillRect(-14, -48, 28, 24);
        ctx.strokeStyle = '#ffcf56';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, -48, 10, Math.PI, 0);
        ctx.stroke();
        ctx.fillStyle = '#121521';
        ctx.fillRect(-3, -40, 6, 9);
        ctx.restore();
      } else {
        // SWUNG WIDE OPEN — golden gate leaves folded neatly against pillars!
        ctx.fillStyle = '#232a40';
        ctx.fillRect(-56, -78, 14, 78);
        ctx.fillRect(42, -78, 14, 78);
        ctx.fillStyle = '#ffcf56';
        ctx.fillRect(-56, -54, 14, 5);
        ctx.fillRect(42, -54, 14, 5);
      }
    } else if (prop.kind === 'sewer_grate') {
      // Gleaming Brass & Gold Royal Sewer Manhole Hatch!
      const isOpen = Boolean(prop.isOpen);
      const pulse = 0.82 + 0.18 * Math.sin(this.time * 4.5);
      ctx.fillStyle = '#141924';
      ctx.beginPath();
      ctx.ellipse(0, 0, 34, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffcf56';
      ctx.lineWidth = 4;
      ctx.stroke();
      if (isOpen) {
        // Glowing emerald-gold portal descent + ladder rungs!
        const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 38 * pulse);
        g.addColorStop(0, 'rgba(99, 230, 168, 0.72)');
        g.addColorStop(0.6, 'rgba(255, 207, 86, 0.35)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(0, 0, 38 * pulse, 24 * pulse, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#071c1b';
        ctx.beginPath();
        ctx.ellipse(0, 0, 26, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffcf56';
        ctx.fillRect(-8, -10, 3, 20);
        ctx.fillRect(5, -10, 3, 20);
        ctx.fillRect(-8, -5, 16, 3);
        ctx.fillRect(-8, 3, 16, 3);
      } else {
        // Closed heavy iron-and-gold sewer grate bars
        ctx.fillStyle = '#2d354a';
        ctx.beginPath();
        ctx.ellipse(0, 0, 28, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0b0e17';
        for (let bx = -18; bx <= 18; bx += 9) {
          ctx.fillRect(bx - 1, -11, 3, 22);
        }
      }
    } else if (prop.kind === 'gold_pile') {
      // Sparkling Mound of Sunken Royal Frog Gold Coins!
      const flick = 0.8 + 0.2 * Math.sin(this.time * 6 + prop.x);
      const glow = ctx.createRadialGradient(0, -10, 4, 0, -10, 48 * flick);
      glow.addColorStop(0, 'rgba(255, 218, 96, 0.58)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, -10, 48 * flick, 0, Math.PI * 2);
      ctx.fill();
      // Coin mound silhouette
      ctx.fillStyle = '#c48617';
      ctx.beginPath();
      ctx.ellipse(0, 2, 28, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffcf56';
      ctx.beginPath();
      ctx.arc(0, -6, 18, Math.PI, 0);
      ctx.lineTo(24, 4);
      ctx.lineTo(-24, 4);
      ctx.closePath();
      ctx.fill();
      // Sparkles & gems mixed in!
      ctx.fillStyle = '#fff8d4';
      ctx.fillRect(-10, -12, 5, 5);
      ctx.fillRect(7, -8, 4, 4);
      ctx.fillStyle = '#2cf4ff';
      ctx.fillRect(-2, -16, 6, 6);
    } else if (prop.kind === 'golden_valve') {
      // Giant Gleaming Royal Sewer Treasury Overflow Wheel!
      const spin = prop.isOpen ? this.time * 2.2 : 0;
      ctx.fillStyle = '#2d3b42';
      ctx.fillRect(-22, -48, 44, 52);
      ctx.strokeStyle = '#ffcf56';
      ctx.lineWidth = 3;
      ctx.strokeRect(-22, -48, 44, 52);
      ctx.save();
      ctx.translate(0, -24);
      ctx.rotate(spin);
      ctx.strokeStyle = '#ffcf56';
      ctx.shadowColor = '#ffcf56';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-18, 0); ctx.lineTo(18, 0);
      ctx.moveTo(0, -18); ctx.lineTo(0, 18);
      ctx.stroke();
      ctx.restore();
    } else if (prop.kind === 'emerald_tiara') {
      // Sparkling Lost Emerald Tiara in the Royal Lily Gardens!
      const pulse = 0.8 + 0.2 * Math.sin(this.time * 5.5);
      const glow = ctx.createRadialGradient(0, -8, 2, 0, -8, 34 * pulse);
      glow.addColorStop(0, 'rgba(99, 230, 168, 0.7)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, -8, 34 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffcf56';
      ctx.beginPath();
      ctx.moveTo(-14, 2);
      ctx.lineTo(-16, -10);
      ctx.lineTo(-6, -3);
      ctx.lineTo(0, -14);
      ctx.lineTo(6, -3);
      ctx.lineTo(16, -10);
      ctx.lineTo(14, 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#63e6a8';
      ctx.fillRect(-3, -8, 6, 6);
    } else if (prop.kind === 'slot_machine') {
      // Blinking Golden-Neon Eclipse Casino Slot Machine!
      const blink = Math.floor(this.time * 5 + prop.x) % 2 === 0;
      ctx.fillStyle = '#241136';
      ctx.strokeStyle = '#ffcf56';
      ctx.lineWidth = 3;
      ctx.fillRect(-26, -64, 52, 68);
      ctx.strokeRect(-26, -64, 52, 68);
      // Glowing reel window
      ctx.fillStyle = '#fff8e2';
      ctx.fillRect(-18, -46, 36, 20);
      ctx.fillStyle = blink ? '#ff2442' : '#ff2ebd';
      ctx.fillRect(-14, -40, 8, 8);
      ctx.fillStyle = '#ffcf56';
      ctx.fillRect(-4, -40, 8, 8);
      ctx.fillStyle = blink ? '#2cf4ff' : '#63e6a8';
      ctx.fillRect(6, -40, 8, 8);
      // Neon jackpot topper & pull lever
      ctx.fillStyle = blink ? '#ffcf56' : '#ff2ebd';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 14;
      ctx.fillRect(-16, -72, 32, 8);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ff2442';
      ctx.fillRect(26, -46, 8, 18);
      ctx.beginPath();
      ctx.arc(30, -48, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop.kind === 'memory_crystal') {
      // Levitating Cyan-Gold Memory Hologram Crystal!
      const bob = Math.sin(this.time * 3 + prop.x) * 5;
      const g = ctx.createRadialGradient(0, -34 + bob, 4, 0, -34 + bob, 48);
      g.addColorStop(0, 'rgba(44, 244, 255, 0.55)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -34 + bob, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2cf4ff';
      ctx.beginPath();
      ctx.moveTo(0, -64 + bob);
      ctx.lineTo(18, -34 + bob);
      ctx.lineTo(0, -6 + bob);
      ctx.lineTo(-18, -34 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffcf56';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (prop.kind === 'celestial_campfire') {
      // Blazing Golden Angelic Reunion Campfire!
      const fl = 0.85 + 0.15 * Math.sin(this.time * 10);
      const glow = ctx.createRadialGradient(0, -18, 6, 0, -18, 92 * fl);
      glow.addColorStop(0, 'rgba(255, 224, 120, 0.72)');
      glow.addColorStop(0.55, 'rgba(255, 130, 56, 0.25)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, -18, 92 * fl, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#472d1c';
      ctx.fillRect(-20, -4, 40, 10);
      ctx.fillStyle = '#ffcf56';
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.lineTo(0, -38 * fl);
      ctx.lineTo(16, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff8d4';
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(0, -24 * fl);
      ctx.lineTo(8, 0);
      ctx.closePath();
      ctx.fill();
    } else if (prop.kind === 'sun_anvil') {
      // Glowing Golden Sun-Forge Anvil!
      const glow = ctx.createRadialGradient(0, -20, 4, 0, -20, 56);
      glow.addColorStop(0, 'rgba(255, 207, 86, 0.55)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, -20, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2d2638';
      ctx.fillRect(-24, -18, 48, 22);
      ctx.fillStyle = '#ffcf56';
      ctx.fillRect(-30, -28, 60, 12);
    } else if (prop.kind === 'grandfather_clock') {
      ctx.fillStyle = '#3b2416';
      ctx.strokeStyle = '#0a0706';
      ctx.lineWidth = 3;
      ctx.fillRect(-22, -88, 44, 92);
      ctx.strokeRect(-22, -88, 44, 92);
      // Glowing frozen 11:47 clock face
      ctx.fillStyle = '#f5eedc';
      ctx.fillRect(-14, -78, 28, 28);
      ctx.fillStyle = '#121521';
      ctx.fillRect(-1, -72, 2, 10);
      ctx.fillRect(-9, -64, 10, 2);
      // Swinging brass pendulum
      const pend = Math.round(Math.sin(this.time * 4) * 6);
      ctx.fillStyle = '#ffcf56';
      ctx.fillRect(pend - 4, -26, 8, 8);
    } else if (prop.kind === 'jail_cell') {
      ctx.fillStyle = '#121520';
      ctx.fillRect(-64, -56, 128, 66);
      ctx.fillStyle = '#6f7b91';
      for (let bx = -58; bx <= 58; bx += 16) {
        ctx.fillRect(bx, -56, 5, 66);
      }
      ctx.fillRect(-64, -56, 128, 6);
      ctx.fillRect(-64, 4, 128, 6);
    }
    ctx.restore();
  }

  _renderCharacter(ctx, ent, sprite) {
    const vec = input.getMoveVector();
    const isPlayerOrFollower = sprite === 'rowan' || sprite === 'marlowe';
    const isMoving =
      isPlayerOrFollower && !this.isBusy() && Math.hypot(vec.x, vec.y) > 0.1;
    renderDetailedOverworldSprite(ctx, ent, sprite, this.time, isMoving);
  }

  _renderLightingOverlay(ctx, w, h, zoom, sx, sy) {
    const px = w * 0.5 + sx + (store.game.player.x - this.camX) * zoom;
    const py = h * 0.5 + sy + (store.game.player.y - 26 - this.camY) * zoom;

    ctx.save();

    // Subtle drifting volumetric forest mist bands
    for (let i = 0; i < 3; i++) {
      const mx = ((this.time * (14 + i * 7) + i * 310) % (w + 400)) - 200;
      const my = h * (0.24 + i * 0.28);
      const mg = ctx.createRadialGradient(mx, my, 20, mx, my, Math.max(w, h) * 0.36);
      mg.addColorStop(
        0,
        `rgba(${Math.min(255, Math.round(this.biomeTint.r * 2.2 + 12))}, ${Math.min(255, Math.round(this.biomeTint.g * 2.2 + 24))}, ${Math.min(255, Math.round(this.biomeTint.b * 2.2 + 34))}, 0.08)`
      );
      mg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = mg;
      ctx.fillRect(0, 0, w, h);
    }

    // Keep Forest-Green City, Royal Palace, Golden Sewers, Eclipse City & Shattered Heavens vivid and bright!
    const isGreenCity = this.currentRoom?.floorStyle === 'forest_city';
    const isRoyalPalace = this.currentRoom?.floorStyle === 'royal_palace';
    const isRoyalSewer = this.currentRoom?.floorStyle === 'royal_sewer';
    const isAstral =
      this.currentRoom?.floorStyle === 'eclipse_city' ||
      this.currentRoom?.floorStyle === 'shattered_heavens';
    const isBrightZone = isGreenCity || isRoyalPalace || isRoyalSewer || isAstral || this.currentRoom?.isCity || this.currentRoom?.floorStyle === 'wood';
    const lightR = isGreenCity || isRoyalPalace || isRoyalSewer || isAstral
      ? Math.max(w, h) * 0.98
      : isBrightZone
      ? Math.min(w, h) * 0.85
      : store.game.companion.joined
      ? Math.min(w, h) * 0.68
      : Math.min(w, h) * 0.5;
    const darkness = ctx.createRadialGradient(px, py, lightR * 0.35, px, py, lightR * 1.48);
    darkness.addColorStop(0, 'rgba(0, 0, 0, 0)');
    darkness.addColorStop(
      0.62,
      isRoyalPalace || isAstral
        ? 'rgba(32, 18, 48, 0.05)'
        : isRoyalSewer
        ? 'rgba(10, 44, 38, 0.10)'
        : isGreenCity
        ? 'rgba(12, 42, 22, 0.08)'
        : `rgba(${Math.round(this.biomeTint.r)}, ${Math.round(this.biomeTint.g)}, ${Math.round(this.biomeTint.b)}, 0.14)`
    );
    darkness.addColorStop(
      1,
      isRoyalPalace || isAstral
        ? 'rgba(14, 8, 28, 0.24)'
        : isRoyalSewer
        ? 'rgba(4, 24, 22, 0.38)'
        : isGreenCity
        ? 'rgba(8, 28, 16, 0.34)'
        : isBrightZone
        ? 'rgba(0, 0, 0, 0.52)'
        : 'rgba(0, 0, 0, 0.78)'
    );
    ctx.fillStyle = darkness;
    ctx.fillRect(0, 0, w, h);

    // Flashing red/blue police siren edge glow while Wanted in Firefly City!
    if ((store.game.wantedLevel || 0) > 0 && this.currentRoom?.isCity) {
      const bluePhase = Math.floor(this.time * 6) % 2 === 0;
      const edge = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.34, w * 0.5, h * 0.5, Math.max(w, h) * 0.65);
      edge.addColorStop(0, 'rgba(0,0,0,0)');
      edge.addColorStop(1, bluePhase ? 'rgba(56, 132, 255, 0.24)' : 'rgba(255, 36, 66, 0.24)');
      ctx.fillStyle = edge;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.restore();
  }
}
