// ============================================================================
// WOODLANDS — 2D World Exploration Engine ("Void & Vibrance" Rendering)
// ============================================================================

import { audio } from './audio.js';
import { input } from './input.js';
import { store } from './state.js';
import { dialogue } from './dialogue.js';
import { ParticleSystem } from './particles.js';
import { modals } from './ui_modals.js';
import { ITEMS } from '../content/chapter1/items.js';

export class WorldEngine {
  constructor({ rooms, cutscenes, onLaunchBattle, onReturnToTitle, onChapterEnd }) {
    this.rooms = rooms;
    this.cutscenes = cutscenes;
    this.onLaunchBattle = onLaunchBattle;
    this.onReturnToTitle = onReturnToTitle;
    this.onChapterEnd = onChapterEnd;

    this.particles = new ParticleSystem();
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

    // Player & Companion trail (Deltarune-style smooth following)
    this.playerRadius = 15;
    this.footstepAccum = 0;
    this.trail = [];
    this.companionPos = { x: 340, y: 400, facing: 'down' };

    // Dynamic cutscene actors & move tasks
    this.cutsceneActors = [];
    this.moveTasks = [];
    this.cutsceneRunner = null;

    // Biome lighting interpolation
    this.biomeTint = { r: 10, g: 24, b: 36 };
    this.targetTint = { r: 10, g: 24, b: 36 };

    // Interaction target
    this.nearestInteractable = null;
    this.portalCooldown = 0;
    this.paused = false;

    // HUD & Pause DOM
    this.hudEl = document.getElementById('world-hud');
    this.zoneNameEl = document.getElementById('hud-zone-name');
    this.hpFillEl = document.getElementById('hud-hp-fill');
    this.hpTextEl = document.getElementById('hud-hp-text');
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
      modals.isOpen() ||
      dialogue.isActive() ||
      (this.cutsceneRunner && this.cutsceneRunner.isRunning())
    );
  }

  canOpenMenu() {
    return (
      !this.paused &&
      !modals.isOpen() &&
      !dialogue.isActive() &&
      !(this.cutsceneRunner && this.cutsceneRunner.isRunning())
    );
  }

  enterWorld(roomId = store.game.roomId, spawnX = null, spawnY = null) {
    this.hudEl.classList.remove('hidden');
    input.setGameplayContext(true);
    this.loadRoom(roomId, spawnX, spawnY, true);
    this.updateHUD();
  }

  hideWorldUI() {
    this.hudEl.classList.add('hidden');
    this.promptEl.classList.add('hidden');
    this.pauseModal.classList.add('hidden');
    this.paused = false;
  }

  loadRoom(roomId, spawnX = null, spawnY = null, snapCamera = false) {
    const room = this.rooms[roomId];
    if (!room) return;
    this.currentRoom = room;
    store.game.roomId = roomId;

    if (spawnX !== null && spawnY !== null) {
      store.game.player.x = spawnX;
      store.game.player.y = spawnY;
    }

    this.trail = [];
    for (let i = 0; i < 24; i++) {
      this.trail.push({ x: store.game.player.x, y: store.game.player.y - 2 });
    }
    this.companionPos = {
      x: store.game.player.x - 32,
      y: store.game.player.y - 12,
      facing: store.game.player.facing,
    };

    this.particles.clear();
    this.cutsceneActors = [];
    this.portalCooldown = 0.55;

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

    // Auto-save progress on room entry (once opening cutscene has played)
    if (store.game.flags.introCutsceneSeen) {
      this.autoSave(true);
    }

    // Trigger room entry cutscene if defined and not yet played
    if (room.onEnter && this.cutsceneRunner) {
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
            <span>XP: ${p.xp}</span>
          </div>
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

    // Menu button check
    if (input.consumeMenu()) {
      if (this.paused) this.closePauseMenu();
      else if (this.canOpenMenu()) this.openPauseMenu();
    }

    // Player exploration movement (when not in dialogue/cutscene/pause)
    if (!this.isBusy()) {
      this._updatePlayerMovement(dt);
      this._checkPortals();
      this._updateInteractables();

      if (this.nearestInteractable && input.consumeConfirm()) {
        this._interactWith(this.nearestInteractable);
      }
    } else {
      this.promptEl.classList.add('hidden');
    }

    // Smooth camera tracking clamped to room bounds
    const targetCamX = this.camOverride ? this.camOverride.x : store.game.player.x;
    const targetCamY = this.camOverride ? this.camOverride.y : store.game.player.y;
    const camFollow = Math.min(1, dt * 7.5);
    this.camX += (targetCamX - this.camX) * camFollow;
    this.camY += (targetCamY - this.camY) * camFollow;

    const halfW = canvasW * 0.5;
    const halfH = canvasH * 0.5;
    if (this.currentRoom.width > canvasW) {
      this.camX = Math.max(halfW, Math.min(this.currentRoom.width - halfW, this.camX));
    } else {
      this.camX = this.currentRoom.width * 0.5;
    }
    if (this.currentRoom.height > canvasH) {
      this.camY = Math.max(halfH, Math.min(this.currentRoom.height - halfH, this.camY));
    } else {
      this.camY = this.currentRoom.height * 0.5;
    }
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

      // Breadcrumb trail for Marlowe companion
      const head = this.trail[0];
      if (!head || Math.hypot(p.x - head.x, p.y - head.y) > 4.5) {
        this.trail.unshift({ x: p.x, y: p.y, facing: p.facing });
        if (this.trail.length > 26) this.trail.pop();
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
        audio.playUiMove();
        this.loadRoom(portal.toRoom, portal.toX, portal.toY, false);
        return;
      }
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
        startBattle: (enemyId) => this.onLaunchBattle(enemyId),
        endChapter: (info) => this.onChapterEnd(info),
      });
      this.updateHUD();
    }
  }

  // ==========================================================================
  // RENDERING ("VOID & VIBRANCE" + BLOOD CONTRAST + DYNAMIC LIGHTING)
  // ==========================================================================
  render(ctx, w, h) {
    if (!this.currentRoom) return;
    const room = this.currentRoom;

    // Pure pitch-black void base
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    // Camera transform + shake
    let sx = 0;
    let sy = 0;
    if (this.shakeTimer > 0) {
      sx = (Math.random() - 0.5) * this.shakeIntensity * 2;
      sy = (Math.random() - 0.5) * this.shakeIntensity * 2;
    }

    const offsetX = Math.round(w * 0.5 - this.camX + sx);
    const offsetY = Math.round(h * 0.5 - this.camY + sy);

    ctx.save();
    ctx.translate(offsetX, offsetY);

    // 1. Subtle ground texture / forest path silhouettes against pitch-black void
    this._renderGround(ctx, room);

    // 2. Neon Rivers (if present in room)
    for (const rv of room.rivers || []) {
      this._renderNeonRiver(ctx, rv);
    }

    // 3. Crimson blood trails & splatters (high-contrast pop against pure black!)
    for (const b of room.bloodTrails || []) {
      this._renderBloodTrail(ctx, b);
    }
    this.particles.renderDecals(ctx);

    // 4. Zone Portals (soft glowing bioluminescent exit indicators)
    for (const portal of room.portals || []) {
      if (portal.condition && !portal.condition(store)) continue;
      this._renderPortalGlow(ctx, portal);
    }

    // 5. Hidden Glowing Eyes in the Roots (blink and subtly track Rowan!)
    for (const eye of room.rootEyes || []) {
      this._renderRootEyes(ctx, eye);
    }

    // 6. Y-sorted entities (Trees, Mushrooms, Lanterns, Props, NPCs, Companion, Rowan)
    const drawList = [];

    for (const tr of room.trees || []) {
      drawList.push({ y: tr.y, fn: () => this._renderObsidianTree(ctx, tr) });
    }
    for (const m of room.mushrooms || []) {
      drawList.push({ y: m.y, fn: () => this._renderMushroomCluster(ctx, m) });
    }
    for (const prop of room.props || []) {
      drawList.push({ y: prop.y, fn: () => this._renderProp(ctx, prop) });
    }
    for (const sl of room.saveLanterns || []) {
      drawList.push({ y: sl.y, fn: () => this._renderSaveLantern(ctx, sl) });
    }
    for (const npc of room.npcs || []) {
      if (npc.condition && !npc.condition(store)) continue;
      drawList.push({ y: npc.y, fn: () => this._renderCharacter(ctx, npc, npc.sprite) });
    }
    for (const actor of this.cutsceneActors) {
      drawList.push({ y: actor.y, fn: () => this._renderCharacter(ctx, actor, actor.sprite) });
    }
    if (store.game.companion.joined) {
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

    // 7. Particles (spores, blood bursts, slashes, sparks)
    this.particles.render(ctx);

    // 8. Highlight ring on nearest interactable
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

    // 9. Dynamic Void & Lantern Lighting Vignette (Screen Space)
    this._renderLightingOverlay(ctx, w, h, offsetX, offsetY);

    // 10. Screen Flash (Cutscene impacts / blood crimson flash)
    if (this.flashTimer > 0 && this.flashColor) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.flashTimer / this.flashDuration) * 0.85;
      ctx.fillStyle = this.flashColor;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }

  _renderGround(ctx, room) {
    // Deep pitch-black ground with subtle biome moss paths
    ctx.fillStyle = '#020306';
    ctx.fillRect(0, 0, room.width, room.height);

    // Soft glowing ground paths
    for (const path of room.paths || []) {
      ctx.save();
      ctx.fillStyle = path.color || 'rgba(18, 26, 36, 0.72)';
      ctx.strokeStyle = path.edgeColor || 'rgba(44, 244, 255, 0.1)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(path.x, path.y, path.w, path.h, path.r || 26);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Subtle stone flagstones or ruin circles
    for (const ring of room.ruinCircles || []) {
      ctx.save();
      ctx.strokeStyle = ring.color || 'rgba(158, 91, 255, 0.35)';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = ring.color || '#9e5bff';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.ellipse(ring.x, ring.y, ring.rx, ring.ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(ring.x, ring.y, ring.rx * 0.68, ring.ry * 0.68, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  _renderNeonRiver(ctx, rv) {
    ctx.save();
    const grad = ctx.createLinearGradient(rv.x, rv.y, rv.x + rv.w, rv.y + rv.h);
    grad.addColorStop(0, '#04263b');
    grad.addColorStop(0.5, '#095a73');
    grad.addColorStop(1, '#04263b');
    ctx.fillStyle = grad;
    ctx.shadowColor = '#2cf4ff';
    ctx.shadowBlur = 24;
    ctx.fillRect(rv.x, rv.y, rv.w, rv.h);
    ctx.shadowBlur = 0;

    // Animated glowing ripples
    ctx.strokeStyle = 'rgba(44, 244, 255, 0.55)';
    ctx.lineWidth = 2;
    const count = Math.floor(rv.h / 28);
    for (let i = 0; i < count; i++) {
      const ry = rv.y + ((i * 28 + this.time * 28) % rv.h);
      const rx = rv.x + 12 + Math.sin(this.time * 2 + i) * 8;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rv.x + rv.w * 0.5, ry - 5, rv.x + rv.w - 14, ry);
      ctx.stroke();
    }

    // Wooden bridge planks if bridgeY defined
    if (rv.bridge) {
      const b = rv.bridge;
      ctx.fillStyle = '#141118';
      ctx.strokeStyle = '#ffcf56';
      ctx.lineWidth = 2;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      for (let px = b.x + 14; px < b.x + b.w; px += 16) {
        ctx.beginPath();
        ctx.moveTo(px, b.y);
        ctx.lineTo(px, b.y + b.h);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  _renderBloodTrail(ctx, b) {
    ctx.save();
    ctx.fillStyle = b.bright ? '#e61938' : '#9c0920';
    ctx.shadowColor = 'rgba(255, 30, 60, 0.45)';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.ellipse(b.x, b.y, b.rx || 16, b.ry || 8, b.rot || 0, 0, Math.PI * 2);
    ctx.fill();
    // Satellite droplets
    if (b.drops) {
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
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(portal.w, portal.h) * 0.72);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = pulse * 0.55;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(portal.w, portal.h) * 0.72, 0, Math.PI * 2);
    ctx.fill();

    if (portal.label) {
      ctx.globalAlpha = 0.75;
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillStyle = col;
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
    ctx.shadowBlur = 10;
    [-7, 7].forEach((ox) => {
      ctx.beginPath();
      ctx.ellipse(eye.x + ox, eye.y, 4.5, 2.8 * open, 0, 0, Math.PI * 2);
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
    const s = tr.scale || 1;
    ctx.save();
    ctx.translate(tr.x, tr.y);
    ctx.scale(s, s);

    // Gnarled obsidian roots & trunk
    ctx.fillStyle = '#09090f';
    ctx.strokeStyle = tr.rimColor || 'rgba(44, 244, 255, 0.28)';
    ctx.lineWidth = 1.6;

    // Ground shadow
    ctx.beginPath();
    ctx.ellipse(0, 6, 36, 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fill();

    // Trunk
    ctx.fillStyle = '#0b0b12';
    ctx.beginPath();
    ctx.moveTo(-26, 6);
    ctx.quadraticCurveTo(-14, -22, -16, -68);
    ctx.lineTo(16, -68);
    ctx.quadraticCurveTo(14, -22, 26, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Twisted dark canopy branches
    ctx.beginPath();
    ctx.arc(0, -82, 42, 0, Math.PI * 2);
    ctx.arc(-28, -68, 26, 0, Math.PI * 2);
    ctx.arc(28, -68, 26, 0, Math.PI * 2);
    ctx.fillStyle = '#07080d';
    ctx.fill();
    ctx.stroke();

    // Glowing rune spiral on bark
    if (tr.rune) {
      ctx.strokeStyle = tr.runeColor || '#ffcf56';
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 10;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -34, 6, 0, Math.PI * 1.6);
      ctx.stroke();
    }
    ctx.restore();
  }

  _renderMushroomCluster(ctx, m) {
    const col = m.color || '#2cf4ff';
    const glow = 0.72 + 0.28 * Math.sin(this.time * 2.5 + m.x * 0.05);
    ctx.save();
    ctx.translate(m.x, m.y);

    // Ambient pool of neon light on pitch-black floor
    const rad = ctx.createRadialGradient(0, -6, 2, 0, -6, 48 * (m.scale || 1));
    rad.addColorStop(0, col);
    rad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.24 * glow;
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.arc(0, -6, 48 * (m.scale || 1), 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    const specs = [
      { ox: 0, oy: 0, r: 12, h: 18 },
      { ox: -12, oy: 4, r: 8, h: 12 },
      { ox: 11, oy: 5, r: 7, h: 10 },
    ];
    for (const sp of specs) {
      const s = m.scale || 1;
      // Stem
      ctx.fillStyle = '#1b1829';
      ctx.fillRect((sp.ox - 2.5) * s, (sp.oy - sp.h) * s, 5 * s, sp.h * s);
      // Glowing cap
      ctx.fillStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.ellipse(sp.ox * s, (sp.oy - sp.h) * s, sp.r * s, sp.r * 0.6 * s, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }

  _renderSaveLantern(ctx, sl) {
    const flicker = 0.85 + 0.15 * Math.sin(this.time * 6.5);
    ctx.save();
    ctx.translate(sl.x, sl.y);

    // Warm golden aura
    const g = ctx.createRadialGradient(0, -24, 4, 0, -24, 88 * flicker);
    g.addColorStop(0, 'rgba(255, 214, 102, 0.52)');
    g.addColorStop(0.5, 'rgba(44, 244, 255, 0.14)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -24, 88 * flicker, 0, Math.PI * 2);
    ctx.fill();

    // Iron shepherd post
    ctx.strokeStyle = '#2b2d3b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(0, -44);
    ctx.quadraticCurveTo(0, -54, 12, -52);
    ctx.stroke();

    // Hanging glowing lantern
    const sway = Math.sin(this.time * 2.1) * 2.5;
    ctx.translate(12 + sway, -36);
    ctx.fillStyle = '#fff1a8';
    ctx.shadowColor = '#ffcf56';
    ctx.shadowBlur = 18;
    ctx.fillRect(-6, -8, 12, 16);
    ctx.strokeStyle = '#1b1d28';
    ctx.lineWidth = 2;
    ctx.strokeRect(-6, -8, 12, 16);
    ctx.restore();
  }

  _renderProp(ctx, prop) {
    ctx.save();
    ctx.translate(prop.x, prop.y);
    if (prop.kind === 'shattered_lantern') {
      ctx.fillStyle = '#2b2c38';
      ctx.fillRect(-10, -4, 20, 10);
      ctx.fillStyle = 'rgba(255, 207, 86, 0.65)';
      ctx.shadowColor = '#ffcf56';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(2, 0, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop.kind === 'camp_pack') {
      // Torn hiker's backpack stained crimson
      ctx.fillStyle = '#222b38';
      ctx.strokeStyle = '#5a6b82';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-16, -12, 32, 22, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e61938';
      ctx.beginPath();
      ctx.ellipse(5, -2, 8, 5, 0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop.kind === 'dead_fire') {
      ctx.fillStyle = '#1c181d';
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff3a24';
      ctx.shadowColor = '#ff3a24';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(-4, -2, 3, 0, Math.PI * 2);
      ctx.arc(6, 1, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop.kind === 'archway') {
      // Grand gnarled archway mirroring the Woodlands logo!
      ctx.strokeStyle = '#181424';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(0, -18, 92, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = '#9e5bff';
      ctx.shadowColor = '#9e5bff';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -18, 84, Math.PI, 0);
      ctx.stroke();
    } else if (prop.kind === 'monolith') {
      ctx.fillStyle = '#101018';
      ctx.strokeStyle = '#e61938';
      ctx.shadowColor = '#e61938';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-16, 6);
      ctx.lineTo(-10, -52);
      ctx.lineTo(10, -58);
      ctx.lineTo(16, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (prop.kind === 'journal') {
      ctx.fillStyle = '#e8dcc8';
      ctx.fillRect(-10, -7, 20, 14);
      ctx.fillStyle = '#e61938';
      ctx.fillRect(-3, -4, 9, 6);
    }
    ctx.restore();
  }

  _renderCharacter(ctx, ent, sprite) {
    ctx.save();
    ctx.translate(ent.x, ent.y);
    const bob = Math.sin(this.time * 5 + ent.x * 0.04) * 1.6;

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.beginPath();
    ctx.ellipse(0, 10, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (sprite === 'rowan') {
      // Protagonist Rowan: dark traveler cloak, bright cyan scarf, crisp outline
      ctx.translate(0, bob * 0.5);
      ctx.fillStyle = '#151b2b';
      ctx.strokeStyle = 'rgba(44, 244, 255, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-11, -18, 22, 26, 6);
      ctx.fill();
      ctx.stroke();

      // Cyan scarf
      ctx.fillStyle = '#2cf4ff';
      ctx.shadowColor = '#2cf4ff';
      ctx.shadowBlur = 8;
      ctx.fillRect(-10, -16, 20, 5);
      ctx.shadowBlur = 0;

      // Head
      ctx.fillStyle = '#e2e8f5';
      ctx.beginPath();
      ctx.arc(0, -25, 10, 0, Math.PI * 2);
      ctx.fill();

      // Hair
      ctx.fillStyle = '#0c0f18';
      ctx.beginPath();
      ctx.arc(0, -28, 10.5, Math.PI, 0);
      ctx.fill();

      // Eyes (shift by facing)
      if (ent.facing !== 'up') {
        const ox = ent.facing === 'left' ? -3 : ent.facing === 'right' ? 3 : 0;
        ctx.fillStyle = '#070910';
        ctx.fillRect(-4 + ox, -26, 3, 3);
        ctx.fillRect(2 + ox, -26, 3, 3);
      }
    } else if (sprite === 'marlowe') {
      // Companion Marlowe: violet-black coat, crooked hat, glowing gold eyes & swinging brass lantern
      ctx.translate(0, bob * 0.6);
      ctx.fillStyle = '#1b1429';
      ctx.strokeStyle = 'rgba(255, 207, 86, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-12, 8);
      ctx.lineTo(-8, -18);
      ctx.lineTo(8, -18);
      ctx.lineTo(12, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Shadow head + glowing gold eyes
      ctx.fillStyle = '#09080f';
      ctx.beginPath();
      ctx.arc(0, -24, 9.5, 0, Math.PI * 2);
      ctx.fill();
      if (ent.facing !== 'up') {
        ctx.fillStyle = '#ffcf56';
        ctx.shadowColor = '#ffcf56';
        ctx.shadowBlur = 8;
        ctx.fillRect(-4.5, -25, 3, 2.5);
        ctx.fillRect(1.5, -25, 3, 2.5);
        ctx.shadowBlur = 0;
      }

      // Crooked hat
      ctx.fillStyle = '#141024';
      ctx.strokeStyle = '#ffcf56';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, -31, 16, 4.5, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-8, -31);
      ctx.lineTo(2, -45);
      ctx.lineTo(9, -31);
      ctx.closePath();
      ctx.fill();

      // Held glowing lantern on right side
      const lx = ent.facing === 'left' ? -15 : 15;
      ctx.fillStyle = '#ffe588';
      ctx.shadowColor = '#ffcf56';
      ctx.shadowBlur = 16;
      ctx.fillRect(lx - 3, -14, 6, 9);
      ctx.shadowBlur = 0;
    } else if (sprite === 'vex') {
      // Spore-Mouth Vex
      ctx.translate(0, bob);
      ctx.fillStyle = '#241736';
      ctx.fillRect(-8, -16, 16, 24);
      ctx.fillStyle = '#e01b9c';
      ctx.shadowColor = '#ff2ebd';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.ellipse(0, -22, 20, 12, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#2cf4ff';
      ctx.beginPath();
      ctx.arc(-8, -26, 2.5, 0, Math.PI * 2);
      ctx.arc(6, -28, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (sprite === 'gideon') {
      ctx.fillStyle = '#1f2d38';
      ctx.fillRect(-10, -16, 20, 24);
      ctx.fillStyle = '#cfd7e3';
      ctx.beginPath();
      ctx.arc(0, -24, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e61938';
      ctx.fillRect(2, -29, 5, 4);
      ctx.strokeStyle = '#2cf4ff';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-7, -26, 6, 4);
      ctx.strokeRect(1, -26, 6, 4);
    } else if (sprite === 'listener') {
      // Floating cluster of eerie eyes in the dark
      ctx.translate(0, Math.sin(this.time * 2) * 4);
      [[-9, -22, '#2cf4ff'], [9, -22, '#2cf4ff'], [0, -32, '#ffcf56']].forEach(([x, y, c]) => {
        ctx.fillStyle = c;
        ctx.shadowColor = c;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.ellipse(x, y, 5, 3, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (sprite === 'snare_maw') {
      // Predatory luminescent root-hound lurking in the grass
      ctx.translate(0, Math.sin(this.time * 6) * 2);
      ctx.fillStyle = '#120814';
      ctx.strokeStyle = '#ff2442';
      ctx.shadowColor = '#ff2442';
      ctx.shadowBlur = 12;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -14, 20, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff2442';
      ctx.fillRect(-8, -19, 5, 4);
      ctx.fillRect(4, -19, 5, 4);
    } else if (sprite === 'warden') {
      // Towering Hollow Warden Boss in the Shrine
      ctx.translate(0, Math.sin(this.time * 2.2) * 3);
      ctx.fillStyle = '#0d0a14';
      ctx.strokeStyle = '#9e5bff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-24, 12);
      ctx.lineTo(-16, -42);
      ctx.lineTo(16, -42);
      ctx.lineTo(24, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Antlers
      ctx.strokeStyle = '#2c2238';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-10, -56);
      ctx.lineTo(-28, -82);
      ctx.moveTo(10, -56);
      ctx.lineTo(28, -82);
      ctx.stroke();

      // Hollow skull mask
      ctx.fillStyle = '#1a1624';
      ctx.strokeStyle = '#ff2442';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -52, 16, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Burning eyes
      ctx.fillStyle = '#ffcf56';
      ctx.shadowColor = '#ffcf56';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(-6, -54, 4, 0, Math.PI * 2);
      ctx.arc(6, -54, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  _renderLightingOverlay(ctx, w, h, offsetX, offsetY) {
    const px = store.game.player.x + offsetX;
    const py = store.game.player.y + offsetY - 12;

    // Lantern glow radius expands once Marlowe joins with the brass lantern!
    const lightR = store.game.companion.joined ? Math.min(w, h) * 0.58 : Math.min(w, h) * 0.42;

    ctx.save();
    const darkness = ctx.createRadialGradient(px, py, lightR * 0.22, px, py, lightR * 1.35);
    darkness.addColorStop(0, 'rgba(0, 0, 0, 0)');
    darkness.addColorStop(0.55, `rgba(${Math.round(this.biomeTint.r)}, ${Math.round(this.biomeTint.g)}, ${Math.round(this.biomeTint.b)}, 0.16)`);
    darkness.addColorStop(1, 'rgba(0, 0, 0, 0.84)');
    ctx.fillStyle = darkness;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}
