// ============================================================================
// WOODLANDS — Main Application Bootstrap, HiDPI Retina Loop & Scene Router
// ============================================================================

import { audio } from './engine/audio.js';
import { input } from './engine/input.js';
import { store } from './engine/state.js';
import { dialogue } from './engine/dialogue.js';
import { CutsceneRunner } from './engine/cutscene.js';
import { WorldEngine } from './engine/world.js?v=20270101v1';
import { BattleEngine } from './engine/battle.js?v=20270101v1';
import { OwnerAccountController } from './engine/owner.js?v=20270101v1';
import { maintenance } from './engine/maintenance.js?v=20270101v1';
import { BootScene } from './scenes/boot.js';
import { TitleScene } from './scenes/title.js?v=20270101v1';
import { Chapter2IntroScene } from './scenes/ch2_intro.js?v=20270101v1';
import { Chapter3IntroScene } from './scenes/ch3_intro.js?v=20270101v1';
import { ROOMS } from './content/chapter1/rooms.js?v=20270101v1';
import { ENEMIES } from './content/chapter1/enemies.js?v=20270101v1';
import { CUTSCENES } from './content/chapter1/cutscenes.js?v=20270101v1';

class WoodlandsGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d', { alpha: false });
    this.unlockOverlay = document.getElementById('unlock-overlay');
    this.endOverlay = document.getElementById('end-overlay');
    this.fadeCurtain = document.getElementById('fade-curtain');

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    // State machine: 'unlock' -> 'boot' -> 'title' -> 'world' <-> 'battle' | 'ch2_intro' | 'ch3_intro'
    this.mode = 'unlock';

    // Core subsystems
    this.battle = new BattleEngine(ENEMIES);

    this.world = new WorldEngine({
      rooms: ROOMS,
      cutscenes: CUTSCENES,
      onLaunchBattle: (enemyId, overrides) => this.launchBattle(enemyId, overrides),
      onReturnToTitle: () => this.transitionToTitle(),
      onChapterEnd: (info) => this.showChapterEnd(info),
      onStartChapter2: () => this.startChapter2(),
      onStartChapter3: () => this.startChapter3(),
    });

    this.cutscenes = new CutsceneRunner(this.world, (enemyId) => this.launchBattle(enemyId));
    this.world.setCutsceneRunner(this.cutscenes);

    this.boot = new BootScene(() => {
      this.mode = 'title';
      this.title.enter();
    });

    this.ch2Intro = new Chapter2IntroScene(() => {
      this._enterFireflyCityAfterIntro();
    });

    this.ch3Intro = new Chapter3IntroScene(() => {
      this._enterChapter3AfterIntro();
    });

    this.title = new TitleScene({
      onNewGame: () => this.startNewGame(),
      onLoadGame: () => this.startLoadedGame(),
      onStartChapter2: () => this.startChapter2(),
      onStartChapter3: () => this.startChapter3(),
      onOpenOwner: () => {
        if (store.owner.unlocked) this.owner.openPanel();
        else this.owner.openPasscodeModal();
      },
    });

    this.owner = new OwnerAccountController({
      warpToRoom: (roomId, x, y) => this.ownerWarpToRoom(roomId, x, y),
      playCutscene: (roomId, cutsceneId) => this.ownerPlayCutscene(roomId, cutsceneId),
      launchBoss: (enemyId) => this.ownerLaunchBoss(enemyId),
      skipToEnding: (outcome) => this.ownerSkipToEnding(outcome),
      replayIntro: () => this.ownerReplayIntro(),
      startChapter2: () => this.startChapter2(),
      startChapter3: () => this.startChapter3(),
      onOwnerUnlocked: () => {
        if (this.title) this.title._refreshLoadButton();
      },
    });

    maintenance.init({
      onOpenOwner: () => {
        if (store.owner.unlocked) this.owner.openPanel();
        else this.owner.openPasscodeModal();
      },
    });

    this._bindResize();
    this._bindUnlockGate();
    this._bindAutoSaveLifecycle();
    this._startLoop();
  }

  _prepareOwnerWorld(roomId, x = 460, y = 440, suppressAutoCutscenes = true) {
    this.title.exit();
    this.endOverlay.classList.add('hidden');
    if (suppressAutoCutscenes) {
      store.game.flags.introCutsceneSeen = true;
      store.game.flags.clearingCutsceneSeen = true;
      store.game.companion.joined = true;
    }
    this.mode = 'world';
    this.world.enterWorld(roomId, x, y, true);
  }

  ownerWarpToRoom(roomId, x, y) {
    this._fadeTransition(() => {
      this._prepareOwnerWorld(roomId, x, y, true);
    });
  }

  ownerPlayCutscene(roomId, cutsceneId) {
    this._fadeTransition(() => {
      this.title.exit();
      this.endOverlay.classList.add('hidden');
      store.game.companion.joined = cutsceneId !== 'opening_awakening';
      if (cutsceneId === 'warden_gate_intro') store.game.flags.wardenCleared = false;
      if (cutsceneId === 'duchess_boss_intro') store.game.flags.duchessCleared = false;
      if (cutsceneId === 'sovereign_boss_intro') store.game.flags.sovereignDefeated = false;
      this.mode = 'world';
      this.world.enterWorld(roomId, 460, 440, true);
      if (CUTSCENES[cutsceneId]) {
        setTimeout(() => this.cutscenes.run(CUTSCENES[cutsceneId]), 120);
      }
    });
  }

  ownerLaunchBoss(enemyId) {
    this.title.exit();
    this.endOverlay.classList.add('hidden');
    store.game.companion.joined = true;
    store.game.player.hp = store.game.player.maxHp;
    if (!this.world.currentRoom) {
      store.game.flags.introCutsceneSeen = true;
      this.world.enterWorld('neon_canopy', 465, 420, true);
    }
    this.launchBattle(enemyId);
  }

  ownerSkipToEnding(outcome) {
    const csKey = outcome === 'killed' ? 'ending_killed' : 'ending_spared';
    this.ownerPlayCutscene('hollow_shrine', csKey);
  }

  ownerReplayIntro() {
    this.title.exit();
    this.world.hideWorldUI();
    this.endOverlay.classList.add('hidden');
    this.mode = 'boot';
    this.boot.start();
  }

  _bindAutoSaveLifecycle() {
    const persistIfPlaying = () => {
      if (this.mode === 'world' && this.world.currentRoom) {
        this.world.autoSave(true);
      }
    };
    window.addEventListener('pagehide', persistIfPlaying);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') persistIfPlaying();
    });
  }

  _bindResize() {
    const resize = () => {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
    };
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', () => setTimeout(resize, 120));
  }

  _bindUnlockGate() {
    const triggerUnlock = () => {
      if (this.mode !== 'unlock' || maintenance.shouldBlockScreen()) return;
      this.mode = 'boot';
      try {
        audio.unlock();
      } catch {
        // Proceed even if Web Audio API is temporarily blocked by browser policy
      }
      if (this.unlockOverlay) {
        this.unlockOverlay.classList.add('fading');
        setTimeout(() => {
          this.unlockOverlay.classList.add('hidden');
        }, 600);
      }

      // Immediately launch Mandatory Startup Sequence (Part A Warning -> Part B AAA Intro)
      this.boot.start();
    };

    if (this.unlockOverlay) {
      const onTap = (e) => {
        if (this.mode !== 'unlock') return;
        if (e.cancelable) e.preventDefault();
        triggerUnlock();
      };
      this.unlockOverlay.addEventListener('pointerdown', onTap);
      this.unlockOverlay.addEventListener('touchend', onTap, { passive: false });
      this.unlockOverlay.addEventListener('click', onTap);
    }

    window.addEventListener('keydown', (e) => {
      if (this.mode === 'unlock' && ['Enter', 'Space', 'KeyZ'].includes(e.code)) {
        e.preventDefault();
        triggerUnlock();
      }
    });
  }

  async _fadeTransition(fn) {
    this.fadeCurtain.classList.add('opaque');
    await new Promise((r) => setTimeout(r, 460));
    fn();
    await new Promise((r) => setTimeout(r, 90));
    this.fadeCurtain.classList.remove('opaque');
  }

  startNewGame() {
    this._fadeTransition(() => {
      store.resetForNewGame();
      this.endOverlay.classList.add('hidden');
      this.mode = 'world';
      this.world.enterWorld('thicket_awakening', 340, 440);
    });
  }

  startLoadedGame() {
    this._fadeTransition(() => {
      this.endOverlay.classList.add('hidden');
      this.mode = 'world';
      this.world.enterWorld(store.game.roomId, store.game.player.x, store.game.player.y);
    });
  }

  transitionToTitle() {
    if (this.mode === 'world' && this.world.currentRoom) {
      this.world.autoSave(true);
    }
    this._fadeTransition(() => {
      this.endOverlay.classList.add('hidden');
      this.world.hideWorldUI();
      this.mode = 'title';
      this.title.enter();
    });
  }

  async launchBattle(enemyId, overrides = null) {
    const prevRoomMood = this.world.currentRoom?.musicMood || 'thicket';
    this.world.hideWorldUI();
    this.mode = 'battle';

    const result = await this.battle.start(enemyId, overrides);

    if (result.outcome === 'defeated') {
      this.showGameOver(enemyId);
      return result;
    }

    this.mode = 'world';
    this.world.hudEl.classList.remove('hidden');
    this.world.updateHUD();
    this.world.autoSave(false);
    audio.playExplorationTheme(prevRoomMood);
    return result;
  }

  showGameOver(enemyId) {
    audio.stopMusic(0.5);
    input.setGameplayContext(false);
    document.getElementById('end-kicker').textContent = 'YOUR LIGHT WENT OUT';
    document.getElementById('end-title').textContent = 'SWALLOWED BY THE DARK';
    document.getElementById('end-body').textContent =
      'The roots drink the last warmth from your fingers. Somewhere above the pitch-black canopy, something chuckles.';
    const actions = document.getElementById('end-actions');
    actions.innerHTML = '';

    const retryBtn = document.createElement('button');
    retryBtn.className = 'rpg-pill-btn primary';
    retryBtn.textContent = 'RISE AGAIN (RETRY BATTLE)';
    retryBtn.addEventListener('click', () => {
      audio.playUiConfirm();
      store.game.player.hp = store.game.player.maxHp;
      this.endOverlay.classList.add('hidden');
      this.launchBattle(enemyId);
    });

    const titleBtn = document.createElement('button');
    titleBtn.className = 'rpg-pill-btn';
    titleBtn.textContent = 'TITLE SCREEN';
    titleBtn.addEventListener('click', () => {
      audio.playUiCancel();
      this.transitionToTitle();
    });

    actions.append(retryBtn, titleBtn);
    this.endOverlay.classList.remove('hidden');
  }

  startChapter2() {
    this._fadeTransition(() => {
      this.title.exit();
      this.world.hideWorldUI();
      this.endOverlay.classList.add('hidden');
      input.setGameplayContext(false);

      // Prepare Chapter 2 state cleanly while keeping existing stats/items if coming from Chapter 1!
      store.game.chapter = 2;
      store.game.companion.joined = true;
      store.game.flags.introCutsceneSeen = true;
      store.game.flags.ch2GuideIntroSeen = false;
      // Ensure Livy stays locked during Chapter II!
      store.game.flags.livyRecommended = false;
      if ((store.game.player.gold || 0) < 45) {
        store.game.player.gold = 45;
      }

      this.mode = 'ch2_intro';
      this.ch2Intro.start();
    });
  }

  _enterFireflyCityAfterIntro() {
    this._fadeTransition(() => {
      this.mode = 'world';
      // Drop Rowan & Marlowe right at the West Gate of Firefly City facing Flick the City Guide!
      this.world.enterWorld('firefly_city', 190, 785, false);
    });
  }

  startChapter3() {
    this._fadeTransition(() => {
      this.title.exit();
      this.world.hideWorldUI();
      this.endOverlay.classList.add('hidden');
      input.setGameplayContext(false);

      // Prepare Chapter 3 state cleanly: Pip + Marlowe already in crew, Ch2 complete!
      store.game.chapter = 3;
      store.game.companion.joined = true;
      store.game.flags.introCutsceneSeen = true;
      store.game.flags.ch2GuideIntroSeen = true;
      store.game.flags.watchmanCleared = true;
      store.game.flags.mayorDefeated = true;
      store.game.flags.chapter2Complete = true;
      store.game.flags.ch3IntroSeen = true;
      if (!store.hasFriend('ff_pip') && (store.game.partyFriends || []).length === 0) {
        store.addFriend({
          id: 'ff_pip',
          name: 'Pip',
          sprite: 'firefly_folk',
          portrait: 'firefly_folk',
          voice: 'firefly',
          atk: 10,
          moveName: 'Firefly Spark Burst',
          color: '#ffcf56',
        });
      }
      if ((store.game.player.gold || 0) < 75) {
        store.game.player.gold = 75;
      }

      this.mode = 'ch3_intro';
      this.ch3Intro.start();
    });
  }

  _enterChapter3AfterIntro() {
    this._fadeTransition(() => {
      this.mode = 'world';
      // Drop Rowan, Marlowe & Pip right next to Flick in Firefly City so Flick can recommend Livy!
      this.world.enterWorld('firefly_city', 210, 785, true);
      setTimeout(() => {
        dialogue.say([
          {
            speaker: 'MARLOWE',
            portrait: 'marlowe',
            mood: 'neutral',
            voice: 'marlowe',
            text: 'Storm’s rolling in fast, Rowan! Talk to {cyan}FLICK{/} right ahead (or Granny Wick) so they can recommend {magenta}LIVY{/} and open the hidden trail behind the north-east trees!',
          },
        ]);
      }, 240);
    });
  }

  showChapterEnd({ chapter = 1, title, body }) {
    input.setGameplayContext(false);
    if (chapter === 1) store.unlockChapter(2);
    if (chapter === 2) store.unlockChapter(3);

    const kickerLabel =
      chapter === 3
        ? 'CHAPTER III COMPLETE'
        : chapter === 2
        ? 'CHAPTER II COMPLETE'
        : 'CHAPTER I COMPLETE';
    document.getElementById('end-kicker').textContent = kickerLabel;
    document.getElementById('end-title').textContent = title || 'THE ROOTS REMEMBER';
    document.getElementById('end-body').textContent = body || '';

    const actions = document.getElementById('end-actions');
    actions.innerHTML = '';

    if (chapter === 1) {
      const ch2Btn = document.createElement('button');
      ch2Btn.className = 'rpg-pill-btn primary';
      ch2Btn.textContent = '▶ BEGIN CHAPTER II: FIREFLY CITY';
      ch2Btn.addEventListener('click', () => {
        audio.playUiConfirm();
        this.endOverlay.classList.add('hidden');
        this.startChapter2();
      });
      actions.append(ch2Btn);
    } else if (chapter === 2) {
      const ch3Btn = document.createElement('button');
      ch3Btn.className = 'rpg-pill-btn primary';
      ch3Btn.textContent = '▶ BEGIN CHAPTER III: LIVY & THE RIFT';
      ch3Btn.addEventListener('click', () => {
        audio.playUiConfirm();
        this.endOverlay.classList.add('hidden');
        this.startChapter3();
      });
      actions.append(ch3Btn);
    }

    const keepBtn = document.createElement('button');
    keepBtn.className = 'rpg-pill-btn';
    keepBtn.textContent = 'KEEP EXPLORING';
    keepBtn.addEventListener('click', () => {
      audio.playUiConfirm();
      this.endOverlay.classList.add('hidden');
      input.setGameplayContext(true);
    });

    const titleBtn = document.createElement('button');
    titleBtn.className = 'rpg-pill-btn';
    titleBtn.textContent = 'RETURN TO TITLE';
    titleBtn.addEventListener('click', () => {
      audio.playUiConfirm();
      this.transitionToTitle();
    });

    actions.append(keepBtn, titleBtn);
    this.endOverlay.classList.remove('hidden');
  }

  _startLoop() {
    let lastTime = performance.now();

    const frame = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Update active scene
      if (this.mode === 'boot') {
        this.boot.update(dt);
      } else if (this.mode === 'title') {
        this.title.update(dt);
      } else if (this.mode === 'ch2_intro') {
        this.ch2Intro.update(dt);
      } else if (this.mode === 'ch3_intro') {
        this.ch3Intro.update(dt);
      } else if (this.mode === 'world') {
        dialogue.update(dt);
        this.world.update(dt, this.width, this.height);
      } else if (this.mode === 'battle') {
        this.battle.update(dt);
      }

      // Render HiDPI scaled frame
      this.ctx.save();
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      if (this.mode === 'unlock') {
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, this.width, this.height);
      } else if (this.mode === 'boot') {
        this.boot.render(this.ctx, this.width, this.height);
      } else if (this.mode === 'title') {
        this.title.render(this.ctx, this.width, this.height);
      } else if (this.mode === 'ch2_intro') {
        this.ch2Intro.render(this.ctx, this.width, this.height);
      } else if (this.mode === 'ch3_intro') {
        this.ch3Intro.render(this.ctx, this.width, this.height);
      } else if (this.mode === 'world') {
        this.world.render(this.ctx, this.width, this.height);
      } else if (this.mode === 'battle') {
        this.battle.render(this.ctx, this.width, this.height);
      }

      this.ctx.restore();

      input.clearFrame();
      requestAnimationFrame(frame);
    };

    requestAnimationFrame(frame);
  }
}

function bootWoodlands() {
  if (window.__WOODLANDS__) return;
  window.__WOODLANDS__ = new WoodlandsGame();
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', bootWoodlands, { once: true });
} else {
  bootWoodlands();
}
