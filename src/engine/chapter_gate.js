// ============================================================================
// WOODLANDS — Chapter Unlock Gate & Story Knowledge Recovery Test
// Non-Owners must either beat prior chapters OR pass a Story Knowledge Test
// proving what happened in previous chapters to recover lost progress!
// Owner Account (WOODLANDS) bypasses all locks automatically.
// ============================================================================

import { audio } from './audio.js?v=20270101v15';
import { store } from './state.js';
import { modals } from './ui_modals.js';

const CHAPTER_QUIZZES = {
  2: {
    title: 'CHAPTER II UNLOCK TEST',
    intro:
      'Chapter II (Firefly City) is LOCKED! Beat Chapter I to unlock it—OR if you lost your save data, prove what happened in Chapter I by answering at least 3 of 4 questions:',
    questions: [
      {
        q: '1. Who finds Rowan in the Pitch-Black Thicket carrying a glowing brass lantern?',
        options: ['Marlowe', 'Grumblegut', 'Chief Brass', 'Hollis'],
        correct: 0,
      },
      {
        q: '2. What signature weapon does Boss I (The Hollow Warden) throw at you?',
        options: ['Fireballs', 'Glowing playing cards', 'Rusty anchors', 'Snowballs'],
        correct: 1,
      },
      {
        q: '3. Who is Boss II in the Crimson Clearing who wears a cracked porcelain mask?',
        options: ['Spore-Mouth Vex', 'Granny Wick', 'The Briar Duchess', 'Officer Spark'],
        correct: 2,
      },
      {
        q: '4. Who is the Final Boss waiting above the Hollow Shrine Archway in Chapter I?',
        options: ['The Canopy Sovereign', 'Tin-Hat Barnaby', 'Snare-Maw', 'Old Cinder'],
        correct: 0,
      },
    ],
  },
  3: {
    title: 'CHAPTER III UNLOCK TEST',
    intro:
      'Chapter III (Livy & The Rift) is LOCKED! Beat Chapter II to unlock it—OR if you lost your save data, prove what happened in Chapters I & II (answer at least 3 of 4 correctly):',
    questions: [
      {
        q: '1. Who guards the Rickety Toll Bridge leading into Firefly City?',
        options: ['The Hollow Warden', 'Grumblegut the Bridge Troll', 'Clockmaker Hollis', 'Gideon'],
        correct: 1,
      },
      {
        q: '2. Which glowing Firefly-folk citizen are you supposed to befriend in Chapter II?',
        options: ['Pip', 'Chief Brass', 'Cackling Mags', 'Snare-Maw'],
        correct: 0,
      },
      {
        q: '3. Who runs the Firefly City shop selling Potions, Magic Wands, and Swords?',
        options: ['Old Cinder', 'Granny Wick', 'Glimmer', 'Vex'],
        correct: 2,
      },
      {
        q: '4. Who is the corrupt Chapter II final boss draining Firefly City’s lantern light at the Lantern Spire?',
        options: ['The Briar Duchess', 'The Gilded Mayor', 'Tin-Hat Barnaby', 'Officer Spark'],
        correct: 1,
      },
    ],
  },
  4: {
    title: 'CHAPTER IV UNLOCK TEST',
    intro:
      'Chapter IV (The Fallen & The Royal Frog Kingdom) is LOCKED! Beat Chapter III to unlock it—OR if you lost your save data, prove what happened in Chapter III (answer at least 3 of 4 correctly):',
    questions: [
      {
        q: '1. Who lives in a hidden mansion behind the north-east trees of Firefly City and joins your crew in Chapter III?',
        options: ['Livy', 'Granny Wick', 'Hollis', 'Vex'],
        correct: 0,
      },
      {
        q: '2. Which insanely strong ally do you backtrack to the Rickety Toll Bridge to befriend in Chapter III?',
        options: ['Officer Spark', 'Grumblegut the Bridge Troll', 'Old Cinder', 'The Hollow Warden'],
        correct: 1,
      },
      {
        q: '3. After surviving a blade straight through the heart, what is the ONLY way Marlowe can die?',
        options: ['Cold water', 'Being hit in the head', 'Running out of gold', 'Eating mushrooms'],
        correct: 1,
      },
      {
        q: '4. Who is the Chapter III Final Boss inside The Emerald Rift?',
        options: ['The Root Queen', 'The Briar Duchess', 'Chief Captain Brass', 'Snare-Maw'],
        correct: 0,
      },
    ],
  },
  5: {
    title: 'CHAPTER V UNLOCK TEST',
    intro:
      'Chapter V (Eclipse City: Neon Casino & Clocktower) is LOCKED! Beat Chapter IV to unlock it—OR prove what happened in Chapter IV (answer at least 3 of 4 correctly):',
    questions: [
      {
        q: '1. What is the secret password to open the outer golden gate of King Ribbert IV’s Mega-Castle?',
        options: ['Marlowe', 'Livy', 'Simmils', 'Chronos'],
        correct: 1,
      },
      {
        q: '2. How much does a single basic potion cost at Lord Hopper’s Gilded Apothecary Castle?',
        options: ['10 Gold', '100 Gold', '9,999 Gold', '50 Gold'],
        correct: 2,
      },
      {
        q: '3. Which colossal Titan Bullfrog (even bigger than Grumblegut!) quits the Frog Gang and joins your crew?',
        options: ['Big Ribba', 'Slick Toady', 'Sir Squelch', 'Chief Brass'],
        correct: 0,
      },
      {
        q: '4. Who is the anti-god Chapter IV Final Boss inside The Void-Eater’s Sanctum?',
        options: ['The Root Queen', 'The Gilded Mayor', 'The Null Knight', 'The Hollow Warden'],
        correct: 2,
      },
    ],
  },
  6: {
    title: 'CHAPTER VI UNLOCK TEST',
    intro:
      'Chapter VI (The Shattered Heavens — Grand Finale) is LOCKED! Beat Chapter V to unlock it—OR prove what happened in Chapter V (answer at least 3 of 4 correctly):',
    questions: [
      {
        q: '1. What floating neon metropolis above the clouds do you explore in Chapter V?',
        options: ['Firefly City', 'Eclipse City', 'Hollow Shrine', 'Sunken Citadel'],
        correct: 1,
      },
      {
        q: '2. Which teammate does Lord Chronos hijack through their twin crimson blades?',
        options: ['Livy', 'Big Ribba', 'Pip', 'Lord Hopper'],
        correct: 0,
      },
      {
        q: '3. What dark deal did Lord Chronos make 100 years ago?',
        options: ['Sold the Woodlands’ Sun to the Eclipse God', 'Stole King Ribbert’s crown', 'Closed the toll bridge', 'Banned Simmils'],
        correct: 0,
      },
      {
        q: '4. Who is the Chapter V Final Boss atop the Shattered Clocktower?',
        options: ['Pit Boss Vesper', 'Ironjaw', 'Lord Chronos', 'The Null Knight'],
        correct: 2,
      },
    ],
  },
};

class ChapterGateController {
  constructor() {
    this.modal = document.getElementById('quiz-modal');
    this.titleEl = document.getElementById('quiz-modal-title');
    this.bodyEl = document.getElementById('quiz-modal-body');
    this.targetChapter = 2;
    this.step = 0;
    this.score = 0;
    this.onUnlockedCb = null;

    this._bindEvents();
  }

  isOpen() {
    return this.modal && !this.modal.classList.contains('hidden');
  }

  _bindEvents() {
    if (!this.modal) return;
    const close = () => this.close();
    document.getElementById('btn-close-quiz')?.addEventListener('click', close);
    document.getElementById('btn-quiz-cancel')?.addEventListener('click', close);
  }

  close() {
    if (!this.isOpen()) return;
    audio.playUiCancel();
    this.modal.classList.add('hidden');
  }

  openForChapter(chapterNum, onUnlocked) {
    if (!this.modal) return;
    this.targetChapter = chapterNum;
    this.onUnlockedCb = onUnlocked || null;
    this.step = -1; // Intro screen before Question 1
    this.score = 0;
    const quiz = CHAPTER_QUIZZES[chapterNum];
    if (!quiz) return;
    if (this.titleEl) this.titleEl.textContent = `🔒 ${quiz.title}`;
    this._render();
    this.modal.classList.remove('hidden');
    audio.playUiConfirm();
  }

  _render() {
    const quiz = CHAPTER_QUIZZES[this.targetChapter];
    if (!quiz || !this.bodyEl) return;
    this.bodyEl.innerHTML = '';

    if (this.step === -1) {
      this.bodyEl.innerHTML = `
        <p class="quiz-intro-text">${quiz.intro}</p>
        <div class="quiz-actions-col">
          <button class="rpg-pill-btn primary" id="btn-start-story-quiz">✦ TAKE STORY KNOWLEDGE TEST</button>
          <button class="rpg-pill-btn" id="btn-quiz-go-back">PLAY PREVIOUS CHAPTER INSTEAD</button>
        </div>
      `;
      document.getElementById('btn-start-story-quiz')?.addEventListener('click', () => {
        audio.playUiConfirm();
        this.step = 0;
        this.score = 0;
        this._render();
      });
      document.getElementById('btn-quiz-go-back')?.addEventListener('click', () => {
        this.close();
      });
      return;
    }

    if (this.step < quiz.questions.length) {
      const qObj = quiz.questions[this.step];
      const header = document.createElement('p');
      header.className = 'quiz-progress';
      header.textContent = `QUESTION ${this.step + 1} OF ${quiz.questions.length} · SCORE: ${this.score}`;

      const qText = document.createElement('h3');
      qText.className = 'quiz-question';
      qText.textContent = qObj.q;

      const list = document.createElement('div');
      list.className = 'quiz-options-list';

      qObj.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-option-btn';
        btn.textContent = opt;
        btn.addEventListener('click', () => {
          if (idx === qObj.correct) {
            this.score++;
            audio.playCoin();
          } else {
            audio.playUiCancel();
          }
          this.step++;
          this._render();
        });
        list.appendChild(btn);
      });

      this.bodyEl.append(header, qText, list);
      return;
    }

    // Results screen!
    const passed = this.score >= 3;
    const roman = this.targetChapter === 2 ? 'II' : this.targetChapter === 3 ? 'III' : 'IV';
    if (passed) {
      store.unlockChapter(this.targetChapter);
      audio.playSaveChime();
      modals.showSaveToast(`★ CHAPTER ${roman} UNLOCKED!`);
      this.bodyEl.innerHTML = `
        <p class="quiz-result pass">PASSED! (${this.score} / ${quiz.questions.length})</p>
        <p class="quiz-intro-text">You proved you know the Woodlands story! Chapter ${roman} is now permanently unlocked on this device.</p>
        <div class="quiz-actions-col">
          <button class="rpg-pill-btn primary" id="btn-launch-unlocked-ch">▶ ENTER CHAPTER ${roman} NOW</button>
        </div>
      `;
      document.getElementById('btn-launch-unlocked-ch')?.addEventListener('click', () => {
        audio.playUiConfirm();
        this.modal.classList.add('hidden');
        if (this.onUnlockedCb) this.onUnlockedCb();
      });
    } else {
      audio.playUiCancel();
      this.bodyEl.innerHTML = `
        <p class="quiz-result fail">NOT QUITE! (${this.score} / ${quiz.questions.length} — Need 3/4)</p>
        <p class="quiz-intro-text">Play the earlier chapter to experience the story—or try the Knowledge Test again!</p>
        <div class="quiz-actions-col">
          <button class="rpg-pill-btn primary" id="btn-retry-quiz">↻ RETRY STORY TEST</button>
          <button class="rpg-pill-btn" id="btn-fail-back">BACK TO TITLE</button>
        </div>
      `;
      document.getElementById('btn-retry-quiz')?.addEventListener('click', () => {
        audio.playUiConfirm();
        this.step = 0;
        this.score = 0;
        this._render();
      });
      document.getElementById('btn-fail-back')?.addEventListener('click', () => this.close());
    }
  }
}

export const chapterGate = new ChapterGateController();
