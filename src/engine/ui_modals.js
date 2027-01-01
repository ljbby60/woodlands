// ============================================================================
// WOODLANDS — Shared Settings & Save-Slot Modals (Title & In-Game)
// ============================================================================

import { store, formatPlayTime } from './state.js';
import { audio } from './audio.js?v=20270101v16';
import { input } from './input.js';

export class UIModals {
  constructor() {
    // Settings DOM
    this.settingsModal = document.getElementById('settings-modal');
    this.musicSlider = document.getElementById('set-music');
    this.sfxSlider = document.getElementById('set-sfx');
    this.valMusic = document.getElementById('val-music');
    this.valSfx = document.getElementById('val-sfx');
    this.textSpeedWrap = document.getElementById('set-text-speed');
    this.touchModeWrap = document.getElementById('set-touch-mode');
    this.touchSizeSlider = document.getElementById('set-touch-size');
    this.touchOpacitySlider = document.getElementById('set-touch-opacity');
    this.valTouchSize = document.getElementById('val-touch-size');
    this.valTouchOpacity = document.getElementById('val-touch-opacity');

    // Saves DOM
    this.savesModal = document.getElementById('saves-modal');
    this.savesTitle = document.getElementById('saves-modal-title');
    this.savesList = document.getElementById('saves-list');

    this.onCloseSettings = null;
    this.onCloseSaves = null;

    this._bindSettings();
    this._bindSavesClose();
  }

  isOpen() {
    const ownerPass = document.getElementById('owner-pass-modal');
    const ownerPanel = document.getElementById('owner-panel-modal');
    const gatePass = document.getElementById('gate-pass-modal');
    return (
      !this.settingsModal.classList.contains('hidden') ||
      !this.savesModal.classList.contains('hidden') ||
      (ownerPass && !ownerPass.classList.contains('hidden')) ||
      (ownerPanel && !ownerPanel.classList.contains('hidden')) ||
      (gatePass && !gatePass.classList.contains('hidden'))
    );
  }

  /**
   * Opens the sleek Royal Castle Gate Password prompt and resolves to true if matched, false if cancelled.
   */
  promptPassword({
    title = '🏰 ROYAL CASTLE GATE',
    hint = 'Enter the secret password.',
    expected = 'LIVY',
    errorText = 'WRONG PASSWORD — ASK THE TRAVELERS FOR A HINT!',
  } = {}) {
    return new Promise((resolve) => {
      const modal = document.getElementById('gate-pass-modal');
      const titleEl = document.getElementById('gate-pass-title');
      const hintEl = document.getElementById('gate-pass-hint');
      const inputEl = document.getElementById('gate-pass-input');
      const errEl = document.getElementById('gate-pass-error');
      const btnSubmit = document.getElementById('btn-gate-pass-submit');
      const btnCancel = document.getElementById('btn-gate-pass-cancel');
      const btnClose = document.getElementById('btn-close-gate-pass');
      if (!modal || !inputEl) {
        resolve(false);
        return;
      }

      titleEl.textContent = title;
      hintEl.textContent = hint;
      errEl.textContent = errorText;
      errEl.classList.add('hidden');
      inputEl.value = '';
      modal.classList.remove('hidden');

      const cleanup = () => {
        btnSubmit.removeEventListener('click', onSubmit);
        btnCancel.removeEventListener('click', onCancel);
        btnClose.removeEventListener('click', onCancel);
        inputEl.removeEventListener('keydown', onKey);
        inputEl.blur();
        input.keys.clear();
        input.justPressed.clear();
        modal.classList.add('hidden');
      };

      const onCancel = () => {
        audio.playUiCancel();
        cleanup();
        resolve(false);
      };

      const onSubmit = () => {
        const val = (inputEl.value || '').trim().toUpperCase();
        if (val === expected.trim().toUpperCase()) {
          audio.playSaveChime();
          cleanup();
          resolve(true);
        } else {
          audio.playUiCancel();
          errEl.classList.remove('hidden');
          inputEl.select();
        }
      };

      const onKey = (e) => {
        e.stopPropagation();
        if (e.key === 'Enter') {
          e.preventDefault();
          onSubmit();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          onCancel();
        }
      };

      btnSubmit.addEventListener('click', onSubmit);
      btnCancel.addEventListener('click', onCancel);
      btnClose.addEventListener('click', onCancel);
      inputEl.addEventListener('keydown', onKey);

      setTimeout(() => inputEl.focus(), 60);
    });
  }

  _bindSettings() {
    const syncUI = () => {
      const s = store.settings;
      this.musicSlider.value = Math.round(s.musicVolume * 100);
      this.valMusic.textContent = `${Math.round(s.musicVolume * 100)}%`;
      this.sfxSlider.value = Math.round(s.sfxVolume * 100);
      this.valSfx.textContent = `${Math.round(s.sfxVolume * 100)}%`;

      this.touchSizeSlider.value = Math.round(s.touchSize * 100);
      this.valTouchSize.textContent = `${Math.round(s.touchSize * 100)}%`;
      this.touchOpacitySlider.value = Math.round(s.touchOpacity * 100);
      this.valTouchOpacity.textContent = `${Math.round(s.touchOpacity * 100)}%`;

      this.textSpeedWrap.querySelectorAll('button').forEach((b) => {
        b.classList.toggle('active', b.dataset.val === s.textSpeed);
      });
      this.touchModeWrap.querySelectorAll('button').forEach((b) => {
        b.classList.toggle('active', b.dataset.val === s.touchMode);
      });
      const contentWrap = document.getElementById('set-content-mode');
      if (contentWrap) {
        contentWrap.querySelectorAll('button').forEach((b) => {
          b.classList.toggle('active', b.dataset.val === (s.contentMode || 'adult'));
        });
      }
    };
    this._syncSettingsUI = syncUI;

    const contentWrap = document.getElementById('set-content-mode');
    if (contentWrap) {
      contentWrap.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-val]');
        if (!btn) return;
        store.settings.contentMode = btn.dataset.val;
        store.saveSettings();
        syncUI();
        audio.playUiConfirm();
        this.showSaveToast(
          btn.dataset.val === 'kids'
            ? '🌟 KIDS VERSION (CLEAN DIALOGUE) — PROGRESS KEPT'
            : '🔞 ADULT VERSION (UNCENSORED) — PROGRESS KEPT'
        );
        window.dispatchEvent(new CustomEvent('woodlands-content-mode-changed'));
      });
    }

    this.musicSlider.addEventListener('input', () => {
      store.settings.musicVolume = Number(this.musicSlider.value) / 100;
      this.valMusic.textContent = `${this.musicSlider.value}%`;
      audio.applyVolumes();
      store.saveSettings();
    });

    this.sfxSlider.addEventListener('input', () => {
      store.settings.sfxVolume = Number(this.sfxSlider.value) / 100;
      this.valSfx.textContent = `${this.sfxSlider.value}%`;
      audio.applyVolumes();
      store.saveSettings();
    });

    this.sfxSlider.addEventListener('change', () => {
      audio.playUiMove();
    });

    this.textSpeedWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-val]');
      if (!btn) return;
      store.settings.textSpeed = btn.dataset.val;
      store.saveSettings();
      syncUI();
      audio.playUiMove();
    });

    this.touchModeWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-val]');
      if (!btn) return;
      store.settings.touchMode = btn.dataset.val;
      store.saveSettings();
      input.refreshTouchVisibility();
      syncUI();
      audio.playUiMove();
    });

    this.touchSizeSlider.addEventListener('input', () => {
      store.settings.touchSize = Number(this.touchSizeSlider.value) / 100;
      this.valTouchSize.textContent = `${this.touchSizeSlider.value}%`;
      store.saveSettings();
    });

    this.touchOpacitySlider.addEventListener('input', () => {
      store.settings.touchOpacity = Number(this.touchOpacitySlider.value) / 100;
      this.valTouchOpacity.textContent = `${this.touchOpacitySlider.value}%`;
      store.saveSettings();
    });

    document.getElementById('btn-fullscreen').addEventListener('click', () => {
      audio.playUiConfirm();
      if (!document.fullscreenElement) {
        const el = document.documentElement;
        if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      } else {
        if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      }
    });

    const close = () => {
      audio.playUiCancel();
      this.settingsModal.classList.add('hidden');
      if (this.onCloseSettings) this.onCloseSettings();
    };
    document.getElementById('btn-close-settings').addEventListener('click', close);
    document.getElementById('btn-settings-done').addEventListener('click', close);
  }

  openSettings(onClose = null) {
    this.onCloseSettings = onClose;
    this._syncSettingsUI();
    this.settingsModal.classList.remove('hidden');
  }

  _bindSavesClose() {
    const close = () => {
      audio.playUiCancel();
      this.savesModal.classList.add('hidden');
      if (this.onCloseSaves) this.onCloseSaves();
    };
    document.getElementById('btn-close-saves').addEventListener('click', close);
    document.getElementById('btn-saves-back').addEventListener('click', close);
  }

  showSaveToast(label = '✦ GAME SAVED') {
    const el = document.getElementById('save-toast');
    if (!el) return;
    el.textContent = label;
    el.classList.remove('hidden');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      el.classList.add('hidden');
    }, 2000);
  }

  openSaveSlots({ mode = 'load', zoneName = 'THE WOODLANDS', onSelect, onClose }) {
    this.onCloseSaves = onClose || null;
    this.savesTitle.textContent = mode === 'save' ? 'SAVE GAME' : 'LOAD GAME';
    this._renderSlots(mode, zoneName, onSelect);
    this.savesModal.classList.remove('hidden');
  }

  _renderSlots(mode, zoneName, onSelect) {
    const saves = store.getAllSaves();
    const auto = store.getAutoSave();
    this.savesList.innerHTML = '';

    // Show Auto-Save card at top when in Load mode
    if (mode === 'load' && auto) {
      const card = document.createElement('div');
      card.className = 'save-slot-card';
      card.style.borderColor = 'rgba(44, 244, 255, 0.5)';

      const dt = new Date(auto.savedAt);
      const stamp = isNaN(dt.getTime())
        ? ''
        : `${dt.toLocaleDateString()} ${dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      const meta = document.createElement('div');
      meta.className = 'save-slot-meta';
      meta.innerHTML = `
        <h4 style="color:var(--cyan)">AUTO-SAVE — ${auto.zoneName}</h4>
        <p>CH.${auto.chapter} · LV ${auto.lv} · HP ${auto.hp}/${auto.maxHp} · TIME ${formatPlayTime(auto.playTimeSeconds)}</p>
        <p style="opacity:.65;margin-top:2px;">${stamp}</p>
      `;

      const actions = document.createElement('div');
      actions.className = 'save-slot-actions';
      const loadBtn = document.createElement('button');
      loadBtn.className = 'rpg-pill-btn primary';
      loadBtn.textContent = 'LOAD';
      loadBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        audio.playUiConfirm();
        this.savesModal.classList.add('hidden');
        if (onSelect) onSelect('auto');
      });
      actions.appendChild(loadBtn);
      card.append(meta, actions);
      card.addEventListener('click', () => {
        audio.playUiConfirm();
        this.savesModal.classList.add('hidden');
        if (onSelect) onSelect('auto');
      });
      this.savesList.appendChild(card);
    }

    saves.forEach((slot, idx) => {
      const card = document.createElement('div');
      card.className = 'save-slot-card';

      const meta = document.createElement('div');
      meta.className = 'save-slot-meta';

      if (slot) {
        const dt = new Date(slot.savedAt);
        const stamp = isNaN(dt.getTime())
          ? ''
          : `${dt.toLocaleDateString()} ${dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
        meta.innerHTML = `
          <h4>SLOT ${idx + 1} — ${slot.zoneName}</h4>
          <p>CH.${slot.chapter} · LV ${slot.lv} · HP ${slot.hp}/${slot.maxHp} · TIME ${formatPlayTime(slot.playTimeSeconds)}</p>
          <p style="opacity:.65;margin-top:2px;">${stamp}</p>
        `;
      } else {
        meta.innerHTML = `
          <h4 style="color:var(--text-muted)">SLOT ${idx + 1} — EMPTY</h4>
          <p>${mode === 'save' ? 'Tap to record your progress here.' : 'No save data in this slot.'}</p>
        `;
      }

      const actions = document.createElement('div');
      actions.className = 'save-slot-actions';

      const doSave = () => {
        const ok = store.saveToSlot(idx, zoneName);
        if (ok) {
          audio.playSaveChime();
          this.showSaveToast(`✦ SAVED TO SLOT ${idx + 1}`);
        } else {
          audio.playUiCancel();
          this.showSaveToast('⚠ STORAGE UNAVAILABLE');
        }
        this._renderSlots(mode, zoneName, onSelect);
        if (onSelect) onSelect(idx);
      };

      if (mode === 'save') {
        const saveBtn = document.createElement('button');
        saveBtn.className = 'rpg-pill-btn primary';
        saveBtn.textContent = slot ? 'OVERWRITE' : 'SAVE';
        saveBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          doSave();
        });
        actions.appendChild(saveBtn);
      } else if (slot) {
        const loadBtn = document.createElement('button');
        loadBtn.className = 'rpg-pill-btn primary';
        loadBtn.textContent = 'LOAD';
        loadBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          audio.playUiConfirm();
          this.savesModal.classList.add('hidden');
          if (onSelect) onSelect(idx);
        });
        const delBtn = document.createElement('button');
        delBtn.className = 'rpg-pill-btn danger';
        delBtn.textContent = 'DEL';
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          audio.playUiCancel();
          store.deleteSlot(idx);
          this._renderSlots(mode, zoneName, onSelect);
        });
        actions.appendChild(loadBtn);
        actions.appendChild(delBtn);
      }

      card.appendChild(meta);
      card.appendChild(actions);

      card.addEventListener('click', () => {
        if (mode === 'save') {
          doSave();
        } else if (slot) {
          audio.playUiConfirm();
          this.savesModal.classList.add('hidden');
          if (onSelect) onSelect(idx);
        } else {
          audio.playUiCancel();
        }
      });

      this.savesList.appendChild(card);
    });
  }
}

export const modals = new UIModals();
