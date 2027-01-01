// ============================================================================
// WOODLANDS — Main Application Bootstrap, HiDPI Retina Loop & Scene Router
// ============================================================================

import { audio } from './engine/audio.js?v=20270101v17';
import { input } from './engine/input.js';
import { store } from './engine/state.js';
import { dialogue } from './engine/dialogue.js';
import { CutsceneRunner } from './engine/cutscene.js';
import { WorldEngine } from './engine/world.js?v=20270101v17';
import { BattleEngine } from './engine/battle.js?v=20270101v17';
import { OwnerAccountController } from './engine/owner.js?v=20270101v17';
import { BootScene } from './scenes/boot.js?v=20270101v17';
import { TitleScene } from './scenes/title.js?v=20270101v17';
import { Chapter2IntroScene } from './scenes/ch2_intro.js?v=20270101v17';
import { Chapter3IntroScene } from './scenes/ch3_intro.js?v=20270101v17';
import { Chapter3MarloweDeathScene } from './scenes/ch3_marlowe_death.js?v=20270101v17';
import { Chapter3MarloweFlashbackScene } from './scenes/ch3_marlowe_flashback.js?v=20270101v17';
import { Chapter4TragedyScene } from './scenes/ch4_tragedy.js?v=20270101v17';
import { Chapter4AscensionScene } from './scenes/ch4_ascension.js?v=20270101v17';
import { Ch5LivyTwistScene } from './scenes/ch5_livy_twist.js?v=20270101v17';
import { Ch6HeavensShatterScene } from './scenes/ch6_heavens_shatter.js?v=20270101v17';
import { Ch6GrandFinaleScene } from './scenes/ch6_grand_finale.js?v=20270101v17';
import { ensureAngelicAllyJoined } from './content/chapter1/chapter6_heavens.js?v=20270101v17';
import { ROOMS } from './content/chapter1/rooms.js?v=20270101v17';
import { ENEMIES } from './content/chapter1/enemies.js?v=20270101v17';
import { CUTSCENES } from './content/chapter1/cutscenes.js?v=20270101v17';

class WoodlandsGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d', { alpha: false });
    this.endOverlay = document.getElementById('end-overlay');
    this.fadeCurtain = document.getElementById('fade-curtain');

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    // State machine: 'boot' -> 'title' -> 'world' <-> 'battle' | 'ch2_intro' | 'ch3_intro' | 'cinematic'
    this.mode = 'boot';
    this.activeCinematic = null;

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
      onPlayCinematic: (cinematicId, opts) => this.playCinematic(cinematicId, opts),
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
      onStartChapter4: () => this.startChapter4(),
      onStartChapter5: () => this.startChapter5(),
      onStartChapter6: () => this.startChapter6(),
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
      startChapter4: () => this.startChapter4(),
      startChapter5: () => this.startChapter5(),
      startChapter6: () => this.startChapter6(),
      playCinematic: (cinematicId) => this.ownerPlayCinematic(cinematicId),
      onOwnerUnlocked: () => {
        if (this.title) this.title._refreshLoadButton();
      },
    });

    this._bindResize();
    this._bindSilentAudioUnlock();
    this._bindAutoSaveLifecycle();
    this._startLoop();

    // Launch immediately with NO "Tap to Begin" screen!
    try {
      audio.unlock();
    } catch {
      // Browser will unlock audio silently on first tap/key via _bindSilentAudioUnlock
    }
    this.boot.start();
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
    this.launchBattle(enemyId, null, { standalone: true });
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

  _bindSilentAudioUnlock() {
    const unlockOnce = () => {
      try {
        audio.unlock();
      } catch {
        // Ignore
      }
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('touchstart', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('touchstart', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });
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

  /**
   * Immediately records boss defeat flags so defeated/spared bosses ALWAYS disappear
   * from their rooms — whether beaten normally, after a Game Over retry, or via Owner Console!
   */
  _recordBossVictory(enemyId, outcome) {
    if (outcome !== 'killed' && outcome !== 'spared') return;
    const f = store.game.flags;
    if (enemyId === 'snare_maw') {
      f.snareMawCleared = true;
      f.snareMawOutcome = outcome;
    } else if (enemyId === 'hollow_warden') {
      f.wardenCleared = true;
      f.wardenDefeated = true;
      f.wardenOutcome = outcome;
    } else if (enemyId === 'briar_duchess') {
      f.duchessCleared = true;
      f.duchessOutcome = outcome;
    } else if (enemyId === 'canopy_sovereign') {
      f.sovereignDefeated = true;
      f.sovereignOutcome = outcome;
      f.chapter1Complete = true;
      store.unlockChapter(2);
    } else if (enemyId === 'bridge_troll') {
      f.bridgeTrollCleared = true;
      f.bridgeTrollOutcome = outcome;
      if (outcome === 'killed') {
        store.markNpcKilled('bridge_troll', { roomId: 'firefly_bridge', x: 560, y: 340, name: 'Grumblegut' });
      }
    } else if (enemyId === 'ironclad_watchman') {
      f.watchmanCleared = true;
    } else if (enemyId === 'gilded_mayor') {
      f.mayorDefeated = true;
      f.chapter2Complete = true;
      store.game.chapter = Math.max(store.game.chapter, 3);
      store.unlockChapter(3);
    } else if (enemyId === 'root_queen') {
      f.rootQueenDefeated = true;
      f.chapter3Complete = true;
      store.unlockChapter(4);
    } else if (enemyId === 'null_knight') {
      f.ch4NullKnightDefeated = true;
      f.chapter4Complete = true;
      store.game.chapter = Math.max(store.game.chapter, 5);
      store.unlockChapter(5);
    } else if (enemyId === 'corrupted_livy') {
      f.ch5LivyTwistSeen = true;
      f.ch5LivyFreed = true;
    } else if (enemyId === 'lord_chronos') {
      f.ch5ChronosDefeated = true;
      f.chapter5Complete = true;
      store.game.chapter = Math.max(store.game.chapter, 6);
      store.unlockChapter(6);
    } else if (enemyId === 'eclipse_seraph') {
      f.ch6SeraphDefeated = true;
    } else if (enemyId === 'eclipse_god') {
      f.ch6EclipseGodDefeated = true;
      f.chapter6Complete = true;
    }
  }

  async launchBattle(enemyId, overrides = null, opts = {}) {
    const prevRoomMood = this.world.currentRoom?.musicMood || 'thicket';
    this.world.hideWorldUI();
    this.mode = 'battle';

    const result = await this.battle.start(enemyId, overrides);

    if (result.outcome === 'defeated') {
      this.showGameOver(enemyId);
      return result;
    }

    // Record boss defeat IMMEDIATELY before rendering world or auto-saving so the boss vanishes right away!
    this._recordBossVictory(enemyId, result.outcome);

    // Beating THE ECLIPSE GOD goes STRAIGHT into the mandatory Sunrise + God-Castle + Aura-Farming Finale!
    if (enemyId === 'eclipse_god' && (result.outcome === 'killed' || result.outcome === 'spared')) {
      this.world.autoSave(false);
      if (opts.standalone) {
        await this.playCinematic('ch6_grand_finale', { skipRestore: true });
        this.showChapterEnd({
          chapter: 6,
          title: 'WOODLANDS — THE END',
          body: 'With the Sun restored across every kingdom, your friends moved on to peaceful lives in sunlit Firefly City—while the world built you the greatest God-Castle ever seen. "I can get used to this."',
        });
      }
      return result;
    }

    this.mode = 'world';
    this.world.nearestInteractable = null;
    if (this.world.promptEl) this.world.promptEl.classList.add('hidden');
    this.world.hudEl.classList.remove('hidden');
    this.world.updateHUD();
    this.world.autoSave(false);
    audio.playExplorationTheme(prevRoomMood);

    // If this battle was retried after Game Over (standalone) or launched directly,
    // also present the Chapter Complete screen for Chapter Final Bosses!
    if (opts.standalone && (result.outcome === 'killed' || result.outcome === 'spared')) {
      if (enemyId === 'canopy_sovereign') {
        this.showChapterEnd({
          chapter: 1,
          title: result.outcome === 'killed' ? 'CROWN OF CRIMSON' : 'THE FLAME REMEMBERED',
          body: 'You defeated The Canopy Sovereign! Chapter II (Firefly City) is now UNLOCKED!',
        });
      } else if (enemyId === 'gilded_mayor') {
        this.showChapterEnd({
          chapter: 2,
          title: 'END OF CHAPTER II — FIREFLY CITY',
          body: 'You defeated The Gilded Mayor at the Lantern Spire! Chapter III (Livy & The Citadel) is now UNLOCKED!',
        });
      } else if (enemyId === 'root_queen') {
        this.showChapterEnd({
          chapter: 3,
          title: 'END OF CHAPTER III — THE EMERALD RIFT',
          body: 'You defeated The Root Queen and saved Firefly City! Chapter IV (The Fallen & The Royal Frog Kingdom) is now UNLOCKED!',
        });
      } else if (enemyId === 'null_knight') {
        this.showChapterEnd({
          chapter: 4,
          title: 'END OF CHAPTER IV — FOR THE FALLEN',
          body: 'Humbled by loss and blessed by King Ribbert IV, you defeated The Null Knight! Chapter V (Eclipse City) is now UNLOCKED!',
        });
      } else if (enemyId === 'lord_chronos') {
        this.showChapterEnd({
          chapter: 5,
          title: 'END OF CHAPTER V — CLOCKWORK SHATTERED',
          body: 'You freed Awakened Livy and shattered Lord Chronos atop the Clocktower! Chapter VI (The Shattered Heavens) is now UNLOCKED!',
        });
      }
    }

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
      this.launchBattle(enemyId, null, { standalone: true });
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

  playCinematic(cinematicId, opts = {}) {
    return new Promise((resolve) => {
      const prevMode = this.mode;
      const prevRoomMood = this.world.currentRoom?.musicMood || 'canopy';
      this.title.exit();
      this.world.hideWorldUI();
      input.setGameplayContext(false);

      const onDone = () => {
        this.activeCinematic = null;
        if (opts.skipRestore) {
          resolve();
          return;
        }
        if (prevMode === 'world' && this.world.currentRoom) {
          this.mode = 'world';
          this.world.hudEl.classList.remove('hidden');
          this.world.updateHUD();
          input.setGameplayContext(true);
          audio.playExplorationTheme(prevRoomMood);
        } else {
          this.mode = 'title';
          this.title.enter();
        }
        resolve();
      };

      if (cinematicId === 'ch3_marlowe_death') {
        this.activeCinematic = new Chapter3MarloweDeathScene(onDone);
      } else if (cinematicId === 'ch3_marlowe_flashback') {
        this.activeCinematic = new Chapter3MarloweFlashbackScene(onDone);
      } else if (cinematicId === 'ch4_tragedy') {
        this.activeCinematic = new Chapter4TragedyScene(onDone);
      } else if (cinematicId === 'ch4_ascension_pip') {
        this.activeCinematic = new Chapter4AscensionScene('pip', onDone);
      } else if (cinematicId === 'ch4_ascension_troll') {
        this.activeCinematic = new Chapter4AscensionScene('troll', onDone);
      } else if (cinematicId === 'ch5_livy_twist') {
        this.activeCinematic = new Ch5LivyTwistScene(onDone);
      } else if (cinematicId === 'ch6_heavens_shatter') {
        this.activeCinematic = new Ch6HeavensShatterScene(onDone);
      } else if (cinematicId === 'ch6_grand_finale') {
        this.activeCinematic = new Ch6GrandFinaleScene(onDone);
      } else {
        onDone();
        return;
      }

      this.mode = 'cinematic';
      this.activeCinematic.start();
    });
  }

  ownerPlayCinematic(cinematicId) {
    this.title.exit();
    this.endOverlay.classList.add('hidden');
    this.playCinematic(cinematicId);
  }

  startChapter2() {
    this._fadeTransition(() => {
      this.title.exit();
      this.world.hideWorldUI();
      this.endOverlay.classList.add('hidden');
      input.setGameplayContext(false);

      // Prepare Chapter 2 state cleanly & ensure ALL Chapter 1 bosses stay gone when backtracking!
      store.game.chapter = 2;
      store.markPreviousChapterBossesCleared(2);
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

      // Prepare Chapter 3 state cleanly & guarantee ALL Chapter 1 & 2 bosses stay gone if player backtracks!
      store.game.chapter = 3;
      store.markPreviousChapterBossesCleared(3);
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
            text: 'Storm’s rolling in fast, Rowan! Talk to {cyan}FLICK{/} right ahead (or Granny Wick) to unlock {magenta}LIVY{/}—then we’ll backtrack to the {gold}Toll Bridge{/} to recruit {cyan}Grumblegut{/} before marching into {magenta}THE SUNKEN CITADEL{/}!',
          },
        ]);
      }, 240);
    });
  }

  startChapter4() {
    this._fadeTransition(() => {
      this.title.exit();
      this.world.hideWorldUI();
      this.endOverlay.classList.add('hidden');
      input.setGameplayContext(false);

      // Prepare Chapter 4 state cleanly: ALL Ch 1-3 bosses cleared + full cocky squad (Pip, Livy, Grumblegut) ready!
      store.game.chapter = 4;
      store.markPreviousChapterBossesCleared(4);
      store.game.flags.ch4TragedySeen = false;
      store.game.flags.ch4SavedAlly = null;
      store.game.flags.ch4FallenAlly = null;
      if (!store.hasFriend('ff_pip')) {
        store.addFriend({ id: 'ff_pip', name: 'Pip', sprite: 'firefly_folk', portrait: 'firefly_folk', voice: 'firefly', atk: 10, moveName: 'Firefly Spark Burst', color: '#ffcf56' });
      }
      if (!store.hasFriend('ff_livy')) {
        store.addFriend({ id: 'ff_livy', name: 'Livy', sprite: 'livy', portrait: 'livy', voice: 'rowan', atk: 15, moveName: 'Twin-Blade Crimson Rush', color: '#ff2442' });
      }
      if (!store.hasFriend('ff_troll')) {
        store.addFriend({ id: 'ff_troll', name: 'Grumblegut', sprite: 'bridge_troll', portrait: 'bridge_troll', voice: 'troll', atk: 20, moveName: 'Titan Timber Smash', color: '#63e6a8' });
      }
      if ((store.game.player.gold || 0) < 120) {
        store.game.player.gold = 120;
      }

      this.mode = 'world';
      this.world.enterWorld('ch4_ashen_gate', 520, 610, true);
      setTimeout(() => {
        dialogue.say([
          {
            speaker: 'LIVY',
            portrait: 'livy',
            mood: 'smirk',
            voice: 'rowan',
            text: 'Chapter IV! We crushed the Root Queen and we’ve got an immortal god-guider plus a Bridge Troll! Walk straight up to that dark knight ahead—this’ll take ten seconds!',
          },
        ]);
      }, 240);
    });
  }

  startChapter5() {
    this._fadeTransition(() => {
      this.title.exit();
      this.world.hideWorldUI();
      this.endOverlay.classList.add('hidden');
      input.setGameplayContext(false);

      store.game.chapter = 5;
      store.markPreviousChapterBossesCleared(5);
      store.game.companion.joined = true;
      if (!store.game.flags.ch4SavedAlly) {
        store.game.flags.ch4SavedAlly = 'troll';
        store.game.flags.ch4FallenAlly = 'pip';
      }
      if (!store.hasFriend('ff_livy')) {
        store.addFriend({ id: 'ff_livy', name: 'Livy', sprite: 'livy', portrait: 'livy', voice: 'rowan', atk: 15, moveName: 'Twin-Blade Crimson Rush', color: '#ff2442' });
      }
      if (store.game.flags.ch4SavedAlly === 'troll' && !store.hasFriend('ff_troll')) {
        store.addFriend({ id: 'ff_troll', name: 'Grumblegut', sprite: 'bridge_troll', portrait: 'bridge_troll', voice: 'troll', atk: 20, moveName: 'Titan Timber Smash', color: '#63e6a8' });
      } else if (store.game.flags.ch4SavedAlly === 'pip' && !store.hasFriend('ff_pip')) {
        store.addFriend({ id: 'ff_pip', name: 'Pip', sprite: 'firefly_folk', portrait: 'firefly_folk', voice: 'firefly', atk: 10, moveName: 'Firefly Spark Burst', color: '#ffcf56' });
      }
      if (!store.hasFriend('ff_big_ribba')) {
        store.addFriend({ id: 'ff_big_ribba', name: 'Big Ribba', sprite: 'big_ribba', portrait: 'big_ribba', voice: 'troll', atk: 26, moveName: 'Colossal Bullfrog Body-Slam', color: '#63e6a8' });
      }
      if ((store.game.player.gold || 0) < 2500) {
        store.game.player.gold = 2500;
      }

      this.mode = 'world';
      this.world.enterWorld('ch5_eclipse_city', 1000, 1340, true);
      setTimeout(() => {
        dialogue.say([
          {
            speaker: 'MARLOWE',
            portrait: 'marlowe',
            mood: 'shocked',
            voice: 'marlowe',
            text: 'Welcome ABOVE the pitch-black clouds... {magenta}CHAPTER V: ECLIPSE CITY{/}!! A floating neon casino city built by {gold}Lord Chronos{/}?! Explore the Casino, Memory Archive & side missions before climbing the Clocktower!',
          },
        ]);
      }, 260);
    });
  }

  async startChapter6() {
    this.title.exit();
    this.world.hideWorldUI();
    this.endOverlay.classList.add('hidden');
    input.setGameplayContext(false);

    store.game.chapter = 6;
    store.markPreviousChapterBossesCleared(6);
    store.game.companion.joined = true;
    if (!store.game.flags.ch4SavedAlly) {
      store.game.flags.ch4SavedAlly = 'troll';
      store.game.flags.ch4FallenAlly = 'pip';
    }
    if (!store.hasFriend('ff_livy')) {
      store.addFriend({ id: 'ff_livy', name: 'Livy', sprite: 'livy', portrait: 'livy', voice: 'rowan', atk: 28, moveName: 'Awakened Starlight Twin-Slash', color: '#ffcf56' });
    }
    if (store.game.flags.ch4SavedAlly === 'troll' && !store.hasFriend('ff_troll')) {
      store.addFriend({ id: 'ff_troll', name: 'Grumblegut', sprite: 'bridge_troll', portrait: 'bridge_troll', voice: 'troll', atk: 20, moveName: 'Titan Timber Smash', color: '#63e6a8' });
    } else if (store.game.flags.ch4SavedAlly === 'pip' && !store.hasFriend('ff_pip')) {
      store.addFriend({ id: 'ff_pip', name: 'Pip', sprite: 'firefly_folk', portrait: 'firefly_folk', voice: 'firefly', atk: 10, moveName: 'Firefly Spark Burst', color: '#ffcf56' });
    }
    if (!store.hasFriend('ff_big_ribba')) {
      store.addFriend({ id: 'ff_big_ribba', name: 'Big Ribba', sprite: 'big_ribba', portrait: 'big_ribba', voice: 'troll', atk: 34, moveName: 'SUPER TITAN RIBBA METEOR-SLAM', color: '#63e6a8' });
    }
    ensureAngelicAllyJoined(store);

    await this.playCinematic('ch6_heavens_shatter', { skipRestore: true });
    this._fadeTransition(() => {
      this.title.exit();
      this.endOverlay.classList.add('hidden');
      this.mode = 'world';
      this.world.enterWorld('ch6_shattered_heavens', 1050, 1345, true);
    });
  }

  showChapterEnd({ chapter = 1, title, body }) {
    input.setGameplayContext(false);
    this.title.exit();
    this.world.hideWorldUI();
    if (chapter === 1) store.unlockChapter(2);
    if (chapter === 2) store.unlockChapter(3);
    if (chapter === 3) store.unlockChapter(4);
    if (chapter === 4) store.unlockChapter(5);
    if (chapter === 5) store.unlockChapter(6);

    const kickerLabel =
      chapter === 6
        ? 'WOODLANDS — THE END'
        : chapter === 5
        ? 'CHAPTER V COMPLETE'
        : chapter === 4
        ? 'CHAPTER IV COMPLETE'
        : chapter === 3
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
      ch3Btn.textContent = '▶ BEGIN CHAPTER III: LIVY & THE CITADEL';
      ch3Btn.addEventListener('click', () => {
        audio.playUiConfirm();
        this.endOverlay.classList.add('hidden');
        this.startChapter3();
      });
      actions.append(ch3Btn);
    } else if (chapter === 3) {
      const ch4Btn = document.createElement('button');
      ch4Btn.className = 'rpg-pill-btn primary';
      ch4Btn.textContent = '▶ BEGIN CHAPTER IV: THE FALLEN & FROG KINGDOM';
      ch4Btn.addEventListener('click', () => {
        audio.playUiConfirm();
        this.endOverlay.classList.add('hidden');
        this.startChapter4();
      });
      actions.append(ch4Btn);
    } else if (chapter === 4) {
      const ch5Btn = document.createElement('button');
      ch5Btn.className = 'rpg-pill-btn primary';
      ch5Btn.textContent = '🎰 BEGIN CHAPTER V: ECLIPSE CITY';
      ch5Btn.addEventListener('click', () => {
        audio.playUiConfirm();
        this.endOverlay.classList.add('hidden');
        this.startChapter5();
      });
      actions.append(ch5Btn);
    } else if (chapter === 5) {
      const ch6Btn = document.createElement('button');
      ch6Btn.className = 'rpg-pill-btn primary';
      ch6Btn.textContent = '☀️ BEGIN CHAPTER VI: THE SHATTERED HEAVENS';
      ch6Btn.addEventListener('click', () => {
        audio.playUiConfirm();
        this.endOverlay.classList.add('hidden');
        this.startChapter6();
      });
      actions.append(ch6Btn);
    } else if (chapter === 6) {
      const replayBtn = document.createElement('button');
      replayBtn.className = 'rpg-pill-btn primary';
      replayBtn.textContent = '👑 REPLAY GRAND FINALE & CREDITS';
      replayBtn.addEventListener('click', async () => {
        audio.playUiConfirm();
        this.endOverlay.classList.add('hidden');
        await this.playCinematic('ch6_grand_finale', { skipRestore: true });
        this.showChapterEnd({ chapter: 6, title, body });
      });
      actions.append(replayBtn);
    }

    if (chapter !== 6) {
      const keepBtn = document.createElement('button');
      keepBtn.className = 'rpg-pill-btn';
      keepBtn.textContent = 'KEEP EXPLORING';
      keepBtn.addEventListener('click', () => {
        audio.playUiConfirm();
        this.endOverlay.classList.add('hidden');
        input.setGameplayContext(true);
      });
      actions.append(keepBtn);
    }

    const titleBtn = document.createElement('button');
    titleBtn.className = 'rpg-pill-btn';
    titleBtn.textContent = 'RETURN TO TITLE';
    titleBtn.addEventListener('click', () => {
      audio.playUiConfirm();
      this.transitionToTitle();
    });

    actions.append(titleBtn);
    this.endOverlay.classList.remove('hidden');
  }

  _startLoop() {
    let lastTime = performance.now();

    const frame = (now) => {
      requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      try {
        // Hard invariant: Title Screen logo & overlay can NEVER appear over gameplay, battles, or cinematics!
        if (this.mode !== 'title' && this.title?.overlay && !this.title.overlay.classList.contains('hidden')) {
          this.title.exit();
        }

        // Update active scene
        if (this.mode === 'boot') {
          this.boot.update(dt);
        } else if (this.mode === 'title') {
          this.title.update(dt);
        } else if (this.mode === 'ch2_intro') {
          this.ch2Intro.update(dt);
        } else if (this.mode === 'ch3_intro') {
          this.ch3Intro.update(dt);
        } else if (this.mode === 'cinematic' && this.activeCinematic) {
          this.activeCinematic.update(dt);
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
        } else if (this.mode === 'cinematic' && this.activeCinematic) {
          this.activeCinematic.render(this.ctx, this.width, this.height);
        } else if (this.mode === 'world') {
          this.world.render(this.ctx, this.width, this.height);
        } else if (this.mode === 'battle') {
          this.battle.render(this.ctx, this.width, this.height);
        }

        this.ctx.restore();
      } catch (err) {
        console.error('[WOODLANDS FRAME ERROR]', err);
      }

      input.clearFrame();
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
