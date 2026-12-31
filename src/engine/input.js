// ============================================================================
// WOODLANDS — Unified Keyboard, Mouse & iPad Virtual Touch Input Manager
// ============================================================================

import { store } from './state.js';

class InputManager {
  constructor() {
    this.keys = new Set();
    this.justPressed = new Set();

    // Virtual joystick vector (-1..1)
    this.joyX = 0;
    this.joyY = 0;
    this.joyPointerId = null;
    this.joyCenter = { x: 0, y: 0 };
    this.joyMaxRadius = 46;

    // Virtual buttons held
    this.touchHeld = { a: false, b: false, menu: false };
    this.isTouchDevice =
      'ontouchstart' in window ||
      (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) ||
      window.matchMedia('(pointer: coarse)').matches;

    this.controlsEl = document.getElementById('touch-controls');
    this.joyZoneEl = document.getElementById('joystick-zone');
    this.joyBaseEl = document.getElementById('joystick-base');
    this.joyKnobEl = document.getElementById('joystick-knob');
    this.btnA = document.getElementById('touch-btn-a');
    this.btnB = document.getElementById('touch-btn-b');
    this.btnMenu = document.getElementById('touch-btn-menu');

    this.visibleContext = false; // True only during gameplay/battle

    this._bindKeyboard();
    this._bindTouchControls();
  }

  _bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code) &&
        document.activeElement?.tagName !== 'INPUT'
      ) {
        e.preventDefault();
      }
      if (!this.keys.has(code)) {
        this.justPressed.add(code);
      }
      this.keys.add(code);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.resetJoystick();
      this.touchHeld.a = false;
      this.touchHeld.b = false;
      this.touchHeld.menu = false;
    });
  }

  _bindTouchControls() {
    // Detect touch interaction dynamically (e.g. iPad with keyboard detached or hybrid laptops)
    window.addEventListener(
      'touchstart',
      () => {
        if (!this.isTouchDevice) {
          this.isTouchDevice = true;
          this.refreshTouchVisibility();
        }
      },
      { passive: true }
    );

    // Floating / responsive virtual joystick on bottom-left
    const updateStickFromPoint = (clientX, clientY) => {
      const dx = clientX - this.joyCenter.x;
      const dy = clientY - this.joyCenter.y;
      const dist = Math.hypot(dx, dy);
      const maxR = this.joyMaxRadius * store.settings.touchSize;
      const clamped = Math.min(dist, maxR);
      const angle = Math.atan2(dy, dx);
      const nx = dist > 4 ? (Math.cos(angle) * clamped) / maxR : 0;
      const ny = dist > 4 ? (Math.sin(angle) * clamped) / maxR : 0;
      this.joyX = nx;
      this.joyY = ny;
      const kx = Math.cos(angle) * clamped;
      const ky = Math.sin(angle) * clamped;
      this.joyKnobEl.style.transform = `translate(calc(-50% + ${kx}px), calc(-50% + ${ky}px))`;
    };

    this.joyZoneEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (this.joyPointerId !== null) return;
      this.joyPointerId = e.pointerId;
      this.joyZoneEl.setPointerCapture(e.pointerId);
      const rect = this.joyBaseEl.getBoundingClientRect();
      this.joyCenter = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
      this.joyMaxRadius = rect.width * 0.38;
      updateStickFromPoint(e.clientX, e.clientY);
    });

    this.joyZoneEl.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.joyPointerId) return;
      e.preventDefault();
      updateStickFromPoint(e.clientX, e.clientY);
    });

    const endStick = (e) => {
      if (e.pointerId !== this.joyPointerId) return;
      this.resetJoystick();
    };
    this.joyZoneEl.addEventListener('pointerup', endStick);
    this.joyZoneEl.addEventListener('pointercancel', endStick);

    // Tactile A / B / Menu buttons
    const bindBtn = (el, keyName, syntheticCode) => {
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        el.classList.add('pressed');
        this.touchHeld[keyName] = true;
        this.justPressed.add(syntheticCode);
      });
      const release = () => {
        el.classList.remove('pressed');
        this.touchHeld[keyName] = false;
      };
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
      el.addEventListener('pointerleave', release);
    };

    bindBtn(this.btnA, 'a', 'TouchA');
    bindBtn(this.btnB, 'b', 'TouchB');
    bindBtn(this.btnMenu, 'menu', 'TouchMenu');
  }

  resetJoystick() {
    this.joyPointerId = null;
    this.joyX = 0;
    this.joyY = 0;
    if (this.joyKnobEl) {
      this.joyKnobEl.style.transform = 'translate(-50%, -50%)';
    }
  }

  setGameplayContext(active) {
    this.visibleContext = active;
    this.refreshTouchVisibility();
    if (!active) {
      this.resetJoystick();
    }
  }

  refreshTouchVisibility() {
    const mode = store.settings.touchMode;
    const shouldShow =
      this.visibleContext &&
      (mode === 'always' || (mode === 'auto' && this.isTouchDevice));
    this.controlsEl.classList.toggle('hidden', !shouldShow);
    this.controlsEl.setAttribute('aria-hidden', shouldShow ? 'false' : 'true');
  }

  getMoveVector() {
    let x = this.joyX;
    let y = this.joyY;

    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) x -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) x += 1;
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) y -= 1;
    if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) y += 1;

    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    return { x, y };
  }

  isRunning() {
    return (
      this.keys.has('ShiftLeft') ||
      this.keys.has('ShiftRight') ||
      this.keys.has('KeyX') ||
      this.touchHeld.b
    );
  }

  consumeConfirm() {
    return this._consumeAny(['KeyZ', 'Enter', 'Space', 'TouchA']);
  }

  consumeCancel() {
    return this._consumeAny(['KeyX', 'Escape', 'Backspace', 'TouchB']);
  }

  consumeMenu() {
    return this._consumeAny(['KeyC', 'Escape', 'Tab', 'TouchMenu']);
  }

  consumeUp() {
    return this._consumeAny(['ArrowUp', 'KeyW']);
  }

  consumeDown() {
    return this._consumeAny(['ArrowDown', 'KeyS']);
  }

  consumeLeft() {
    return this._consumeAny(['ArrowLeft', 'KeyA']);
  }

  consumeRight() {
    return this._consumeAny(['ArrowRight', 'KeyD']);
  }

  _consumeAny(codes) {
    for (const c of codes) {
      if (this.justPressed.has(c)) {
        this.justPressed.delete(c);
        return true;
      }
    }
    return false;
  }

  clearFrame() {
    this.justPressed.clear();
  }
}

export const input = new InputManager();
