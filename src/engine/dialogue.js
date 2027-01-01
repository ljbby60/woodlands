// ============================================================================
// WOODLANDS — Dialogue System (Animated Portraits, Rich Markup & Choices)
// ============================================================================

import { audio } from './audio.js';
import { input } from './input.js';
import { store, TEXT_SPEED_CPS } from './state.js';
import { renderDetailedPortrait } from './characters.js?v=20270101v10';
import { filterText } from './content_filter.js';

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
    this.autoAdvanceRemainingMs = 0;
    this.talkingPulse = 0;
    this.animTime = 0;
    this.selectedChoice = 0;
    this.resolveCurrent = null;
    this.choiceResult = null;

    // Direct tap anywhere on dialogue overlay speeds up or advances (blocked if unskippable!)
    this.layerEl.addEventListener('pointerdown', (e) => {
      if (!this.active) return;
      if (e.target.closest('.dialogue-choice-btn')) return;
      e.preventDefault();
      if (this.currentLine?.unskippable) return;
      this.handleAdvanceInput();
    });
  }

  isActive() {
    return this.active;
  }

  /**
   * Plays an array of dialogue lines sequentially.
   * Each line: { speaker, portrait, mood, voice, text, unskippable?, autoAdvanceMs?, choices?: [{label, value, onSelect?}] }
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
      this.autoAdvanceRemainingMs = 0;
      this.advanceEl.classList.remove('unskippable-badge');
      this.advanceEl.textContent = '▼';
      this.advanceEl.style.fontSize = '';
      this.layerEl.classList.add('hidden');
      const res = this.resolveCurrent;
      this.resolveCurrent = null;
      if (res) res(this.choiceResult);
      return;
    }

    this.currentLine = this.queue.shift();
    this.tokens = parseRichTokens(filterText(this.currentLine.text || ''));
    this.visibleCount = 0;
    this.charAccumulator = 0;
    this.pauseTimer = 0;
    this.finishedTyping = false;
    this.autoAdvanceRemainingMs = 0;
    this.selectedChoice = 0;

    // Speaker & Portrait setup
    if (this.currentLine.speaker) {
      this.speakerEl.textContent = filterText(this.currentLine.speaker);
      this.speakerEl.style.display = 'block';
    } else {
      this.speakerEl.textContent = '';
      this.speakerEl.style.display = 'none';
    }

    const hasPortrait = Boolean(this.currentLine.portrait);
    this.portraitWrap.classList.toggle('no-portrait', !hasPortrait);
    this.choicesEl.classList.add('hidden');
    this.choicesEl.innerHTML = '';
    this.textEl.innerHTML = '';

    if (this.currentLine.unskippable) {
      this.advanceEl.classList.add('unskippable-badge');
      this.advanceEl.style.display = 'block';
      this.advanceEl.textContent = '👑 ROYAL DECREE — UNSKIPPABLE';
    } else {
      this.advanceEl.classList.remove('unskippable-badge');
      this.advanceEl.style.display = 'none';
      this.advanceEl.style.fontSize = '';
      this.advanceEl.textContent = '▼';
      if (store.settings.textSpeed === 'instant') {
        this._revealAll();
      }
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
      this.advanceEl.classList.remove('unskippable-badge');
      this.advanceEl.style.display = 'none';
      this.choicesEl.innerHTML = '';
      choices.forEach((ch, idx) => {
        const btn = document.createElement('button');
        btn.className = `dialogue-choice-btn${idx === 0 ? ' selected' : ''}`;
        btn.innerHTML = `<span>◆</span><span>${filterText(ch.label)}</span>`;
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
    } else if (this.currentLine?.unskippable) {
      this.autoAdvanceRemainingMs = this.currentLine.autoAdvanceMs || 10000;
      const secs = Math.max(1, Math.ceil(this.autoAdvanceRemainingMs / 1000));
      this.advanceEl.classList.add('unskippable-badge');
      this.advanceEl.style.display = 'block';
      this.advanceEl.textContent = `👑 AUTO-NEXT IN ${secs}s`;
    } else {
      this.advanceEl.classList.remove('unskippable-badge');
      this.advanceEl.style.fontSize = '';
      this.advanceEl.textContent = '▼';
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
    // Unskippable dialogue (such as King Ribbert IV's throne speech) ignores manual skipping!
    if (this.currentLine.unskippable) return;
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
    if (this.currentLine.unskippable) {
      // Drain confirm/cancel inputs so mashing keys or tapping A/B does NOT skip or queue inputs!
      input.consumeConfirm();
      input.consumeCancel();
    } else if (this.finishedTyping && this.currentLine.choices?.length) {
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
        // Keep unskippable royal speech at a steady readable pace even if text speed is "instant"
        const cps = this.currentLine.unskippable
          ? 42
          : (TEXT_SPEED_CPS[store.settings.textSpeed] || 48);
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
    } else if (this.currentLine.unskippable && this.autoAdvanceRemainingMs > 0) {
      // Auto-advance countdown (e.g., 10 seconds per line for King Ribbert IV!)
      this.autoAdvanceRemainingMs -= dt * 1000;
      if (this.autoAdvanceRemainingMs <= 0) {
        this.autoAdvanceRemainingMs = 0;
        audio.playUiMove();
        this._nextLine();
        return;
      } else {
        const secs = Math.max(1, Math.ceil(this.autoAdvanceRemainingMs / 1000));
        this.advanceEl.textContent = `👑 AUTO-NEXT IN ${secs}s`;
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

  _renderPortrait(who, mood) {
    const talkOpen = this.talkingPulse > 0.25 ? 1 : 0;
    renderDetailedPortrait(this.pCtx, who, mood, this.animTime, talkOpen);
  }
}

export const dialogue = new DialogueManager();
