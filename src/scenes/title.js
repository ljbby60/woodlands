// ============================================================================
// WOODLANDS — Title Screen, Logo Reveal & Floating Neon Fireflies
// ============================================================================

import { audio } from '../engine/audio.js?v=20270101v17';
import { input } from '../engine/input.js';
import { store } from '../engine/state.js';
import { modals } from '../engine/ui_modals.js';
import { chapterGate } from '../engine/chapter_gate.js';

export class TitleScene {
  constructor({
    onNewGame,
    onLoadGame,
    onStartChapter2,
    onStartChapter3,
    onStartChapter4,
    onStartChapter5,
    onStartChapter6,
    onOpenOwner,
  }) {
    this.onNewGame = onNewGame;
    this.onLoadGame = onLoadGame;
    this.onStartChapter2 = onStartChapter2;
    this.onStartChapter3 = onStartChapter3;
    this.onStartChapter4 = onStartChapter4;
    this.onStartChapter5 = onStartChapter5;
    this.onStartChapter6 = onStartChapter6;
    this.onOpenOwner = onOpenOwner;

    this.overlay = document.getElementById('title-overlay');
    this.stageEl = document.getElementById('title-stage');
    this.logoWrap = document.getElementById('title-logo-wrap');
    this.menuEl = document.getElementById('title-menu');
    this.btnContinue = document.getElementById('btn-continue-game');
    this.btnContinueSub = document.getElementById('btn-continue-sub');
    this.btnCh2Sub = document.getElementById('btn-ch2-sub');
    this.btnCh3Sub = document.getElementById('btn-ch3-sub');
    this.btnCh4Sub = document.getElementById('btn-ch4-sub');
    this.btnCh5Sub = document.getElementById('btn-ch5-sub');
    this.btnCh6Sub = document.getElementById('btn-ch6-sub');
    this.btnLoad = document.getElementById('btn-load-game');
    this.btnLoadSub = document.getElementById('btn-load-sub');
    this.versionPicker = document.getElementById('title-version-picker');
    this.allButtons = Array.from(this.menuEl.querySelectorAll('.rpg-menu-btn'));
    this.buttons = [...this.allButtons];

    this.selectedIndex = 0;
    this.elapsed = 0;
    this.menuReady = false;
    this.active = false;

    this.fireflies = [];
    for (let i = 0; i < 65; i++) {
      this.fireflies.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.018,
        vy: -0.008 - Math.random() * 0.022,
        r: 1.4 + Math.random() * 2.8,
        color:
          i % 4 === 0
            ? '#ffcf56'
            : i % 4 === 1
            ? '#2cf4ff'
            : i % 4 === 2
            ? '#ff2ebd'
            : '#a56eff',
        phase: Math.random() * Math.PI * 2,
      });
    }

    this._bindMenuEvents();
    this._bindVersionPicker();
    window.addEventListener('resize', () => this.fitStage());
    window.addEventListener('orientationchange', () => setTimeout(() => this.fitStage(), 120));
    window.addEventListener('woodlands-content-mode-changed', () => this._syncVersionPicker());
  }

  _bindVersionPicker() {
    if (!this.versionPicker) return;
    this.versionPicker.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-mode]');
      if (!btn) return;
      e.stopPropagation();
      const mode = btn.dataset.mode === 'kids' ? 'kids' : 'adult';
      store.settings.contentMode = mode;
      store.saveSettings();
      this._syncVersionPicker();
      audio.playUiConfirm();
      modals.showSaveToast(
        mode === 'kids'
          ? '🌟 KIDS VERSION (CLEAN DIALOGUE) — SAVE PROGRESS KEPT'
          : '🔞 ADULT VERSION (UNCENSORED) — SAVE PROGRESS KEPT'
      );
    });
    this._syncVersionPicker();
  }

  _syncVersionPicker() {
    if (!this.versionPicker) return;
    const mode = store.settings.contentMode === 'kids' ? 'kids' : 'adult';
    this.versionPicker.querySelectorAll('button[data-mode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === mode);
    });
  }

  fitStage() {
    if (!this.stageEl || this.overlay.classList.contains('hidden')) return;
    // Reset scale to measure natural dimensions accurately
    this.stageEl.style.transform = 'scale(1)';
    const availW = window.innerWidth - 36;
    const availH = window.innerHeight - 64;
    const rect = this.stageEl.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const scale = Math.min(1, availW / rect.width, availH / rect.height);
      // Slight extra zoom-out cushion (0.94x max on very compact screens) so nothing ever touches screen edges
      const finalScale = scale < 1 ? Math.max(0.45, scale * 0.94) : 1;
      this.stageEl.style.transform = `scale(${finalScale.toFixed(3)})`;
    }
  }

  _bindMenuEvents() {
    this.allButtons.forEach((btn) => {
      btn.addEventListener('pointerenter', () => {
        if (!this.active || !this.menuReady || modals.isOpen() || chapterGate.isOpen()) return;
        const idx = this.buttons.indexOf(btn);
        if (idx !== -1 && this.selectedIndex !== idx) {
          this.selectedIndex = idx;
          this._syncSelection();
          audio.playUiMove();
        }
      });

      btn.addEventListener('click', () => {
        if (!this.active || !this.menuReady || modals.isOpen() || chapterGate.isOpen()) return;
        const idx = this.buttons.indexOf(btn);
        if (idx !== -1) {
          this.selectedIndex = idx;
          this._syncSelection();
          this._activateSelected();
        }
      });
    });
  }

  enter() {
    this.active = true;
    this.elapsed = 0;
    this.menuReady = false;
    this.selectedIndex = 0;

    input.setGameplayContext(false);
    this._syncVersionPicker();
    this._refreshLoadButton();
    this._syncSelection();

    this.logoWrap.classList.remove('revealed');
    this.menuEl.classList.add('hidden-menu');
    this.overlay.classList.remove('hidden');

    // Start eerie whimsical music-box + synth title soundtrack immediately
    audio.playTitleTheme();

    // Smoothly fade & scale in the game logo and auto-fit to viewport
    requestAnimationFrame(() => {
      if (!this.active) return;
      this.fitStage();
      requestAnimationFrame(() => {
        if (!this.active) return;
        this.logoWrap.classList.add('revealed');
        this.fitStage();
      });
    });
    setTimeout(() => {
      if (!this.active) return;
      this.fitStage();
    }, 350);
  }

  exit() {
    this.active = false;
    this.menuReady = false;
    if (this.logoWrap) this.logoWrap.classList.remove('revealed');
    if (this.menuEl) this.menuEl.classList.add('hidden-menu');
    this.overlay.classList.add('hidden');
  }

  _refreshLoadButton() {
    const recent = store.getMostRecentSave();
    const hasSave = Boolean(recent);
    this.btnContinue.classList.toggle('hidden', !hasSave);
    if (hasSave) {
      this.btnContinueSub.textContent = recent.entry.zoneName;
    }
    this.btnLoad.classList.toggle('muted-slot', !hasSave);
    this.btnLoadSub.textContent = hasSave ? 'SAVES READY' : 'NO SAVE DATA';

    if (this.btnCh2Sub) {
      const ch2Ok = store.isChapterUnlocked(2);
      this.btnCh2Sub.textContent = store.owner.unlocked ? '★ OWNER' : ch2Ok ? 'UNLOCKED' : '🔒 LOCKED';
    }
    if (this.btnCh3Sub) {
      const ch3Ok = store.isChapterUnlocked(3);
      this.btnCh3Sub.textContent = store.owner.unlocked ? '★ OWNER' : ch3Ok ? 'UNLOCKED' : '🔒 LOCKED';
    }
    if (this.btnCh4Sub) {
      const ch4Ok = store.isChapterUnlocked(4);
      this.btnCh4Sub.textContent = store.owner.unlocked ? '★ OWNER' : ch4Ok ? 'UNLOCKED' : '🔒 LOCKED';
    }
    if (this.btnCh5Sub) {
      const ch5Ok = store.isChapterUnlocked(5);
      this.btnCh5Sub.textContent = store.owner.unlocked ? '★ OWNER' : ch5Ok ? 'UNLOCKED' : '🔒 LOCKED';
    }
    if (this.btnCh6Sub) {
      const ch6Ok = store.isChapterUnlocked(6);
      this.btnCh6Sub.textContent = store.owner.unlocked ? '★ OWNER' : ch6Ok ? 'UNLOCKED' : '🔒 LOCKED';
    }

    this.buttons = this.allButtons.filter((b) => !b.classList.contains('hidden'));
    if (this.selectedIndex >= this.buttons.length) this.selectedIndex = 0;
    this.fitStage();
  }

  _syncSelection() {
    this.allButtons.forEach((btn) => btn.classList.remove('selected'));
    if (this.buttons[this.selectedIndex]) {
      this.buttons[this.selectedIndex].classList.add('selected');
    }
  }

  _activateSelected() {
    const action = this.buttons[this.selectedIndex]?.dataset.action;
    if (action === 'continue') {
      if (store.loadMostRecent()) {
        audio.playUiConfirm();
        this.exit();
        this.onLoadGame();
      }
    } else if (action === 'new-game') {
      audio.playUiConfirm();
      this.exit();
      this.onNewGame();
    } else if (action === 'chapter2') {
      if (store.isChapterUnlocked(2)) {
        audio.playUiConfirm();
        this.exit();
        if (this.onStartChapter2) this.onStartChapter2();
      } else {
        audio.playUiCancel();
        chapterGate.openForChapter(2, () => {
          this._refreshLoadButton();
          this.exit();
          if (this.onStartChapter2) this.onStartChapter2();
        });
      }
    } else if (action === 'chapter3') {
      if (store.isChapterUnlocked(3)) {
        audio.playUiConfirm();
        this.exit();
        if (this.onStartChapter3) this.onStartChapter3();
      } else {
        audio.playUiCancel();
        chapterGate.openForChapter(3, () => {
          this._refreshLoadButton();
          this.exit();
          if (this.onStartChapter3) this.onStartChapter3();
        });
      }
    } else if (action === 'chapter4') {
      if (store.isChapterUnlocked(4)) {
        audio.playUiConfirm();
        this.exit();
        if (this.onStartChapter4) this.onStartChapter4();
      } else {
        audio.playUiCancel();
        chapterGate.openForChapter(4, () => {
          this._refreshLoadButton();
          this.exit();
          if (this.onStartChapter4) this.onStartChapter4();
        });
      }
    } else if (action === 'chapter5') {
      if (store.isChapterUnlocked(5)) {
        audio.playUiConfirm();
        this.exit();
        if (this.onStartChapter5) this.onStartChapter5();
      } else {
        audio.playUiCancel();
        chapterGate.openForChapter(5, () => {
          this._refreshLoadButton();
          this.exit();
          if (this.onStartChapter5) this.onStartChapter5();
        });
      }
    } else if (action === 'chapter6') {
      if (store.isChapterUnlocked(6)) {
        audio.playUiConfirm();
        this.exit();
        if (this.onStartChapter6) this.onStartChapter6();
      } else {
        audio.playUiCancel();
        chapterGate.openForChapter(6, () => {
          this._refreshLoadButton();
          this.exit();
          if (this.onStartChapter6) this.onStartChapter6();
        });
      }
    } else if (action === 'load-game') {
      if (!store.hasAnySave()) {
        audio.playUiCancel();
      } else {
        audio.playUiConfirm();
      }
      modals.openSaveSlots({
        mode: 'load',
        onSelect: (slotIdx) => {
          const ok = slotIdx === 'auto' ? store.loadAutoSave() : store.loadFromSlot(slotIdx);
          if (ok) {
            this.exit();
            this.onLoadGame();
          }
        },
        onClose: () => {
          this._refreshLoadButton();
          this._syncSelection();
        },
      });
    } else if (action === 'settings') {
      audio.playUiConfirm();
      modals.openSettings();
    } else if (action === 'owner') {
      audio.playUiConfirm();
      if (this.onOpenOwner) this.onOpenOwner();
    }
  }

  update(dt) {
    if (!this.active) return;
    this.elapsed += dt;

    // Reveal main menu after logo settles (~1.9s)
    if (!this.menuReady && this.elapsed >= 1.9) {
      this.menuReady = true;
      this.menuEl.classList.remove('hidden-menu');
    }

    // Drift neon fireflies across pitch-black canvas
    for (const f of this.fireflies) {
      f.x += f.vx * dt + Math.sin(this.elapsed * 1.1 + f.phase) * 0.008 * dt;
      f.y += f.vy * dt;
      if (f.y < -0.05) {
        f.y = 1.05;
        f.x = Math.random();
      }
      if (f.x < -0.05) f.x = 1.05;
      if (f.x > 1.05) f.x = -0.05;
    }

    // Keyboard / Touch A/B menu navigation
    if (this.menuReady && !modals.isOpen() && !chapterGate.isOpen()) {
      if (input.consumeUp()) {
        this.selectedIndex = (this.selectedIndex + this.buttons.length - 1) % this.buttons.length;
        this._syncSelection();
        audio.playUiMove();
      } else if (input.consumeDown()) {
        this.selectedIndex = (this.selectedIndex + 1) % this.buttons.length;
        this._syncSelection();
        audio.playUiMove();
      } else if (input.consumeConfirm()) {
        this._activateSelected();
      }
    }
  }

  render(ctx, w, h) {
    // Pure pitch-black void background
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    // Subtle glowing radial forest floor mist at the bottom edge
    const mist = ctx.createRadialGradient(w * 0.5, h * 1.05, 10, w * 0.5, h * 1.05, Math.max(w, h) * 0.55);
    mist.addColorStop(0, 'rgba(20, 48, 62, 0.24)');
    mist.addColorStop(0.5, 'rgba(30, 12, 42, 0.12)');
    mist.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, 0, w, h);

    // Floating neon fireflies & bioluminescent spores
    const fadeIn = Math.min(1, this.elapsed / 2.2);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const f of this.fireflies) {
      const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.elapsed * 2.4 + f.phase));
      ctx.globalAlpha = fadeIn * pulse * 0.85;
      ctx.fillStyle = f.color;
      ctx.shadowColor = f.color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(f.x * w, f.y * h, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
