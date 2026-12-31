// ============================================================================
// WOODLANDS — Turn-Based + Real-Time Bullet-Hell Encounter Engine
// Pure pitch-black void stage, visceral crimson blood splatters, FIGHT/ACT/ITEM/MERCY,
// and iPad-optimized dodging (virtual stick OR direct finger-drag!).
// ============================================================================

import { audio } from './audio.js';
import { input } from './input.js';
import { store } from './state.js';
import { ParticleSystem } from './particles.js';
import { ITEMS } from '../content/chapter1/items.js';

export class BattleEngine {
  constructor(enemiesRegistry) {
    this.enemies = enemiesRegistry;
    this.particles = new ParticleSystem();

    this.active = false;
    this.enemy = null;
    this.enemyHp = 0;
    this.enemyMaxHp = 0;
    this.mercy = 0; // 0..100 (100 = sparable!)
    this.turn = 0;
    this.phase = 'menu'; // 'menu' | 'submenu' | 'fight_bar' | 'player_result' | 'enemy_dodge' | 'ending'
    this.activeSubmenu = null; // 'act' | 'item' | 'mercy'
    this.selectedCmd = 0;
    this.resolveBattle = null;

    // Visual juice
    this.time = 0;
    this.enemyShake = 0;
    this.enemyFlash = 0;
    this.screenShake = 0;
    this.enemySpeech = null;
    this.enemySpeechTimer = 0;
    this.damagePopup = null;

    // FIGHT precision timing bar
    this.fightCursor = 0; // 0..1
    this.fightDir = 1;
    this.fightLocked = false;

    // Real-time Bullet-Hell Dodging Box
    this.arena = { x: 0, y: 0, w: 260, h: 210 };
    this.soul = { x: 0, y: 0, r: 9, invuln: 0 };
    this.bullets = [];
    this.dodgeTimer = 0;
    this.dodgeDuration = 6.0;
    this.patternSpawnTimer = 0;
    this.currentPattern = null;

    // Direct touch drag inside/around dodging box for buttery iPad control
    this.dragPointerId = null;
    this.dragLast = null;

    // DOM references
    this.uiEl = document.getElementById('battle-ui');
    this.enemyNameEl = document.getElementById('battle-enemy-name');
    this.enemyHpFill = document.getElementById('battle-enemy-hp-fill');
    this.enemyMercyFill = document.getElementById('battle-enemy-mercy-fill');
    this.playerLvEl = document.getElementById('b-player-lv');
    this.playerHpFill = document.getElementById('b-player-hp-fill');
    this.playerHpNums = document.getElementById('b-player-hp-nums');
    this.companionStatusEl = document.getElementById('b-companion-status');
    this.narratorTextEl = document.getElementById('battle-narrator-text');
    this.submenuEl = document.getElementById('battle-submenu');
    this.actionBtns = Array.from(document.querySelectorAll('.battle-btn'));
    this.canvasEl = document.getElementById('game-canvas');

    this._bindEvents();
  }

  _bindEvents() {
    this.actionBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        if (!this.active || (this.phase !== 'menu' && this.phase !== 'submenu')) return;
        this.selectedCmd = idx;
        this._syncCmdSelection();
        this._executeCmd(btn.dataset.cmd);
      });
    });

    // Tapping anywhere on canvas during FIGHT timing bar strikes immediately!
    // And dragging anywhere on canvas during enemy_dodge directly guides the crimson soul!
    this.canvasEl.addEventListener('pointerdown', (e) => {
      if (!this.active) return;
      if (this.phase === 'fight_bar' && !this.fightLocked) {
        e.preventDefault();
        this._lockFightStrike();
        return;
      }
      if (this.phase === 'enemy_dodge') {
        e.preventDefault();
        this.dragPointerId = e.pointerId;
        this.dragLast = { x: e.clientX, y: e.clientY };
      }
    });

    this.canvasEl.addEventListener('pointermove', (e) => {
      if (!this.active || this.phase !== 'enemy_dodge') return;
      if (e.pointerId !== this.dragPointerId || !this.dragLast) return;
      e.preventDefault();
      const dx = e.clientX - this.dragLast.x;
      const dy = e.clientY - this.dragLast.y;
      this.dragLast = { x: e.clientX, y: e.clientY };
      this.soul.x = Math.max(
        this.arena.x + this.soul.r + 4,
        Math.min(this.arena.x + this.arena.w - this.soul.r - 4, this.soul.x + dx * 1.12)
      );
      this.soul.y = Math.max(
        this.arena.y + this.soul.r + 4,
        Math.min(this.arena.y + this.arena.h - this.soul.r - 4, this.soul.y + dy * 1.12)
      );
    });

    const endDrag = (e) => {
      if (e.pointerId === this.dragPointerId) {
        this.dragPointerId = null;
        this.dragLast = null;
      }
    };
    this.canvasEl.addEventListener('pointerup', endDrag);
    this.canvasEl.addEventListener('pointercancel', endDrag);
  }

  start(enemyId) {
    const def = this.enemies[enemyId];
    if (!def) return Promise.resolve({ outcome: 'spared' });

    return new Promise((resolve) => {
      this.resolveBattle = resolve;
      this.enemy = def;
      this.enemyMaxHp = def.maxHp;
      this.enemyHp = def.maxHp;
      this.mercy = 0;
      this.turn = 0;
      this.active = true;
      this.time = 0;
      this.particles.clear();
      this.bullets = [];
      this.enemySpeech = null;
      this.damagePopup = null;
      this.selectedCmd = 0;

      input.setGameplayContext(true);
      this.uiEl.classList.remove('hidden', 'dodging');
      audio.playBattleTheme(Boolean(def.isBoss));

      this._syncBars();
      this._enterMenuPhase(def.introText);
    });
  }

  _syncBars() {
    const p = store.game.player;
    const sparable = this.mercy >= 100;
    this.enemyNameEl.textContent = sparable ? `★ ${this.enemy.name} (SPARABLE)` : this.enemy.name;
    this.enemyNameEl.classList.toggle('sparable', sparable);
    this.enemyHpFill.style.width = `${Math.max(0, (this.enemyHp / this.enemyMaxHp) * 100)}%`;
    this.enemyMercyFill.style.width = `${Math.min(100, this.mercy)}%`;

    this.playerLvEl.textContent = `LV ${p.lv}`;
    const hpPct = Math.max(0, (p.hp / p.maxHp) * 100);
    this.playerHpFill.style.width = `${hpPct}%`;
    this.playerHpFill.classList.toggle('danger', hpPct <= 30);
    this.playerHpNums.textContent = `${p.hp} / ${p.maxHp}`;
    this.companionStatusEl.textContent = store.game.companion.joined ? 'MARLOWE: LANTERN LIT' : '';
  }

  _syncCmdSelection() {
    this.actionBtns.forEach((b, i) => b.classList.toggle('selected', i === this.selectedCmd));
  }

  _enterMenuPhase(narration) {
    this.phase = 'menu';
    this.activeSubmenu = null;
    this.uiEl.classList.remove('dodging');
    this.submenuEl.classList.add('hidden');
    this.submenuEl.innerHTML = '';
    this.narratorTextEl.style.display = 'block';
    this.narratorTextEl.textContent = narration || this.enemy.idleLines[this.turn % this.enemy.idleLines.length];
    this.actionBtns.forEach((b) => (b.disabled = false));
    this._syncCmdSelection();
    this._syncBars();
  }

  _executeCmd(cmd) {
    audio.playUiConfirm();
    if (cmd === 'fight') {
      this._startFightTimingBar();
    } else if (cmd === 'act') {
      this._openSubmenu('act');
    } else if (cmd === 'item') {
      this._openSubmenu('item');
    } else if (cmd === 'mercy') {
      this._openSubmenu('mercy');
    }
  }

  _openSubmenu(kind) {
    this.phase = 'submenu';
    this.activeSubmenu = kind;
    this.narratorTextEl.style.display = 'none';
    this.submenuEl.innerHTML = '';
    this.submenuEl.classList.remove('hidden');

    if (kind === 'act') {
      this.enemy.acts.forEach((act) => {
        const btn = document.createElement('button');
        btn.className = 'battle-sub-btn';
        btn.textContent = `◆ ${act.label}`;
        btn.addEventListener('click', () => this._runAct(act));
        this.submenuEl.appendChild(btn);
      });
    } else if (kind === 'item') {
      const usable = store.game.inventory.filter((s) => ITEMS[s.id]?.heal);
      if (usable.length === 0) {
        const empty = document.createElement('button');
        empty.className = 'battle-sub-btn';
        empty.textContent = 'No healing items left. (Tap to go back)';
        empty.addEventListener('click', () => {
          audio.playUiCancel();
          this._enterMenuPhase('Your pockets are dry. Improvise.');
        });
        this.submenuEl.appendChild(empty);
      } else {
        usable.forEach((slot) => {
          const def = ITEMS[slot.id];
          const btn = document.createElement('button');
          btn.className = 'battle-sub-btn';
          btn.textContent = `◈ ${def.name} x${slot.qty} (+${def.heal} HP)`;
          btn.addEventListener('click', () => this._useBattleItem(slot.id, def));
          this.submenuEl.appendChild(btn);
        });
      }
    } else if (kind === 'mercy') {
      const spareBtn = document.createElement('button');
      const canSpare = this.mercy >= 100;
      spareBtn.className = `battle-sub-btn${canSpare ? ' sparable-btn' : ''}`;
      spareBtn.textContent = canSpare
        ? `★ SPARE ${this.enemy.name}`
        : `SPARE (${Math.min(99, Math.round(this.mercy))}% ready — use ACT)`;
      spareBtn.addEventListener('click', () => {
        if (canSpare) {
          audio.playSaveChime();
          this._finishBattle('spared');
        } else {
          audio.playUiCancel();
          this._showPlayerResult(`${this.enemy.name} isn't backing down yet. Try ACTing to break through.`);
        }
      });
      this.submenuEl.appendChild(spareBtn);

      if (!this.enemy.isBoss) {
        const fleeBtn = document.createElement('button');
        fleeBtn.className = 'battle-sub-btn';
        fleeBtn.textContent = 'FLEE INTO THE DARK';
        fleeBtn.addEventListener('click', () => {
          audio.playUiMove();
          this._finishBattle('fled');
        });
        this.submenuEl.appendChild(fleeBtn);
      }
    }

    const backBtn = document.createElement('button');
    backBtn.className = 'battle-sub-btn';
    backBtn.style.opacity = '0.72';
    backBtn.textContent = '← BACK';
    backBtn.addEventListener('click', () => {
      audio.playUiCancel();
      this._enterMenuPhase();
    });
    this.submenuEl.appendChild(backBtn);
  }

  _startFightTimingBar() {
    this.phase = 'fight_bar';
    this.fightCursor = 0.05;
    this.fightDir = 1;
    this.fightLocked = false;
    this.submenuEl.classList.add('hidden');
    this.narratorTextEl.style.display = 'block';
    this.narratorTextEl.textContent = 'TAP SCREEN or PRESS [A / Z / ENTER] AT THE CENTER TO STRIKE!';
    this.actionBtns.forEach((b) => (b.disabled = true));
  }

  _lockFightStrike() {
    this.fightLocked = true;
    // Distance from center (0.5): closer = devastating crit + massive blood burst
    const accuracy = 1 - Math.abs(this.fightCursor - 0.5) * 2; // 0..1
    const isCrit = accuracy > 0.84;
    const baseAtk = store.game.player.atk + (this.enemy._defBroken ? 6 : 0);
    const dmg = Math.max(4, Math.round(baseAtk * (0.65 + accuracy * 1.35) + (isCrit ? 8 : 0)));

    this.enemyHp = Math.max(0, this.enemyHp - dmg);
    this.enemyShake = isCrit ? 0.55 : 0.35;
    this.enemyFlash = 0.25;
    this.screenShake = isCrit ? 12 : 6;
    audio.playSlashHit(isCrit);

    // Visceral crimson blood splatter & slash arc right across the enemy in the pitch-black void!
    const ex = window.innerWidth * 0.5;
    const ey = window.innerHeight * 0.3;
    this.particles.spawnSlashArc(ex, ey, -0.55 + (Math.random() - 0.5) * 0.4, '#ff2442');
    this.particles.spawnBloodBurst(ex, ey, isCrit ? 48 : 26, isCrit ? 300 : 210, true);
    this.damagePopup = {
      text: isCrit ? `-${dmg} CRITICAL!` : `-${dmg}`,
      x: ex,
      y: ey - 45,
      color: isCrit ? '#ff2442' : '#ffcf56',
      timer: 1.15,
    };

    this._syncBars();

    if (this.enemyHp <= 0) {
      setTimeout(() => this._finishBattle('killed'), 950);
    } else {
      const msg = isCrit
        ? `A brutal strike splits obsidian bark — crimson sap sprays across the void! (${dmg} DMG)`
        : `You slash ${this.enemy.name} for ${dmg} damage! Bright blood splatters the dark.`;
      this._showPlayerResult(msg);
    }
  }

  _runAct(act) {
    audio.playUiConfirm();
    this.submenuEl.classList.add('hidden');
    this.actionBtns.forEach((b) => (b.disabled = true));
    const resultText = act.run({
      battle: this,
      store,
      addMercy: (amt) => {
        this.mercy = Math.min(100, this.mercy + amt);
      },
      breakDef: () => {
        this.enemy._defBroken = true;
      },
    });
    this._syncBars();
    this._showPlayerResult(resultText);
  }

  _useBattleItem(itemId, def) {
    store.consumeItem(itemId);
    store.game.player.hp = Math.min(store.game.player.maxHp, store.game.player.hp + def.heal);
    audio.playHeal();
    this.submenuEl.classList.add('hidden');
    this.actionBtns.forEach((b) => (b.disabled = true));
    this._syncBars();
    this._showPlayerResult(`You used ${def.name}. Recovered ${def.heal} HP. ${def.battleFlavor || ''}`);
  }

  _showPlayerResult(text) {
    this.phase = 'player_result';
    this.narratorTextEl.style.display = 'block';
    this.narratorTextEl.textContent = text;

    // Show enemy taunt bubble briefly before bullet-hell dodging starts
    const quip = this.enemy.taunts[this.turn % this.enemy.taunts.length];
    this.enemySpeech = quip;
    this.enemySpeechTimer = 2.0;

    setTimeout(() => {
      if (!this.active) return;
      this._startDodgePhase();
    }, 1500);
  }

  _startDodgePhase() {
    this.phase = 'enemy_dodge';
    this.uiEl.classList.add('dodging');
    this.bullets = [];
    this.dodgeTimer = 0;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const boxW = Math.min(340, w * 0.78);
    const boxH = Math.min(230, h * 0.34);
    this.arena = {
      x: (w - boxW) * 0.5,
      y: Math.min(h - boxH - 115, h * 0.5),
      w: boxW,
      h: boxH,
    };

    this.soul.x = this.arena.x + this.arena.w * 0.5;
    this.soul.y = this.arena.y + this.arena.h * 0.5;
    this.soul.invuln = 0.35;

    const patterns = this.enemy.patterns;
    const phase2 = this.enemyHp < this.enemyMaxHp * 0.55;
    this.currentPattern = patterns[this.turn % patterns.length];
    this.dodgeDuration = phase2 ? 6.4 : 5.5;
    this.patternSpawnTimer = 0.25;
  }

  _finishBattle(outcome) {
    if (this.phase === 'ending') return;
    this.phase = 'ending';
    this.uiEl.classList.remove('dodging');
    this.submenuEl.classList.add('hidden');
    this.actionBtns.forEach((b) => (b.disabled = true));
    this.narratorTextEl.style.display = 'block';

    if (outcome === 'killed') {
      store.game.player.xp += this.enemy.xpReward || 25;
      if (store.game.player.xp >= 30 && store.game.player.lv < 2) {
        store.game.player.lv = 2;
        store.game.player.maxHp += 6;
        store.game.player.hp = Math.min(store.game.player.maxHp, store.game.player.hp + 6);
        store.game.player.atk += 3;
      }
      this.narratorTextEl.textContent = this.enemy.killLine || `${this.enemy.name} collapses in a pool of glowing crimson sap.`;
    } else if (outcome === 'spared') {
      this.narratorTextEl.textContent = this.enemy.spareLine || `${this.enemy.name} lowers its weapons and melts into the neon mist.`;
    } else if (outcome === 'defeated') {
      this.narratorTextEl.textContent = 'Your vision fractures into pitch black...';
    } else {
      this.narratorTextEl.textContent = 'You slip back into the shadows of the thicket.';
    }

    setTimeout(() => {
      this.active = false;
      this.uiEl.classList.add('hidden');
      const res = this.resolveBattle;
      this.resolveBattle = null;
      if (res) res({ outcome, enemyId: this.enemy.id });
    }, 1550);
  }

  // ==========================================================================
  // UPDATE LOOP
  // ==========================================================================
  update(dt) {
    if (!this.active) return;
    this.time += dt;
    this.particles.update(dt);

    if (this.enemyShake > 0) this.enemyShake = Math.max(0, this.enemyShake - dt);
    if (this.enemyFlash > 0) this.enemyFlash = Math.max(0, this.enemyFlash - dt);
    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt * 28);
    if (this.enemySpeechTimer > 0) {
      this.enemySpeechTimer -= dt;
      if (this.enemySpeechTimer <= 0) this.enemySpeech = null;
    }
    if (this.damagePopup) {
      this.damagePopup.y -= dt * 32;
      this.damagePopup.timer -= dt;
      if (this.damagePopup.timer <= 0) this.damagePopup = null;
    }

    // Menu keyboard navigation
    if (this.phase === 'menu') {
      if (input.consumeLeft()) {
        this.selectedCmd = (this.selectedCmd + 3) % 4;
        this._syncCmdSelection();
        audio.playUiMove();
      } else if (input.consumeRight()) {
        this.selectedCmd = (this.selectedCmd + 1) % 4;
        this._syncCmdSelection();
        audio.playUiMove();
      } else if (input.consumeConfirm()) {
        const cmd = this.actionBtns[this.selectedCmd]?.dataset.cmd;
        if (cmd) this._executeCmd(cmd);
      }
    } else if (this.phase === 'submenu') {
      if (input.consumeCancel()) {
        audio.playUiCancel();
        this._enterMenuPhase();
      }
    } else if (this.phase === 'fight_bar') {
      if (!this.fightLocked) {
        this.fightCursor += this.fightDir * dt * 1.45;
        if (this.fightCursor >= 0.98) {
          this.fightCursor = 0.98;
          this.fightDir = -1;
        } else if (this.fightCursor <= 0.02) {
          this.fightCursor = 0.02;
          this.fightDir = 1;
        }
        if (input.consumeConfirm()) {
          this._lockFightStrike();
        }
      }
    } else if (this.phase === 'enemy_dodge') {
      this._updateDodge(dt);
    }
  }

  _updateDodge(dt) {
    this.dodgeTimer += dt;
    if (this.soul.invuln > 0) this.soul.invuln = Math.max(0, this.soul.invuln - dt);

    // Move soul via virtual joystick OR keyboard (and direct touch drag already updates soul smoothly)
    const vec = input.getMoveVector();
    const soulSpeed = 235;
    if (Math.hypot(vec.x, vec.y) > 0.06) {
      this.soul.x += vec.x * soulSpeed * dt;
      this.soul.y += vec.y * soulSpeed * dt;
    }
    this.soul.x = Math.max(
      this.arena.x + this.soul.r + 4,
      Math.min(this.arena.x + this.arena.w - this.soul.r - 4, this.soul.x)
    );
    this.soul.y = Math.max(
      this.arena.y + this.soul.r + 4,
      Math.min(this.arena.y + this.arena.h - this.soul.r - 4, this.soul.y)
    );

    // Spawn bullets based on pattern
    this.patternSpawnTimer -= dt;
    if (this.patternSpawnTimer <= 0 && this.dodgeTimer < this.dodgeDuration - 0.85) {
      this._spawnPatternWave(this.currentPattern);
    }

    // Update bullets & check collisions
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.life += dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.waveAmp) {
        b.x += Math.cos(b.life * b.waveFreq) * b.waveAmp * dt;
      }

      // Cull far outside arena
      if (
        b.x < this.arena.x - 90 ||
        b.x > this.arena.x + this.arena.w + 90 ||
        b.y < this.arena.y - 90 ||
        b.y > this.arena.y + this.arena.h + 90
      ) {
        this.bullets.splice(i, 1);
        continue;
      }

      // Hit test against crimson soul
      const dist = Math.hypot(b.x - this.soul.x, b.y - this.soul.y);
      if (dist < b.r + this.soul.r - 2) {
        if (this.soul.invuln <= 0) {
          this._hitPlayer(b.dmg || this.enemy.atk || 5);
          this.bullets.splice(i, 1);
        }
      }
    }

    if (this.dodgeTimer >= this.dodgeDuration) {
      this.turn++;
      this.bullets = [];
      this._enterMenuPhase();
    }
  }

  _spawnPatternWave(pattern) {
    const a = this.arena;
    const hard = this.enemyHp < this.enemyMaxHp * 0.55;

    if (pattern === 'root_spears') {
      this.patternSpawnTimer = hard ? 0.42 : 0.54;
      const fromLeft = Math.random() > 0.5;
      const y = a.y + 18 + Math.random() * (a.h - 36);
      this.bullets.push({
        kind: 'spear',
        x: fromLeft ? a.x - 14 : a.x + a.w + 14,
        y,
        vx: (fromLeft ? 1 : -1) * (hard ? 225 : 180),
        vy: 0,
        r: 9,
        color: '#ff2442',
        life: 0,
      });
    } else if (pattern === 'spore_rain') {
      this.patternSpawnTimer = hard ? 0.24 : 0.32;
      this.bullets.push({
        kind: 'orb',
        x: a.x + 16 + Math.random() * (a.w - 32),
        y: a.y - 12,
        vx: (Math.random() - 0.5) * 45,
        vy: hard ? 155 : 122,
        waveAmp: 46,
        waveFreq: 4.5,
        r: 8,
        color: Math.random() > 0.5 ? '#2cf4ff' : '#ff2ebd',
        life: 0,
      });
    } else if (pattern === 'crimson_ring') {
      this.patternSpawnTimer = hard ? 0.92 : 1.15;
      const cx = a.x + a.w * 0.5;
      const cy = a.y + 10;
      const count = hard ? 9 : 7;
      for (let i = 0; i < count; i++) {
        const ang = (i / (count - 1)) * Math.PI * 0.85 + Math.PI * 0.075;
        const spd = hard ? 165 : 132;
        this.bullets.push({
          kind: 'shard',
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 7.5,
          color: i % 2 === 0 ? '#ff2442' : '#ffcf56',
          life: 0,
        });
      }
    } else {
      // aimed_lanterns (targeted crimson/gold bolts)
      this.patternSpawnTimer = hard ? 0.48 : 0.62;
      const side = Math.floor(Math.random() * 4);
      const sx = side === 0 ? a.x - 10 : side === 1 ? a.x + a.w + 10 : a.x + Math.random() * a.w;
      const sy = side === 2 ? a.y - 10 : side === 3 ? a.y + a.h + 10 : a.y + Math.random() * a.h;
      const ang = Math.atan2(this.soul.y - sy, this.soul.x - sx);
      const spd = hard ? 195 : 155;
      this.bullets.push({
        kind: 'shard',
        x: sx,
        y: sy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 7.5,
        color: '#ffcf56',
        life: 0,
      });
    }
  }

  _hitPlayer(dmg) {
    const actual = Math.max(2, dmg - Math.floor(store.game.player.def * 0.5));
    store.game.player.hp = Math.max(0, store.game.player.hp - actual);
    this.soul.invuln = 0.85;
    this.screenShake = 9;
    audio.playPlayerHurt();
    this.particles.spawnBloodBurst(this.soul.x, this.soul.y, 18, 170, false);
    this._syncBars();

    if (store.game.player.hp <= 0) {
      this._finishBattle('defeated');
    }
  }

  // ==========================================================================
  // RENDERING (PURE PITCH-BLACK VOID + EXPRESSIVE ENEMY + DODGING ARENA)
  // ==========================================================================
  render(ctx, w, h) {
    if (!this.active) return;

    // Pure pitch-black void backdrop
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    if (this.screenShake > 0.2) {
      ctx.translate(
        (Math.random() - 0.5) * this.screenShake * 2,
        (Math.random() - 0.5) * this.screenShake * 2
      );
    }

    // Persistent crimson blood decals splattered across the black void floor
    this.particles.renderDecals(ctx);

    // Subtle colored aura behind enemy
    const ex = w * 0.5;
    const ey = Math.max(150, h * 0.29);
    const aura = ctx.createRadialGradient(ex, ey, 10, ex, ey, Math.min(w, h) * 0.34);
    aura.addColorStop(0, this.enemy.isBoss ? 'rgba(158, 91, 255, 0.24)' : 'rgba(230, 25, 56, 0.22)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);

    // Draw animated enemy sprite
    this._renderEnemy(ctx, ex, ey);

    // Enemy speech bubble
    if (this.enemySpeech) {
      this._renderSpeechBubble(ctx, ex + 82, ey - 55, this.enemySpeech, w);
    }

    // FIGHT precision timing bar overlay
    if (this.phase === 'fight_bar') {
      this._renderFightBar(ctx, w, h);
    }

    // Real-time Bullet-Hell Dodging Box
    if (this.phase === 'enemy_dodge') {
      this._renderDodgeArena(ctx);
    }

    // Particles (slashes, blood bursts, sparks)
    this.particles.render(ctx);

    // Floating damage number
    if (this.damagePopup) {
      ctx.save();
      ctx.font = '800 26px "Cinzel", serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = this.damagePopup.color;
      ctx.shadowColor = this.damagePopup.color;
      ctx.shadowBlur = 16;
      ctx.fillText(this.damagePopup.text, this.damagePopup.x, this.damagePopup.y);
      ctx.restore();
    }

    ctx.restore();
  }

  _renderEnemy(ctx, ex, ey) {
    const shakeX = this.enemyShake > 0 ? Math.sin(this.time * 95) * 14 * this.enemyShake : 0;
    const breath = Math.sin(this.time * 2.8) * 5;
    const injured = this.enemyHp < this.enemyMaxHp * 0.6;

    ctx.save();
    ctx.translate(ex + shakeX, ey + breath);

    if (this.enemy.sprite === 'warden') {
      // THE HOLLOW WARDEN — Dramatic multi-part boss against pure black!
      // Sweeping obsidian root-wings
      ctx.strokeStyle = injured ? '#ff2442' : '#9e5bff';
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 16;
      ctx.lineWidth = 4;
      for (let side of [-1, 1]) {
        const flap = Math.sin(this.time * 2.4 + side) * 10;
        ctx.beginPath();
        ctx.moveTo(side * 24, -10);
        ctx.quadraticCurveTo(side * 86, -42 + flap, side * 116, 12 + flap);
        ctx.moveTo(side * 28, 10);
        ctx.quadraticCurveTo(side * 76, 4 + flap, side * 98, 48 + flap);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;

      // Towering cloak body
      ctx.fillStyle = this.enemyFlash > 0 ? '#ffffff' : '#0f0c18';
      ctx.strokeStyle = injured ? '#ff2442' : '#9e5bff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-44, 78);
      ctx.lineTo(-26, -24);
      ctx.lineTo(26, -24);
      ctx.lineTo(44, 78);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing bioluminescent ribs / lantern core in chest
      const coreCol = this.mercy >= 100 ? '#ffcf56' : injured ? '#ff2442' : '#2cf4ff';
      ctx.fillStyle = coreCol;
      ctx.shadowColor = coreCol;
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.ellipse(0, 18, 12, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Towering stag-branch antlers
      ctx.strokeStyle = '#241c30';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-18, -56);
      ctx.lineTo(-56, -106);
      ctx.moveTo(-36, -80);
      ctx.lineTo(-22, -108);
      ctx.moveTo(18, -56);
      ctx.lineTo(56, -106);
      ctx.moveTo(36, -80);
      ctx.lineTo(22, -108);
      ctx.stroke();

      // Stag-skull mask
      ctx.fillStyle = this.enemyFlash > 0 ? '#ffffff' : '#1b1726';
      ctx.strokeStyle = injured ? '#ff2442' : '#f2ede0';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -76);
      ctx.lineTo(30, -48);
      ctx.lineTo(22, -8);
      ctx.lineTo(0, 6);
      ctx.lineTo(-22, -8);
      ctx.lineTo(-30, -48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Burning eyes
      const eyeCol = injured ? '#ff2442' : '#ffcf56';
      ctx.fillStyle = eyeCol;
      ctx.shadowColor = eyeCol;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.ellipse(-11, -42, 6, 9, -0.2, 0, Math.PI * 2);
      ctx.ellipse(11, -42, 6, 9, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Crimson blood crack dripping down skull when injured
      if (injured) {
        ctx.strokeStyle = '#ff1e3c';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(12, -32);
        ctx.lineTo(9, -8);
        ctx.lineTo(14, 14);
        ctx.stroke();
      }
    } else {
      // SNARE-MAW — Predatory bioluminescent thorn-beast
      ctx.fillStyle = this.enemyFlash > 0 ? '#ffffff' : '#120916';
      ctx.strokeStyle = this.mercy >= 100 ? '#ffcf56' : '#ff2442';
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 16;
      ctx.lineWidth = 3;

      // Spiky thorny silhouette
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const r = i % 2 === 0 ? 64 : 42;
        const px = Math.cos(ang) * r;
        const py = Math.sin(ang) * r * 0.78;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Neon eyes + snapping jaws
      ctx.fillStyle = '#2cf4ff';
      ctx.shadowColor = '#2cf4ff';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(-18, -14, 7, 0, Math.PI * 2);
      ctx.arc(18, -14, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Crimson grin
      ctx.strokeStyle = '#ff2442';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-24, 12);
      ctx.lineTo(-12, 22);
      ctx.lineTo(0, 12);
      ctx.lineTo(12, 22);
      ctx.lineTo(24, 12);
      ctx.stroke();
    }

    ctx.restore();
  }

  _renderSpeechBubble(ctx, bx, by, text, canvasW) {
    ctx.save();
    ctx.font = '600 13px "JetBrains Mono", monospace';
    const maxW = Math.min(220, canvasW * 0.42);
    const words = text.split(' ');
    const lines = [];
    let cur = '';
    for (const wd of words) {
      if (ctx.measureText(cur + ' ' + wd).width > maxW - 22) {
        lines.push(cur.trim());
        cur = wd;
      } else {
        cur += ' ' + wd;
      }
    }
    if (cur.trim()) lines.push(cur.trim());

    const bw = maxW;
    const bh = lines.length * 18 + 20;
    const clampedX = Math.min(canvasW - bw - 14, Math.max(14, bx));
    const clampedY = Math.max(76, by);

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(clampedX, clampedY, bw, bh, 8);
    ctx.fill();

    ctx.fillStyle = '#090b10';
    lines.forEach((ln, i) => {
      ctx.fillText(ln, clampedX + 12, clampedY + 22 + i * 18);
    });
    ctx.restore();
  }

  _renderFightBar(ctx, w, h) {
    const bw = Math.min(460, w * 0.84);
    const bh = 46;
    const bx = (w - bw) * 0.5;
    const by = h * 0.56;

    ctx.save();
    ctx.fillStyle = '#04050a';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeRect(bx, by, bw, bh);

    // Sweet-spot critical zone in center
    const centerGrad = ctx.createLinearGradient(bx, by, bx + bw, by);
    centerGrad.addColorStop(0, 'rgba(255, 36, 66, 0.12)');
    centerGrad.addColorStop(0.42, 'rgba(255, 207, 86, 0.35)');
    centerGrad.addColorStop(0.5, 'rgba(255, 36, 66, 0.85)');
    centerGrad.addColorStop(0.58, 'rgba(255, 207, 86, 0.35)');
    centerGrad.addColorStop(1, 'rgba(255, 36, 66, 0.12)');
    ctx.fillStyle = centerGrad;
    ctx.fillRect(bx + 3, by + 3, bw - 6, bh - 6);

    // Center marker
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx + bw * 0.5, by);
    ctx.lineTo(bx + bw * 0.5, by + bh);
    ctx.stroke();

    // Sweeping white strike cursor
    const cx = bx + this.fightCursor * bw;
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#2cf4ff';
    ctx.shadowBlur = 16;
    ctx.fillRect(cx - 4, by - 6, 8, bh + 12);
    ctx.restore();
  }

  _renderDodgeArena(ctx) {
    const a = this.arena;
    ctx.save();

    // Crisp pure-black bullet-hell box with glowing white border
    ctx.fillStyle = 'rgba(0, 0, 0, 0.94)';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(44, 244, 255, 0.35)';
    ctx.shadowBlur = 14;
    ctx.fillRect(a.x, a.y, a.w, a.h);
    ctx.strokeRect(a.x, a.y, a.w, a.h);
    ctx.shadowBlur = 0;

    // Progress bar at bottom of box showing time left in attack wave
    const prog = Math.max(0, 1 - this.dodgeTimer / this.dodgeDuration);
    ctx.fillStyle = 'rgba(255, 207, 86, 0.7)';
    ctx.fillRect(a.x, a.y + a.h + 6, a.w * prog, 3);

    // Helper hint for iPad players
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.textAlign = 'center';
    ctx.fillText('DRAG OR USE JOYSTICK TO DODGE', a.x + a.w * 0.5, a.y - 10);

    // Clip projectiles cleanly to arena
    ctx.beginPath();
    ctx.rect(a.x + 2, a.y + 2, a.w - 4, a.h - 4);
    ctx.clip();

    // Draw projectiles
    for (const b of this.bullets) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.fillStyle = b.color;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 12;

      if (b.kind === 'spear') {
        const ang = Math.atan2(b.vy, b.vx);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.lineTo(-12, -7);
        ctx.lineTo(-6, 0);
        ctx.lineTo(-12, 7);
        ctx.closePath();
        ctx.fill();
      } else if (b.kind === 'shard') {
        ctx.rotate(b.life * 7);
        ctx.beginPath();
        ctx.moveTo(0, -b.r * 1.3);
        ctx.lineTo(b.r * 0.85, 0);
        ctx.lineTo(0, b.r * 1.3);
        ctx.lineTo(-b.r * 0.85, 0);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Draw player's crimson soul heart
    const blink = this.soul.invuln > 0 && Math.floor(this.time * 18) % 2 === 0;
    if (!blink) {
      ctx.save();
      ctx.translate(this.soul.x, this.soul.y);
      ctx.fillStyle = '#ff1e3c';
      ctx.shadowColor = '#ff1e3c';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.bezierCurveTo(-11, 1, -11, -9, -4.5, -9);
      ctx.bezierCurveTo(-1, -9, 0, -5, 0, -4);
      ctx.bezierCurveTo(0, -5, 1, -9, 4.5, -9);
      ctx.bezierCurveTo(11, -9, 11, 1, 0, 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }
}
