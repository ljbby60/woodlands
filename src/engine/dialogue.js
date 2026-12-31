// ============================================================================
// WOODLANDS — Dialogue System (Animated Portraits, Rich Markup & Choices)
// ============================================================================

import { audio } from './audio.js';
import { input } from './input.js';
import { store, TEXT_SPEED_CPS } from './state.js';

// Parses markup like: "What the {red}{shake}fuck{/} is that {cyan}lantern{/}?"
function parseRichTokens(text) {
  const tokens = [];
  const styleStack = [];
  let i = 0;

  const currentStyle = () => ({
    color: [...styleStack].reverse().find((s) => ['red', 'cyan', 'gold', 'magenta', 'violet'].includes(s)) || null,
    shake: styleStack.includes('shake'),
    wave: styleStack.includes('wave'),
  });

  while (i < text.length) {
    if (text[i] === '{') {
      const close = text.indexOf('}', i);
      if (close !== -1) {
        const tag = text.slice(i + 1, close).trim().toLowerCase();
        if (tag === '/') {
          styleStack.length = 0;
        } else if (tag.startsWith('pause:')) {
          const ms = parseInt(tag.split(':')[1], 10) || 250;
          tokens.push({ type: 'pause', ms });
        } else {
          styleStack.push(tag);
        }
        i = close + 1;
        continue;
      }
    }
    tokens.push({ type: 'char', ch: text[i], style: currentStyle() });
    i++;
  }
  return tokens;
}

class DialogueManager {
  constructor() {
    this.layerEl = document.getElementById('dialogue-layer');
    this.boxEl = document.getElementById('dialogue-box');
    this.portraitWrap = document.getElementById('dialogue-portrait-wrap');
    this.portraitCanvas = document.getElementById('dialogue-portrait');
    this.pCtx = this.portraitCanvas.getContext('2d');
    this.speakerEl = document.getElementById('dialogue-speaker');
    this.textEl = document.getElementById('dialogue-text');
    this.choicesEl = document.getElementById('dialogue-choices');
    this.advanceEl = document.getElementById('dialogue-advance');

    this.active = false;
    this.queue = [];
    this.currentLine = null;
    this.tokens = [];
    this.visibleCount = 0;
    this.charAccumulator = 0;
    this.pauseTimer = 0;
    this.finishedTyping = false;
    this.talkingPulse = 0;
    this.animTime = 0;
    this.selectedChoice = 0;
    this.resolveCurrent = null;
    this.choiceResult = null;

    // Direct tap anywhere on dialogue overlay speeds up or advances
    this.layerEl.addEventListener('pointerdown', (e) => {
      if (!this.active) return;
      if (e.target.closest('.dialogue-choice-btn')) return;
      e.preventDefault();
      this.handleAdvanceInput();
    });
  }

  isActive() {
    return this.active;
  }

  /**
   * Plays an array of dialogue lines sequentially.
   * Each line: { speaker, portrait, mood, voice, text, choices?: [{label, value, onSelect?}] }
   * Returns the selected choice value of the last line that had choices (if any).
   */
  say(lines) {
    const arr = Array.isArray(lines) ? lines : [lines];
    return new Promise((resolve) => {
      this.queue = [...arr];
      this.choiceResult = null;
      this.resolveCurrent = resolve;
      this.active = true;
      this.layerEl.classList.remove('hidden');
      this._nextLine();
    });
  }

  _nextLine() {
    if (this.queue.length === 0) {
      this.active = false;
      this.currentLine = null;
      this.layerEl.classList.add('hidden');
      const res = this.resolveCurrent;
      this.resolveCurrent = null;
      if (res) res(this.choiceResult);
      return;
    }

    this.currentLine = this.queue.shift();
    this.tokens = parseRichTokens(this.currentLine.text || '');
    this.visibleCount = 0;
    this.charAccumulator = 0;
    this.pauseTimer = 0;
    this.finishedTyping = false;
    this.selectedChoice = 0;

    // Speaker & Portrait setup
    if (this.currentLine.speaker) {
      this.speakerEl.textContent = this.currentLine.speaker;
      this.speakerEl.style.display = 'block';
    } else {
      this.speakerEl.textContent = '';
      this.speakerEl.style.display = 'none';
    }

    const hasPortrait = Boolean(this.currentLine.portrait);
    this.portraitWrap.classList.toggle('no-portrait', !hasPortrait);
    this.choicesEl.classList.add('hidden');
    this.choicesEl.innerHTML = '';
    this.advanceEl.style.display = 'none';
    this.textEl.innerHTML = '';

    if (store.settings.textSpeed === 'instant') {
      this._revealAll();
    }
  }

  _revealAll() {
    this.visibleCount = this.tokens.length;
    this.finishedTyping = true;
    this._renderTextDOM();
    this._showPostTypingControls();
  }

  _showPostTypingControls() {
    const choices = this.currentLine?.choices;
    if (choices && choices.length > 0) {
      this.advanceEl.style.display = 'none';
      this.choicesEl.innerHTML = '';
      choices.forEach((ch, idx) => {
        const btn = document.createElement('button');
        btn.className = `dialogue-choice-btn${idx === 0 ? ' selected' : ''}`;
        btn.innerHTML = `<span>◆</span><span>${ch.label}</span>`;
        btn.addEventListener('pointerdown', (e) => {
          e.stopPropagation();
        });
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this._pickChoice(idx);
        });
        this.choicesEl.appendChild(btn);
      });
      this.choicesEl.classList.remove('hidden');
    } else {
      this.advanceEl.style.display = 'block';
    }
  }

  _pickChoice(idx) {
    const choices = this.currentLine?.choices;
    if (!choices || !choices[idx]) return;
    audio.playUiConfirm();
    const chosen = choices[idx];
    this.choiceResult = chosen.value ?? chosen.label;
    if (chosen.onSelect) chosen.onSelect(this.choiceResult);
    if (chosen.branch && Array.isArray(chosen.branch)) {
      // Prepend branch lines immediately before remaining queue
      this.queue = [...chosen.branch, ...this.queue];
    }
    this._nextLine();
  }

  handleAdvanceInput() {
    if (!this.active || !this.currentLine) return;
    if (!this.finishedTyping) {
      this._revealAll();
      return;
    }
    if (this.currentLine.choices && this.currentLine.choices.length > 0) {
      this._pickChoice(this.selectedChoice);
    } else {
      audio.playUiMove();
      this._nextLine();
    }
  }

  update(dt) {
    if (!this.active || !this.currentLine) return;
    this.animTime += dt;
    this.talkingPulse = Math.max(0, this.talkingPulse - dt * 8);

    // Keyboard & Touch A/B handling
    if (this.finishedTyping && this.currentLine.choices?.length) {
      const len = this.currentLine.choices.length;
      if (input.consumeLeft() || input.consumeUp()) {
        this.selectedChoice = (this.selectedChoice + len - 1) % len;
        this._syncChoiceHighlight();
        audio.playUiMove();
      } else if (input.consumeRight() || input.consumeDown()) {
        this.selectedChoice = (this.selectedChoice + 1) % len;
        this._syncChoiceHighlight();
        audio.playUiMove();
      } else if (input.consumeConfirm()) {
        this._pickChoice(this.selectedChoice);
      }
    } else {
      if (input.consumeConfirm()) {
        this.handleAdvanceInput();
      } else if (input.consumeCancel() && !this.finishedTyping) {
        this._revealAll();
      }
    }

    // Typewriter progression
    if (!this.finishedTyping) {
      if (this.pauseTimer > 0) {
        this.pauseTimer -= dt * 1000;
      } else {
        const cps = TEXT_SPEED_CPS[store.settings.textSpeed] || 48;
        this.charAccumulator += dt * cps;
        let advanced = false;

        while (this.charAccumulator >= 1 && this.visibleCount < this.tokens.length) {
          this.charAccumulator -= 1;
          const tok = this.tokens[this.visibleCount];
          this.visibleCount++;
          advanced = true;

          if (tok.type === 'pause') {
            this.pauseTimer = tok.ms;
            break;
          }
          if (tok.type === 'char' && tok.ch.trim() !== '') {
            this.talkingPulse = 1;
            if (this.visibleCount % 2 === 1) {
              audio.playVoiceBlip(this.currentLine.voice || 'narrator');
            }
            if (['.', '!', '?'].includes(tok.ch)) {
              this.pauseTimer = 110;
              break;
            }
          }
        }

        if (advanced) {
          this._renderTextDOM();
        }
        if (this.visibleCount >= this.tokens.length) {
          this.finishedTyping = true;
          this._showPostTypingControls();
        }
      }
    }

    if (this.currentLine?.portrait) {
      this._renderPortrait(this.currentLine.portrait, this.currentLine.mood || 'neutral');
    }
  }

  _syncChoiceHighlight() {
    const btns = this.choicesEl.querySelectorAll('.dialogue-choice-btn');
    btns.forEach((b, i) => b.classList.toggle('selected', i === this.selectedChoice));
  }

  _renderTextDOM() {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < this.visibleCount; i++) {
      const tok = this.tokens[i];
      if (tok.type !== 'char') continue;
      if (tok.style.color || tok.style.shake || tok.style.wave) {
        const span = document.createElement('span');
        const cls = [];
        if (tok.style.color) cls.push(`dlg-${tok.style.color}`);
        if (tok.style.shake) cls.push('dlg-shake');
        if (tok.style.wave) cls.push('dlg-wave');
        span.className = cls.join(' ');
        if (tok.style.wave) span.style.animationDelay = `${(i % 8) * 0.08}s`;
        span.textContent = tok.ch;
        frag.appendChild(span);
      } else {
        frag.appendChild(document.createTextNode(tok.ch));
      }
    }
    this.textEl.innerHTML = '';
    this.textEl.appendChild(frag);
  }

  // ==========================================================================
  // PROCEDURAL ANIMATED CHARACTER PORTRAITS (Void & Vibrance Style)
  // ==========================================================================
  _renderPortrait(who, mood) {
    const ctx = this.pCtx;
    const w = 128;
    const h = 128;
    const t = this.animTime;
    const talkOpen = this.talkingPulse > 0.25 ? 1 : 0;

    ctx.fillStyle = '#030408';
    ctx.fillRect(0, 0, w, h);

    // Subtle mood rim light
    const rimColor =
      mood === 'bloody' || mood === 'angry'
        ? 'rgba(230, 25, 56, 0.35)'
        : who === 'marlowe'
        ? 'rgba(255, 207, 86, 0.25)'
        : who === 'vex'
        ? 'rgba(255, 46, 189, 0.28)'
        : who === 'warden'
        ? 'rgba(255, 36, 66, 0.34)'
        : 'rgba(44, 244, 255, 0.22)';
    const rg = ctx.createRadialGradient(64, 68, 12, 64, 68, 66);
    rg.addColorStop(0, rimColor);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);

    const bob = Math.sin(t * 3.1) * 1.6;
    ctx.save();
    ctx.translate(0, bob);

    if (who === 'rowan') {
      // Hooded traveler with tousled hair, cyan scarf, sharp haunted eyes
      ctx.fillStyle = '#111622';
      ctx.beginPath();
      ctx.arc(64, 72, 36, Math.PI, 0);
      ctx.lineTo(106, 128);
      ctx.lineTo(22, 128);
      ctx.closePath();
      ctx.fill();

      // Cyan frayed scarf
      ctx.fillStyle = '#16879c';
      ctx.fillRect(36, 92, 56, 18);
      ctx.fillStyle = '#2cf4ff';
      ctx.fillRect(42, 95, 44, 4);

      // Face
      ctx.fillStyle = '#dfe5f2';
      ctx.beginPath();
      ctx.ellipse(64, 64, 23, 27, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tousled dark bangs
      ctx.fillStyle = '#0a0d14';
      ctx.beginPath();
      ctx.moveTo(38, 58);
      ctx.lineTo(44, 34);
      ctx.lineTo(84, 34);
      ctx.lineTo(90, 58);
      ctx.lineTo(76, 48);
      ctx.lineTo(66, 56);
      ctx.lineTo(54, 47);
      ctx.closePath();
      ctx.fill();

      // Eyes
      ctx.fillStyle = '#05070c';
      const eyeH = mood === 'shocked' ? 8 : 5;
      ctx.fillRect(51, 61, 8, eyeH);
      ctx.fillRect(69, 61, 8, eyeH);
      ctx.fillStyle = '#2cf4ff';
      ctx.fillRect(54, 63, 3, 3);
      ctx.fillRect(72, 63, 3, 3);

      // Blood smudge on cheek when bloody/shocked
      if (mood === 'bloody' || mood === 'shocked') {
        ctx.fillStyle = '#e61938';
        ctx.fillRect(73, 73, 7, 3);
        ctx.fillRect(76, 76, 4, 5);
      }

      // Mouth
      ctx.fillStyle = '#10131c';
      ctx.fillRect(58, 78, 12, talkOpen ? 5 : 2);
    } else if (who === 'marlowe') {
      // Sharp-tongued lantern-bearer companion: dark wide-brimmed crooked hat, glowing amber eyes, jagged grin
      // Coat
      ctx.fillStyle = '#191426';
      ctx.beginPath();
      ctx.moveTo(24, 128);
      ctx.lineTo(38, 86);
      ctx.lineTo(90, 86);
      ctx.lineTo(104, 128);
      ctx.closePath();
      ctx.fill();

      // Gold collar clasp
      ctx.fillStyle = '#ffcf56';
      ctx.beginPath();
      ctx.arc(64, 98, 6, 0, Math.PI * 2);
      ctx.fill();

      // Shadowed face under brim
      ctx.fillStyle = '#0b0a12';
      ctx.beginPath();
      ctx.ellipse(64, 66, 25, 25, 0, 0, Math.PI * 2);
      ctx.fill();

      // Crooked witch/ranger hat
      ctx.fillStyle = '#161124';
      ctx.strokeStyle = '#ffcf56';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(64, 48, 44, 11, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(40, 46);
      ctx.lineTo(58, 14);
      ctx.lineTo(86, 44);
      ctx.closePath();
      ctx.fill();

      // Glowing gold eyes
      ctx.fillStyle = mood === 'angry' ? '#ff2442' : '#ffcf56';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 10;
      if (mood === 'smirk') {
        ctx.fillRect(49, 60, 11, 5);
        ctx.fillRect(68, 61, 11, 4);
      } else if (mood === 'shocked') {
        ctx.beginPath();
        ctx.arc(54, 62, 6, 0, Math.PI * 2);
        ctx.arc(74, 62, 6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(48, 60);
        ctx.lineTo(60, 62);
        ctx.lineTo(54, 67);
        ctx.closePath();
        ctx.moveTo(80, 60);
        ctx.lineTo(68, 62);
        ctx.lineTo(74, 67);
        ctx.closePath();
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // Expressive smirk/mouth
      ctx.strokeStyle = mood === 'bloody' ? '#ff2442' : '#ffcf56';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      if (mood === 'smirk') {
        ctx.moveTo(52, 77);
        ctx.quadraticCurveTo(66, 84 + talkOpen * 4, 78, 74);
      } else if (mood === 'angry' || mood === 'shocked') {
        ctx.rect(55, 75, 18, 5 + talkOpen * 5);
      } else {
        ctx.moveTo(54, 78);
        ctx.quadraticCurveTo(64, 80 + talkOpen * 5, 74, 77);
      }
      ctx.stroke();
    } else if (who === 'vex') {
      // Spore-Mouth Vex: quirky bioluminescent mushroom scavenger with magenta cap & glowing spots
      // Stem body
      ctx.fillStyle = '#201630';
      ctx.fillRect(46, 62, 36, 66);
      // Giant neon magenta mushroom cap
      ctx.fillStyle = '#c9188d';
      ctx.shadowColor = '#ff2ebd';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.ellipse(64, 48, 44, 24, 0, Math.PI, 0);
      ctx.lineTo(108, 58);
      ctx.quadraticCurveTo(64, 66, 20, 58);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      // Glowing cyan spots on cap
      ctx.fillStyle = '#2cf4ff';
      [[42, 42, 5], [64, 34, 6], [85, 44, 4.5], [54, 49, 3.5]].forEach(([x, y, r]) => {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Goofy wide neon eyes & toothy grin
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(54, 76, 6, 0, Math.PI * 2);
      ctx.arc(74, 76, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(55, 76, 2.5, 0, Math.PI * 2);
      ctx.arc(73, 76, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ff2ebd';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(49, 91);
      ctx.quadraticCurveTo(64, 96 + talkOpen * 8, 79, 90);
      ctx.stroke();
    } else if (who === 'gideon') {
      // Lost hiker with cracked glasses & bandaged brow
      ctx.fillStyle = '#1b262e';
      ctx.fillRect(30, 88, 68, 40);
      ctx.fillStyle = '#cfd7e3';
      ctx.beginPath();
      ctx.ellipse(64, 64, 24, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      // Bloody head bandage
      ctx.fillStyle = '#ececec';
      ctx.fillRect(40, 42, 48, 12);
      ctx.fillStyle = '#e61938';
      ctx.beginPath();
      ctx.arc(75, 48, 4.5, 0, Math.PI * 2);
      ctx.fill();
      // Cracked glasses
      ctx.strokeStyle = '#2cf4ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(45, 58, 16, 12);
      ctx.strokeRect(67, 58, 16, 12);
      ctx.beginPath();
      ctx.moveTo(61, 64);
      ctx.lineTo(67, 64);
      ctx.stroke();
      ctx.fillStyle = '#10141c';
      ctx.fillRect(58, 79, 12, 2 + talkOpen * 4);
    } else if (who === 'listener') {
      // Secret Root Den entity: a cluster of 5 glowing golden/cyan eyes peering from pure darkness
      const eyes = [
        [64, 54, 10, '#ffcf56'],
        [42, 68, 7, '#2cf4ff'],
        [86, 68, 7, '#2cf4ff'],
        [52, 84, 5.5, '#ff2ebd'],
        [76, 84, 5.5, '#ff2ebd'],
      ];
      eyes.forEach(([ex, ey, er, col], idx) => {
        const blink = Math.sin(t * 1.4 + idx * 1.7) > -0.92 ? 1 : 0.15;
        ctx.fillStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.ellipse(ex, ey, er, er * 0.55 * blink, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.ellipse(ex, ey, er * 0.25, er * 0.45 * blink, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (who === 'warden') {
      // THE HOLLOW WARDEN: Stag-skulled obsidian tree-guardian dripping crimson sap & violet flame
      // Antler branches
      ctx.strokeStyle = '#1e1a28';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(46, 44);
      ctx.lineTo(24, 16);
      ctx.moveTo(34, 28);
      ctx.lineTo(44, 14);
      ctx.moveTo(82, 44);
      ctx.lineTo(104, 16);
      ctx.moveTo(94, 28);
      ctx.lineTo(84, 14);
      ctx.stroke();

      // Cracked hollow mask/skull
      ctx.fillStyle = '#18141f';
      ctx.strokeStyle = mood === 'bloody' ? '#ff2442' : '#9e5bff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(64, 30);
      ctx.lineTo(90, 52);
      ctx.lineTo(82, 94);
      ctx.lineTo(64, 108);
      ctx.lineTo(46, 94);
      ctx.lineTo(38, 52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Burning hollow eyes
      const eyeCol = mood === 'bloody' ? '#ff2442' : '#ffcf56';
      ctx.fillStyle = eyeCol;
      ctx.shadowColor = eyeCol;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.ellipse(52, 62, 7, 10, -0.2, 0, Math.PI * 2);
      ctx.ellipse(76, 62, 7, 10, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Crimson fracture dripping down mask
      ctx.strokeStyle = '#ff1e3c';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(76, 72);
      ctx.lineTo(74, 88);
      ctx.lineTo(78, 98);
      ctx.stroke();

      // Jagged hollow jaw
      if (talkOpen) {
        ctx.fillStyle = '#ff1e3c';
        ctx.fillRect(54, 84, 20, 8);
      }
    }

    ctx.restore();
  }
}

export const dialogue = new DialogueManager();
