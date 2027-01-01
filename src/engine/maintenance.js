// ============================================================================
// WOODLANDS — Global & Owner Developer Maintenance / Pause Controller
// Checks remote ./maintenance.json (for ALL users) + local Owner toggle.
// When paused, non-Owners see "THE DEVELOPERS ARE WORKING ON THE GAME."
// Owners can always sign in via ★ OWNER (WOODLANDS) to test or unpause, and
// optionally link a GitHub token locally in their browser to push global
// pauses straight to ljbby60/woodlands in 1 tap!
// ============================================================================

import { audio } from './audio.js';
import { store } from './state.js';

const LOCAL_PAUSE_KEY = 'woodlands_maintenance_local_v1';
const GH_TOKEN_KEY = 'woodlands_owner_gh_token_v1';
const REPO_OWNER = 'ljbby60';
const REPO_NAME = 'woodlands';
const FILE_PATH = 'maintenance.json';

class MaintenanceController {
  constructor() {
    this.remotePaused = false;
    this.remoteTitle = 'THE DEVELOPERS ARE WORKING ON THE GAME.';
    this.remoteMessage =
      'WOODLANDS is temporarily paused for updates and maintenance. Please check back soon!';
    this.localPaused = this._readLocalPaused();
    this.previewingAsOwner = false;
    this.pollHandle = null;

    this.overlay = null;
    this.titleEl = null;
    this.msgEl = null;
    this.ownerBtn = null;
    this.onOpenOwnerCb = null;
  }

  init({ onOpenOwner } = {}) {
    this.onOpenOwnerCb = onOpenOwner || null;
    this.overlay = document.getElementById('maintenance-overlay');
    this.titleEl = document.getElementById('maintenance-title');
    this.msgEl = document.getElementById('maintenance-message');
    this.ownerBtn = document.getElementById('btn-maintenance-owner');

    if (this.ownerBtn) {
      this.ownerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        try {
          audio.unlock();
          audio.playUiConfirm();
        } catch {
          // Ignore audio unlock errors
        }
        if (this.onOpenOwnerCb) this.onOpenOwnerCb();
      });
    }

    this.syncUI();
    this.checkRemote();
    if (!this.pollHandle) {
      this.pollHandle = setInterval(() => this.checkRemote(), 20000);
    }
  }

  _readLocalPaused() {
    try {
      return localStorage.getItem(LOCAL_PAUSE_KEY) === 'true';
    } catch {
      return false;
    }
  }

  _writeLocalPaused(val) {
    this.localPaused = Boolean(val);
    try {
      if (this.localPaused) localStorage.setItem(LOCAL_PAUSE_KEY, 'true');
      else localStorage.removeItem(LOCAL_PAUSE_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  getGitHubToken() {
    try {
      return localStorage.getItem(GH_TOKEN_KEY) || '';
    } catch {
      return '';
    }
  }

  setGitHubToken(token) {
    const clean = (token || '').trim();
    try {
      if (clean) localStorage.setItem(GH_TOKEN_KEY, clean);
      else localStorage.removeItem(GH_TOKEN_KEY);
    } catch {
      // Ignore
    }
  }

  isPaused() {
    return Boolean(this.remotePaused || this.localPaused);
  }

  shouldBlockScreen() {
    if (!this.isPaused()) return false;
    if (store.owner.unlocked && !this.previewingAsOwner) return false;
    return true;
  }

  async checkRemote() {
    try {
      const resp = await fetch(`./${FILE_PATH}?t=${Date.now()}`, { cache: 'no-store' });
      if (!resp.ok) return;
      const data = await resp.json();
      this.remotePaused = Boolean(data && data.paused);
      if (data && data.title) this.remoteTitle = data.title;
      if (data && data.message) this.remoteMessage = data.message;
      this.syncUI();
    } catch {
      // Offline or local file fallback: ignore silently
    }
  }

  syncUI() {
    if (!this.overlay) return;
    if (this.titleEl) this.titleEl.textContent = this.remoteTitle;
    if (this.msgEl) this.msgEl.textContent = this.remoteMessage;

    const blocked = this.shouldBlockScreen();
    this.overlay.classList.toggle('hidden', !blocked);
    if (blocked) {
      try {
        audio.stopMusic(0.3);
      } catch {
        // Ignore if audio hasn't started yet
      }
    }
  }

  setPreviewAsOwner(val) {
    this.previewingAsOwner = Boolean(val);
    this.syncUI();
  }

  /**
   * Toggles maintenance pause.
   * Immediately updates local state AND, if an Owner GitHub token is linked in
   * this browser, commits maintenance.json to GitHub so ALL users globally are
   * paused or resumed automatically!
   */
  async setPaused(paused) {
    const next = Boolean(paused);
    this._writeLocalPaused(next);
    if (!next) {
      this.remotePaused = false;
      this.previewingAsOwner = false;
    }
    this.syncUI();

    const token = this.getGitHubToken();
    if (!token) {
      return {
        ok: true,
        globalSynced: false,
        paused: next,
      };
    }

    try {
      const apiUrl = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${FILE_PATH}`;
      const headers = {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      };

      let sha = null;
      const getResp = await fetch(`${apiUrl}?t=${Date.now()}`, { headers, cache: 'no-store' });
      if (getResp.ok) {
        const info = await getResp.json();
        sha = info.sha || null;
      }

      const payloadObj = {
        paused: next,
        title: 'THE DEVELOPERS ARE WORKING ON THE GAME.',
        message: 'WOODLANDS is temporarily paused for updates and maintenance. Please check back soon!',
        updatedAt: new Date().toISOString(),
      };
      const jsonStr = JSON.stringify(payloadObj, null, 2) + '\n';
      const contentB64 = btoa(unescape(encodeURIComponent(jsonStr)));

      const putBody = {
        message: next
          ? 'Maintenance: Pause game for all users'
          : 'Maintenance: Resume game for all users',
        content: contentB64,
        branch: 'main',
      };
      if (sha) putBody.sha = sha;

      const putResp = await fetch(apiUrl, {
        method: 'PUT',
        headers,
        body: JSON.stringify(putBody),
      });

      if (!putResp.ok) {
        return { ok: true, globalSynced: false, error: `HTTP ${putResp.status}`, paused: next };
      }

      this.remotePaused = next;
      this.syncUI();
      return { ok: true, globalSynced: true, paused: next };
    } catch (err) {
      return { ok: true, globalSynced: false, error: String(err), paused: next };
    }
  }
}

export const maintenance = new MaintenanceController();
