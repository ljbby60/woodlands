// ============================================================================
// WOODLANDS — Turn-Based + Real-Time Bullet-Hell Encounter Engine
// Pure pitch-black void stage, high-detail animated bosses (Card-Throwing Warden,
// Briar Duchess, Final Boss Canopy Sovereign), playing-card projectiles,
// visceral crimson blood splatters, Owner boss-skip bar, and iPad touch-drag dodging.
// ============================================================================

import { audio } from './audio.js?v=20270101v16';
import { input } from './input.js';
import { store } from './state.js';
import { ParticleSystem } from './particles.js';
import { renderPixelBattleBoss, renderDetailedOverworldSprite } from './characters.js?v=20270101v16';
import { ITEMS } from '../content/chapter1/items.js?v=20270101v16';
import { filterText } from './content_filter.js';

export class BattleEngine {
  constructor(enemiesRegistry) {
    this.enemies = enemiesRegistry;
    this.particles = new ParticleSystem();

    this.active = false;
    this.allyLunge = 0;
    this.enemy = null;
    this.enemyHp = 0;
    this.enemyMaxHp = 0;
    this.mercy = 0; // 0..100 (100 = sparable!)
    this.turn = 0;
    this.phase = 'menu'; // 'menu' | 'submenu' | 'fight_bar' | 'player_result' | 'enemy_dodge' | 'ending'
    this.activeSubmenu = null;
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
    this.fightCursor = 0;
    this.fightDir = 1;
    this.fightLocked = false;

    // Real-time Bullet-Hell Dodging Box
    this.arena = { x: 0, y: 0, w: 260, h: 210 };
    this.soul = { x: 0, y: 0, r: 9, invuln: 0 };
    this.bullets = [];
    this.dodgeTimer = 0;
    this.dodgeDuration = 5.4;
    this.patternSpawnTimer = 0;
    this.currentPattern = null;

    // Direct touch drag inside/around dodging box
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

    this.ownerBarEl = document.getElementById('battle-owner-bar');
    this.btnOwnerSpare = document.getElementById('btn-owner-skip-spare');
    this.btnOwnerKill = document.getElementById('btn-owner-skip-kill');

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

    if (this.btnOwnerSpare) {
      this.btnOwnerSpare.addEventListener('click', () => {
        if (!this.active || !store.owner.unlocked) return;
        audio.playSaveChime();
        this.mercy = 100;
        this._syncBars();
        this._finishBattle('spared');
      });
    }
    if (this.btnOwnerKill) {
      this.btnOwnerKill.addEventListener('click', () => {
        if (!this.active || !store.owner.unlocked) return;
        audio.playSlashHit(true);
        this.enemyHp = 0;
        this._syncBars();
        this._finishBattle('killed');
      });
    }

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

  start(enemyId, overrides = null) {
    const def = this.enemies[enemyId];
    if (!def) return Promise.resolve({ outcome: 'spared' });

    return new Promise((resolve) => {
      this.resolveBattle = resolve;
      this.enemy = { ...def, ...(overrides || {}), _defBroken: false };
      this.enemyMaxHp = this.enemy.maxHp;
      this.enemyHp = this.enemy.maxHp;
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
      if (this.ownerBarEl) {
        this.ownerBarEl.classList.toggle('hidden', !store.owner.unlocked);
      }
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
    this.playerHpNums.textContent = store.owner.godMode ? `${p.hp}/${p.maxHp} ★GOD` : `${p.hp} / ${p.maxHp}`;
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
    this.narratorTextEl.textContent = filterText(narration || this.enemy.idleLines[this.turn % this.enemy.idleLines.length]);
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
    const accuracy = 1 - Math.abs(this.fightCursor - 0.5) * 2;
    const isCrit = accuracy > 0.84;
    const baseAtk = store.game.player.atk + (this.enemy._defBroken ? 7 : 0);
    const dmg = Math.max(5, Math.round(baseAtk * (0.7 + accuracy * 1.45) + (isCrit ? 10 : 0)));

    // Super Mario RPG-style simultaneous squad attacks from ALL recruited friends (+ Marlowe in Ch2+)!
    const squadAttackers = [];
    const friends = store.game.partyFriends || [];
    if (store.game.chapter >= 2 && store.game.companion.joined) {
      squadAttackers.push({ name: 'Marlowe', atk: 8, moveName: 'Brass Lantern Bash', color: '#ffcf56' });
    }
    friends.forEach((f) => squadAttackers.push(f));

    let squadBonusDmg = 0;
    const allyCallouts = [];
    squadAttackers.forEach((ally, idx) => {
      const aDmg = Math.max(4, Math.round((ally.atk || 8) * (0.8 + accuracy * 0.6)));
      squadBonusDmg += aDmg;
      allyCallouts.push(`${ally.name} (-${aDmg})`);
      // Staggered rapid-fire visual slashes from each friend!
      setTimeout(() => {
        if (!this.active) return;
        const ex = window.innerWidth * 0.5 + (idx - squadAttackers.length * 0.5) * 24;
        const ey = window.innerHeight * 0.34;
        this.particles.spawnSlashArc(ex, ey, -0.4 + idx * 0.28, ally.color || '#2cf4ff');
        this.particles.spawnSparkBurst(ex, ey, ally.color || '#ffcf56', 14);
        audio.playSlashHit(false);
      }, 110 * (idx + 1));
    });

    const totalDmg = dmg + squadBonusDmg;
    this.enemyHp = Math.max(0, this.enemyHp - totalDmg);
    this.enemyShake = isCrit || squadAttackers.length > 0 ? 0.6 : 0.35;
    this.enemyFlash = 0.28;
    this.allyLunge = 0.48;
    this.screenShake = isCrit || squadAttackers.length > 0 ? 13 : 6;
    if (store.hasWand() && store.game.chapter >= 2) {
      audio.playGunshot(Boolean(store.game.wandName && store.game.wandName.includes('Supernova')));
    } else {
      audio.playSlashHit(isCrit);
    }

    const ex = window.innerWidth * 0.5;
    const ey = window.innerHeight * 0.32;
    this.particles.spawnSlashArc(ex, ey, -0.55 + (Math.random() - 0.5) * 0.4, '#ff2442');
    this.particles.spawnBloodBurst(ex, ey, isCrit ? 48 : 26, isCrit ? 300 : 210, true);
    this.damagePopup = {
      text:
        squadAttackers.length > 0
          ? `-${totalDmg} SQUAD COMBO!`
          : isCrit
          ? `-${dmg} CRITICAL!`
          : `-${dmg}`,
      x: ex,
      y: ey - 45,
      color: squadAttackers.length > 0 ? '#63e6a8' : isCrit ? '#ff2442' : '#ffcf56',
      timer: 1.25,
    };

    this._syncBars();

    if (this.enemyHp <= 0) {
      setTimeout(() => this._finishBattle('killed'), 950);
    } else {
      const msg =
        squadAttackers.length > 0
          ? `SQUAD STRIKE! Rowan (-${dmg}) + ${allyCallouts.join(' + ')} = ${totalDmg} TOTAL DMG!`
          : isCrit
          ? `A brutal strike tears through the dark — bright crimson sprays across the void! (${dmg} DMG)`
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
    this.narratorTextEl.textContent = filterText(text);

    const quip = this.enemy.taunts[this.turn % this.enemy.taunts.length];
    this.enemySpeech = filterText(quip);
    this.enemySpeechTimer = 2.0;

    setTimeout(() => {
      if (!this.active || this.phase === 'ending') return;
      this._startDodgePhase();
    }, 1450);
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
    this.soul.invuln = 0.4;

    const diff = this.enemy.difficulty || 1.0;
    const phase2 = this.enemyHp < this.enemyMaxHp * 0.5;
    this.currentPattern = this.enemy.patterns[this.turn % this.enemy.patterns.length];
    // Earlier bosses have shorter, fairer dodge rounds; Final Boss lasts longer & hits harder!
    this.dodgeDuration = (4.6 + diff * 1.1) + (phase2 ? 0.8 : 0);
    this.patternSpawnTimer = 0.3;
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
      const goldDrop = this.enemy.goldReward || 25;
      store.addGold(goldDrop);
      while (store.game.player.xp >= store.game.player.lv * 35 && store.game.player.lv < 8) {
        store.game.player.lv += 1;
        store.game.player.maxHp += 6;
        store.game.player.hp = Math.min(store.game.player.maxHp, store.game.player.hp + 8);
        store.game.player.atk += 3;
      }
      const baseLine = this.enemy.killLine || `${this.enemy.name} collapses in a pool of glowing crimson sap.`;
      this.narratorTextEl.textContent = filterText(`${baseLine} (+${goldDrop} G)`);
    } else if (outcome === 'spared') {
      const goldDrop = Math.round((this.enemy.goldReward || 20) * 0.7);
      if (goldDrop > 0) store.addGold(goldDrop);
      const baseLine = this.enemy.spareLine || `${this.enemy.name} lowers its weapons and melts into the neon mist.`;
      this.narratorTextEl.textContent = filterText(goldDrop > 0 ? `${baseLine} (+${goldDrop} G)` : baseLine);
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
    }, 1350);
  }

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
        const barSpd = this.enemy.isFinalBoss ? 1.75 : 1.35;
        this.fightCursor += this.fightDir * dt * barSpd;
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

    const vec = input.getMoveVector();
    const soulSpeed = 240;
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

    this.patternSpawnTimer -= dt;
    if (this.patternSpawnTimer <= 0 && this.dodgeTimer < this.dodgeDuration - 0.85) {
      this._spawnPatternWave(this.currentPattern);
    }

    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.life += dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.waveAmp) {
        b.x += Math.cos(b.life * b.waveFreq) * b.waveAmp * dt;
      }

      if (
        b.x < this.arena.x - 95 ||
        b.x > this.arena.x + this.arena.w + 95 ||
        b.y < this.arena.y - 95 ||
        b.y > this.arena.y + this.arena.h + 95
      ) {
        this.bullets.splice(i, 1);
        continue;
      }

      const dist = Math.hypot(b.x - this.soul.x, b.y - this.soul.y);
      if (dist < b.r + this.soul.r - 2.5) {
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
    const diff = this.enemy.difficulty || 1.0;
    const phase2 = this.enemyHp < this.enemyMaxHp * 0.52;
    const mult = diff * (phase2 ? 1.15 : 1.0);

    if (pattern === 'card_fan') {
      // Hollow Warden's signature glowing playing-card spread!
      this.patternSpawnTimer = Math.max(0.55, 1.25 / mult);
      const cx = a.x + a.w * (0.25 + Math.random() * 0.5);
      const cy = a.y - 12;
      const count = this.enemy.isFinalBoss ? 7 : 5;
      for (let i = 0; i < count; i++) {
        const spread = (i / (count - 1) - 0.5) * 1.15;
        const baseAng = Math.atan2(this.soul.y - cy, this.soul.x - cx);
        const ang = baseAng + spread;
        const spd = 130 * mult;
        this.bullets.push({
          kind: 'card',
          suit: i % 2 === 0 ? 'diamond' : 'spade',
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 8.5,
          color: i % 2 === 0 ? '#ff2442' : '#ffcf56',
          life: 0,
        });
      }
    } else if (pattern === 'card_sweep') {
      // Alternating side-thrown razor playing cards
      this.patternSpawnTimer = Math.max(0.28, 0.58 / mult);
      const fromLeft = Math.random() > 0.5;
      const y = a.y + 22 + Math.random() * (a.h - 44);
      this.bullets.push({
        kind: 'card',
        suit: fromLeft ? 'diamond' : 'spade',
        x: fromLeft ? a.x - 16 : a.x + a.w + 16,
        y,
        vx: (fromLeft ? 1 : -1) * (155 * mult),
        vy: (Math.random() - 0.5) * 32,
        r: 8.5,
        color: fromLeft ? '#ff2442' : '#2cf4ff',
        life: 0,
      });
    } else if (pattern === 'sovereign_storm') {
      // FINAL BOSS EXCLUSIVE — Intense multi-angle crimson eye + card + lance barrage!
      this.patternSpawnTimer = phase2 ? 0.34 : 0.44;
      const mode = Math.floor(this.dodgeTimer * 2.5) % 3;
      if (mode === 0) {
        // Radial 10-way crimson burst from top-center
        const cx = a.x + a.w * 0.5;
        const cy = a.y + 10;
        for (let i = 0; i < 8; i++) {
          const ang = (i / 7) * Math.PI * 0.9 + Math.PI * 0.05 + Math.sin(this.time * 2) * 0.14;
          this.bullets.push({
            kind: 'shard',
            x: cx,
            y: cy,
            vx: Math.cos(ang) * 195,
            vy: Math.sin(ang) * 195,
            r: 7.5,
            color: i % 2 === 0 ? '#ff2442' : '#ffcf56',
            life: 0,
          });
        }
      } else if (mode === 1) {
        // Double aimed crimson spears from both sides simultaneously
        for (const side of [-1, 1]) {
          const sx = side < 0 ? a.x - 12 : a.x + a.w + 12;
          const sy = a.y + 20 + Math.random() * (a.h - 40);
          const ang = Math.atan2(this.soul.y - sy, this.soul.x - sx);
          this.bullets.push({
            kind: 'spear',
            x: sx,
            y: sy,
            vx: Math.cos(ang) * 235,
            vy: Math.sin(ang) * 235,
            r: 8.5,
            color: '#ff2442',
            life: 0,
          });
        }
      } else {
        // Fast falling golden-crimson crown blades
        for (let k = 0; k < 2; k++) {
          this.bullets.push({
            kind: 'card',
            suit: 'diamond',
            x: a.x + 18 + Math.random() * (a.w - 36),
            y: a.y - 12,
            vx: (Math.random() - 0.5) * 60,
            vy: 215,
            r: 8,
            color: '#ffcf56',
            life: 0,
          });
        }
      }
    } else if (pattern === 'root_spears') {
      this.patternSpawnTimer = Math.max(0.28, 0.58 / mult);
      const fromLeft = Math.random() > 0.5;
      const y = a.y + 18 + Math.random() * (a.h - 36);
      this.bullets.push({
        kind: 'spear',
        x: fromLeft ? a.x - 14 : a.x + a.w + 14,
        y,
        vx: (fromLeft ? 1 : -1) * (168 * mult),
        vy: 0,
        r: 8.5,
        color: '#ff2442',
        life: 0,
      });
    } else if (pattern === 'spore_rain') {
      this.patternSpawnTimer = Math.max(0.18, 0.36 / mult);
      this.bullets.push({
        kind: 'orb',
        x: a.x + 16 + Math.random() * (a.w - 32),
        y: a.y - 12,
        vx: (Math.random() - 0.5) * 40,
        vy: 118 * mult,
        waveAmp: 42,
        waveFreq: 4.2,
        r: 7.5,
        color: Math.random() > 0.5 ? '#2cf4ff' : '#ff2ebd',
        life: 0,
      });
    } else if (pattern === 'crimson_ring') {
      this.patternSpawnTimer = Math.max(0.62, 1.18 / mult);
      const cx = a.x + a.w * 0.5;
      const cy = a.y + 10;
      const count = this.enemy.isFinalBoss ? 9 : 7;
      for (let i = 0; i < count; i++) {
        const ang = (i / (count - 1)) * Math.PI * 0.85 + Math.PI * 0.075;
        const spd = 128 * mult;
        this.bullets.push({
          kind: 'shard',
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 7.5,
          color: i % 2 === 0 ? '#ff2442' : '#ff2ebd',
          life: 0,
        });
      }
    } else if (pattern === 'troll_club') {
      // Heavy Bridge Troll timber shockwaves & tumbling mossy boulders!
      this.patternSpawnTimer = Math.max(0.5, 0.96 / mult);
      const fromTop = Math.random() > 0.4;
      if (fromTop) {
        const count = 4;
        for (let i = 0; i < count; i++) {
          const bx = a.x + 24 + ((i + Math.random() * 0.45) / count) * (a.w - 48);
          this.bullets.push({
            kind: 'orb',
            x: bx,
            y: a.y - 14,
            vx: (Math.random() - 0.5) * 35,
            vy: 138 * mult,
            r: 10,
            color: i % 2 === 0 ? '#63e6a8' : '#ffcf56',
            life: 0,
          });
        }
      } else {
        const fromLeft = Math.random() > 0.5;
        const gapY = a.y + 42 + Math.random() * (a.h - 84);
        for (let y = a.y + 16; y < a.y + a.h - 14; y += 30) {
          if (Math.abs(y - gapY) < 34) continue;
          this.bullets.push({
            kind: 'shard',
            x: fromLeft ? a.x - 14 : a.x + a.w + 14,
            y,
            vx: (fromLeft ? 1 : -1) * (150 * mult),
            vy: 0,
            r: 8.5,
            color: '#c49845',
            life: 0,
          });
        }
      }
    } else if (pattern === 'siren_sweep') {
      // Firefly Police alternating RED & BLUE flashing siren crossfire!
      this.patternSpawnTimer = Math.max(0.32, 0.62 / mult);
      const isBlue = Math.floor(this.dodgeTimer * 3) % 2 === 0;
      const col = isBlue ? '#3884ff' : '#ff2442';
      const y = a.y + 20 + Math.random() * (a.h - 40);
      this.bullets.push({
        kind: 'shard',
        x: isBlue ? a.x - 14 : a.x + a.w + 14,
        y,
        vx: (isBlue ? 1 : -1) * (175 * mult),
        vy: (Math.random() - 0.5) * 38,
        r: 8,
        color: col,
        life: 0,
      });
      // Vertical taser bolt from top
      this.bullets.push({
        kind: 'orb',
        x: a.x + 24 + Math.random() * (a.w - 48),
        y: a.y - 12,
        vx: 0,
        vy: 145 * mult,
        r: 7,
        color: isBlue ? '#2cf4ff' : '#ffcf56',
        life: 0,
      });
    } else if (pattern === 'crazy_spiral') {
      // Unhinged chaotic tin-can / spark spiral!
      this.patternSpawnTimer = Math.max(0.28, 0.48 / mult);
      const cx = a.x + a.w * 0.5;
      const cy = a.y + 18;
      const baseAng = this.dodgeTimer * 3.4;
      for (let i = 0; i < 4; i++) {
        const ang = baseAng + (i / 4) * Math.PI * 2;
        const spd = 124 * mult;
        this.bullets.push({
          kind: 'orb',
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd + 45,
          r: 7.5,
          color: i % 2 === 0 ? '#ff2ebd' : '#2cf4ff',
          life: 0,
        });
      }
    } else {
      this.patternSpawnTimer = Math.max(0.32, 0.64 / mult);
      const side = Math.floor(Math.random() * 4);
      const sx = side === 0 ? a.x - 10 : side === 1 ? a.x + a.w + 10 : a.x + Math.random() * a.w;
      const sy = side === 2 ? a.y - 10 : side === 3 ? a.y + a.h + 10 : a.y + Math.random() * a.h;
      const ang = Math.atan2(this.soul.y - sy, this.soul.x - sx);
      const spd = 148 * mult;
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
    if (store.owner.godMode) {
      this.soul.invuln = 0.4;
      this.particles.spawnSparkBurst(this.soul.x, this.soul.y, '#ffcf56', 10);
      return;
    }
    const actual = Math.max(2, dmg - Math.floor(store.game.player.def * 0.5));
    store.game.player.hp = Math.max(0, store.game.player.hp - actual);
    this.soul.invuln = 0.9;
    this.screenShake = 9;
    audio.playPlayerHurt();
    this.particles.spawnBloodBurst(this.soul.x, this.soul.y, 18, 170, false);
    this._syncBars();

    if (store.game.player.hp <= 0) {
      this._finishBattle('defeated');
    }
  }

  // ==========================================================================
  // RENDERING (CHAPTER 1 VOID / CHAPTER 2+ FOREST-GREEN MARIO RPG SQUAD STAGE!)
  // ==========================================================================
  render(ctx, w, h) {
    if (!this.active) return;
    if (this.allyLunge > 0) this.allyLunge = Math.max(0, this.allyLunge - 0.024);

    const isSquadBattle = store.game.chapter >= 2 || (store.game.partyFriends || []).length > 0;
    if (isSquadBattle) {
      // Lush Forest-Green Super Mario RPG Stage!
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#0a2416');
      bg.addColorStop(0.55, '#154227');
      bg.addColorStop(1, '#0c2617');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      // Isometric emerald meadow battle platform
      ctx.fillStyle = 'rgba(32, 92, 52, 0.55)';
      ctx.strokeStyle = 'rgba(99, 230, 168, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.48, Math.min(w * 0.44, 380), Math.min(h * 0.24, 150), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);
    }

    ctx.save();
    if (this.screenShake > 0.2) {
      ctx.translate(
        (Math.random() - 0.5) * this.screenShake * 2,
        (Math.random() - 0.5) * this.screenShake * 2
      );
    }

    this.particles.renderDecals(ctx);

    const isShort = h < 500;
    const ex = isSquadBattle && this.phase !== 'enemy_dodge' ? w * 0.64 : w * 0.5;
    const ey =
      this.phase === 'enemy_dodge'
        ? (isShort ? h * 0.29 : Math.max(162, h * 0.29))
        : (isShort ? h * 0.39 : Math.max(245, h * 0.40));
    const aura = ctx.createRadialGradient(ex, ey, 16, ex, ey, Math.min(w, h) * 0.44);
    const auraCol =
      this.enemy.sprite === 'sovereign'
        ? 'rgba(255, 28, 60, 0.36)'
        : this.enemy.sprite === 'duchess'
        ? 'rgba(255, 46, 189, 0.28)'
        : this.enemy.sprite === 'warden'
        ? 'rgba(255, 207, 86, 0.26)'
        : 'rgba(230, 25, 56, 0.24)';
    aura.addColorStop(0, auraCol);
    aura.addColorStop(0.55, 'rgba(20, 8, 28, 0.14)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);

    // SUPER MARIO RPG PARTY FORMATION (Rowan + Marlowe + Livy + ALL Recruited Friends!)
    if (isSquadBattle && this.phase !== 'enemy_dodge') {
      const party = [{ name: 'ROWAN', sprite: 'rowan', color: '#2cf4ff' }];
      if (store.game.companion.joined) {
        party.push({ name: 'MARLOWE', sprite: 'marlowe', color: '#ffcf56' });
      }
      (store.game.partyFriends || []).forEach((f) => {
        party.push({ name: f.name.toUpperCase(), sprite: f.sprite || 'firefly_folk', color: f.color || '#63e6a8' });
      });

      const lungeX = this.allyLunge > 0 ? Math.sin(this.allyLunge * Math.PI * 2) * 58 : 0;
      const baseX = Math.max(76, w * 0.26) + lungeX;
      const baseY = ey + 28;
      party.forEach((member, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const mx = baseX - col * 58 + row * 18;
        const my = baseY - 38 + row * 54 + col * 18;
        renderDetailedOverworldSprite(
          ctx,
          { x: mx, y: my, facing: 'right' },
          member.sprite,
          this.time + idx * 0.4,
          this.allyLunge > 0
        );
        ctx.save();
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = member.color;
        ctx.fillText(member.name, mx, my + 22);
        ctx.restore();
      });
    }

    this._renderEnemy(ctx, ex, ey, w, h);

    if (this.enemySpeech) {
      this._renderSpeechBubble(ctx, ex + Math.min(115, w * 0.16), ey - 58, this.enemySpeech, w);
    }
    if (this.phase === 'fight_bar') {
      this._renderFightBar(ctx, w, h);
    }
    if (this.phase === 'enemy_dodge') {
      this._renderDodgeArena(ctx);
    }

    this.particles.render(ctx);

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

  _renderEnemy(ctx, ex, ey, w, h) {
    const shakeX = this.enemyShake > 0 ? Math.sin(this.time * 95) * 16 * this.enemyShake : 0;
    const injured = this.enemyHp < this.enemyMaxHp * 0.55;

    // Subtle dramatic floating embers behind boss
    ctx.save();
    ctx.translate(ex + shakeX, ey);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 8; i++) {
      const a = this.time * 0.8 + (i / 8) * Math.PI * 2;
      const rx = Math.cos(a) * Math.min(130, w * 0.16);
      const ry = Math.sin(a * 1.3) * 48;
      ctx.fillStyle =
        this.enemy.sprite === 'duchess'
          ? 'rgba(255, 46, 189, 0.55)'
          : this.enemy.sprite === 'warden'
          ? 'rgba(255, 207, 86, 0.55)'
          : 'rgba(255, 36, 66, 0.55)';
      ctx.fillRect(Math.round(rx - 2), Math.round(ry - 2), 4, 4);
    }
    ctx.restore();

    const bossH = this.phase === 'enemy_dodge' ? h * 0.72 : h;
    renderPixelBattleBoss(
      ctx,
      this.enemy.sprite,
      ex + shakeX,
      ey,
      bossH,
      this.time,
      this.enemyFlash,
      injured,
      this.mercy
    );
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
    const clampedY = Math.max(82, by);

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

    const centerGrad = ctx.createLinearGradient(bx, by, bx + bw, by);
    centerGrad.addColorStop(0, 'rgba(255, 36, 66, 0.12)');
    centerGrad.addColorStop(0.42, 'rgba(255, 207, 86, 0.35)');
    centerGrad.addColorStop(0.5, 'rgba(255, 36, 66, 0.85)');
    centerGrad.addColorStop(0.58, 'rgba(255, 207, 86, 0.35)');
    centerGrad.addColorStop(1, 'rgba(255, 36, 66, 0.12)');
    ctx.fillStyle = centerGrad;
    ctx.fillRect(bx + 3, by + 3, bw - 6, bh - 6);

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx + bw * 0.5, by);
    ctx.lineTo(bx + bw * 0.5, by + bh);
    ctx.stroke();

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

    ctx.fillStyle = 'rgba(0, 0, 0, 0.94)';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(44, 244, 255, 0.35)';
    ctx.shadowBlur = 14;
    ctx.fillRect(a.x, a.y, a.w, a.h);
    ctx.strokeRect(a.x, a.y, a.w, a.h);
    ctx.shadowBlur = 0;

    const prog = Math.max(0, 1 - this.dodgeTimer / this.dodgeDuration);
    ctx.fillStyle = 'rgba(255, 207, 86, 0.75)';
    ctx.fillRect(a.x, a.y + a.h + 6, a.w * prog, 3);

    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.48)';
    ctx.textAlign = 'center';
    ctx.fillText('DRAG OR USE JOYSTICK TO DODGE', a.x + a.w * 0.5, a.y - 10);

    ctx.beginPath();
    ctx.rect(a.x + 2, a.y + 2, a.w - 4, a.h - 4);
    ctx.clip();

    for (const b of this.bullets) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 12;

      if (b.kind === 'card') {
        // Spinning glowing throwing playing-card!
        ctx.rotate(b.life * 8);
        ctx.fillStyle = '#faf6ec';
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 2;
        ctx.fillRect(-7.5, -10.5, 15, 21);
        ctx.strokeRect(-7.5, -10.5, 15, 21);
        ctx.shadowBlur = 0;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.moveTo(0, -4.5); ctx.lineTo(3.5, 0); ctx.lineTo(0, 4.5); ctx.lineTo(-3.5, 0);
        ctx.closePath();
        ctx.fill();
      } else if (b.kind === 'spear') {
        ctx.fillStyle = b.color;
        const ang = Math.atan2(b.vy, b.vx);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.moveTo(15, 0); ctx.lineTo(-12, -7); ctx.lineTo(-6, 0); ctx.lineTo(-12, 7);
        ctx.closePath();
        ctx.fill();
      } else if (b.kind === 'shard') {
        ctx.fillStyle = b.color;
        ctx.rotate(b.life * 7);
        ctx.beginPath();
        ctx.moveTo(0, -b.r * 1.3); ctx.lineTo(b.r * 0.85, 0); ctx.lineTo(0, b.r * 1.3); ctx.lineTo(-b.r * 0.85, 0);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    const blink = this.soul.invuln > 0 && Math.floor(this.time * 18) % 2 === 0;
    if (!blink) {
      ctx.save();
      ctx.translate(this.soul.x, this.soul.y);
      ctx.fillStyle = store.owner.godMode ? '#ffcf56' : '#ff1e3c';
      ctx.shadowColor = ctx.fillStyle;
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
