// ============================================================================
// WOODLANDS — Procedural Web Audio Engine (iOS/iPadOS Unlock + Music + SFX)
// ============================================================================

import { store } from './state.js';

function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.reverbNode = null;
    this.unlocked = false;

    this.activeMusicTimer = null;
    this.activeMusicNodes = [];
    this.currentTrack = null;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.92;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = store.settings.musicVolume;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = store.settings.sfxVolume;
      this.sfxGain.connect(this.masterGain);

      this.reverbNode = this.createImpulseReverb(2.6, 2.4);
      const revSend = this.ctx.createGain();
      revSend.gain.value = 0.34;
      this.reverbNode.connect(revSend);
      revSend.connect(this.musicGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    // Play an inaudible 1-sample buffer to satisfy strict iOS Safari audio unlock
    try {
      const buf = this.ctx.createBuffer(1, 1, 22050);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // Ignore
    }

    this.unlocked = true;
    this.applyVolumes();
  }

  createImpulseReverb(duration, decay) {
    const rate = this.ctx.sampleRate;
    const len = Math.floor(rate * duration);
    const impulse = this.ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
    }
    const conv = this.ctx.createConvolver();
    conv.buffer = impulse;
    return conv;
  }

  applyVolumes() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.musicGain.gain.setTargetAtTime(store.settings.musicVolume, now, 0.05);
    this.sfxGain.gain.setTargetAtTime(store.settings.sfxVolume, now, 0.05);
  }

  stopMusic(fadeSec = 0.4) {
    if (this.activeMusicTimer) {
      clearInterval(this.activeMusicTimer);
      this.activeMusicTimer = null;
    }
    this.currentTrack = null;
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (const item of this.activeMusicNodes) {
      try {
        if (item.gain) {
          item.gain.gain.cancelScheduledValues(now);
          item.gain.gain.setValueAtTime(item.gain.gain.value, now);
          item.gain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
        }
        if (item.stop) {
          item.stop(now + fadeSec + 0.06);
        }
      } catch {
        // Already stopped
      }
    }
    this.activeMusicNodes = [];
  }

  // ==========================================================================
  // BOOT PART A: EERIE WARNING SUB-DRONE (5.6 seconds)
  // ==========================================================================
  playWarningDrone(duration = 5.6) {
    if (!this.ctx) return;
    this.stopMusic(0.1);
    const now = this.ctx.currentTime;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.28, now + 0.9);
    g.gain.setValueAtTime(0.28, now + duration - 1.1);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    g.connect(this.musicGain);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(190, now);
    filter.frequency.linearRampToValueAtTime(340, now + duration * 0.6);
    filter.frequency.linearRampToValueAtTime(120, now + duration);
    filter.connect(g);

    const freqs = [41.2, 61.74, 82.9, 124.45]; // Dark tritone/minor tension
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = idx === 0 ? 'sine' : 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      osc.detune.setValueAtTime((idx - 1.5) * 6, now);
      const og = this.ctx.createGain();
      og.gain.value = idx === 0 ? 0.55 : 0.14;
      osc.connect(og);
      og.connect(filter);
      osc.start(now);
      osc.stop(now + duration + 0.1);
      this.activeMusicNodes.push({ stop: (t) => osc.stop(t), gain: g });
    });
  }

  // ==========================================================================
  // BOOT PART B: EXCESSIVELY LONG AAA BLOCKBUSTER STUDIO SCORE (30.5 seconds)
  // Timed to match:
  //   0-6s   : Cosmic void awakening, sub-bass rumble & shimmering strings
  //   6-10s  : Rising orchestral brass & tension risers
  //   10.2s  : MASSIVE "LJSTUDIOS" IMPACT BOOM + Epic Brass/Choir Chord
  //   10-18s : Majestic arpeggiated synth fanfare & glowing harmonic shimmer
  //   18-20s : Dramatic transition sweep
  //   20.4s  : "PRESENTED BY LIAM" Luxury cinematic swell & radiant chime crest
  //   27-30.5: Deep resonant tail fading into pure silence
  // ==========================================================================
  playAAAStudioIntro() {
    if (!this.ctx) return;
    this.stopMusic(0.15);
    const now = this.ctx.currentTime;
    this.currentTrack = 'aaa_intro';

    const trackBus = this.ctx.createGain();
    trackBus.gain.setValueAtTime(0.0001, now);
    trackBus.gain.linearRampToValueAtTime(0.75, now + 1.2);
    trackBus.gain.setValueAtTime(0.75, now + 27.2);
    trackBus.gain.linearRampToValueAtTime(0.0001, now + 30.4);
    trackBus.connect(this.musicGain);
    trackBus.connect(this.reverbNode);

    const scheduleVoice = (startOffset, dur, midi, type, peakGain, attack = 0.25, cutoff = 1800) => {
      const t0 = now + startOffset;
      const osc = this.ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(midiToFreq(midi), t0);

      const flt = this.ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(Math.max(220, cutoff * 0.4), t0);
      flt.frequency.exponentialRampToValueAtTime(cutoff, t0 + Math.min(attack * 1.4, dur * 0.6));
      flt.frequency.exponentialRampToValueAtTime(Math.max(180, cutoff * 0.35), t0 + dur);

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(peakGain, t0 + attack);
      env.gain.setValueAtTime(peakGain * 0.85, t0 + Math.max(attack + 0.05, dur - 0.8));
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      osc.connect(flt);
      flt.connect(env);
      env.connect(trackBus);
      osc.start(t0);
      osc.stop(t0 + dur + 0.15);
      this.activeMusicNodes.push({ stop: (t) => osc.stop(t), gain: trackBus });
    };

    const scheduleBoom = (offset, freqStart = 110, freqEnd = 28, peak = 0.85, dur = 2.4) => {
      const t0 = now + offset;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqStart, t0);
      osc.frequency.exponentialRampToValueAtTime(freqEnd, t0 + 0.55);

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(peak, t0 + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      osc.connect(env);
      env.connect(trackBus);
      osc.start(t0);
      osc.stop(t0 + dur + 0.1);
      this.activeMusicNodes.push({ stop: (t) => osc.stop(t), gain: trackBus });

      // Cinematic noise impact burst
      const nLen = Math.floor(this.ctx.sampleRate * 1.1);
      const nBuf = this.ctx.createBuffer(1, nLen, this.ctx.sampleRate);
      const d = nBuf.getChannelData(0);
      for (let i = 0; i < nLen; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.25));
      const nSrc = this.ctx.createBufferSource();
      nSrc.buffer = nBuf;
      const nf = this.ctx.createBiquadFilter();
      nf.type = 'bandpass';
      nf.frequency.setValueAtTime(420, t0);
      nf.frequency.exponentialRampToValueAtTime(90, t0 + 0.9);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(peak * 0.5, t0);
      ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.1);
      nSrc.connect(nf);
      nf.connect(ng);
      ng.connect(trackBus);
      nSrc.start(t0);
      this.activeMusicNodes.push({ stop: (t) => nSrc.stop(t), gain: trackBus });
    };

    const scheduleWhoosh = (offset, dur = 2.2, peak = 0.22) => {
      const t0 = now + offset;
      const nLen = Math.floor(this.ctx.sampleRate * dur);
      const nBuf = this.ctx.createBuffer(1, nLen, this.ctx.sampleRate);
      const d = nBuf.getChannelData(0);
      for (let i = 0; i < nLen; i++) d[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = nBuf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.Q.value = 3.2;
      flt.frequency.setValueAtTime(160, t0);
      flt.frequency.exponentialRampToValueAtTime(2400, t0 + dur * 0.68);
      flt.frequency.exponentialRampToValueAtTime(260, t0 + dur);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(peak, t0 + dur * 0.62);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(flt);
      flt.connect(g);
      g.connect(trackBus);
      src.start(t0);
      this.activeMusicNodes.push({ stop: (t) => src.stop(t), gain: trackBus });
    };

    // Act 1 (0 - 6s): Deep cosmic drone in D minor / Dsus2
    scheduleVoice(0.0, 9.8, 26, 'sine', 0.42, 2.2, 420);     // D1 sub
    scheduleVoice(0.2, 9.5, 38, 'sawtooth', 0.14, 2.6, 520); // D2
    scheduleVoice(1.2, 8.6, 57, 'triangle', 0.11, 2.5, 1100);// A3
    scheduleVoice(2.4, 7.6, 62, 'sine', 0.09, 2.4, 1500);    // D4
    scheduleWhoosh(3.5, 2.8, 0.14);

    // Act 2 (5.8 - 10.2s): Epic blockbuster riser into LJSTUDIOS reveal
    scheduleVoice(5.8, 4.4, 45, 'sawtooth', 0.18, 3.6, 1600); // A2
    scheduleVoice(6.2, 4.0, 52, 'sawtooth', 0.15, 3.4, 2200); // E3
    scheduleVoice(6.8, 3.4, 61, 'sawtooth', 0.13, 3.0, 2800); // C#4 leading tension
    scheduleWhoosh(7.6, 2.6, 0.3);

    // 10.2s — MASSIVE LJSTUDIOS REVEAL (D Major / Add9 Blockbuster Brass Fanfare!)
    scheduleBoom(10.2, 130, 27, 0.92, 3.2);
    const ljChord = [26, 38, 45, 50, 54, 57, 62, 64, 69]; // Massive Dmaj(add9)
    ljChord.forEach((m, i) => {
      scheduleVoice(10.22 + i * 0.015, 8.2, m, i < 2 ? 'sine' : 'sawtooth', i < 2 ? 0.35 : 0.11, 0.35, 2600);
    });

    // Shimmering IMAX arpeggio glints over LJSTUDIOS (11.0s - 17.5s)
    const arpNotes = [62, 66, 69, 74, 76, 81, 78, 74, 69, 74, 78, 86];
    arpNotes.forEach((m, idx) => {
      scheduleVoice(11.1 + idx * 0.48, 2.1, m, 'triangle', 0.075, 0.06, 4200);
    });

    // Secondary dramatic brass pulse at 14.8s (Bb major -> C major -> D major epic cadence)
    scheduleBoom(14.8, 95, 30, 0.65, 2.0);
    [34, 46, 53, 58, 62].forEach((m) => scheduleVoice(14.8, 2.6, m, 'sawtooth', 0.11, 0.3, 2100));
    [36, 48, 55, 60, 64].forEach((m) => scheduleVoice(17.2, 2.8, m, 'sawtooth', 0.12, 0.35, 2400));

    // Transition light sweep (18.4 - 20.6s)
    scheduleWhoosh(18.4, 2.4, 0.28);

    // 20.4s — "PRESENTED BY LIAM" Majestic Radiant Reveal
    scheduleBoom(20.4, 118, 29, 0.84, 3.8);
    const liamChord = [26, 38, 45, 50, 57, 62, 66, 69, 74];
    liamChord.forEach((m, i) => {
      scheduleVoice(20.42 + i * 0.02, 8.8, m, i < 2 ? 'sine' : 'triangle', i < 2 ? 0.34 : 0.12, 0.5, 2900);
    });

    // Delicate crystalline bells crowning "PRESENTED BY LIAM"
    [74, 81, 86, 88, 93].forEach((m, idx) => {
      scheduleVoice(21.4 + idx * 0.65, 3.6, m, 'sine', 0.065, 0.03, 5500);
    });
  }

  // ==========================================================================
  // TITLE SCREEN THEME: Eerie, Whimsical, Mysterious Music-Box + Atmospheric Pads
  // ==========================================================================
  playTitleTheme() {
    if (!this.ctx || this.currentTrack === 'title') return;
    this.stopMusic(0.5);
    this.currentTrack = 'title';

    // Haunting 3/4 waltz-like indie-RPG music box melody in E minor / Dorian
    const melody = [
      76, 79, 83, 81, 79, 76,
      74, 79, 81, 78, null, 74,
      72, 76, 79, 83, 81, 79,
      78, 74, 71, 74, 76, null,
      83, 86, 88, 86, 83, 79,
      81, 79, 78, 76, 74, null,
      72, 76, 79, 81, 79, 76,
      74, 71, 74, 76, null, null,
    ];
    const bassChords = [
      [40, 47, 55], // Em
      [38, 45, 54], // D
      [36, 43, 52], // C
      [35, 42, 51], // B7 eerie pull
      [40, 47, 55], // Em
      [38, 45, 54], // D
      [36, 43, 52], // C
      [40, 47, 52], // Em resolve
    ];

    let step = 0;
    const stepMs = 420;

    const playStep = () => {
      if (!this.ctx || this.currentTrack !== 'title') return;
      const now = this.ctx.currentTime;

      // Soft atmospheric pad every 6 steps
      if (step % 6 === 0) {
        const chordIdx = Math.floor(step / 6) % bassChords.length;
        const chord = bassChords[chordIdx];
        chord.forEach((m) => {
          const osc = this.ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(midiToFreq(m), now);
          const flt = this.ctx.createBiquadFilter();
          flt.type = 'lowpass';
          flt.frequency.value = 620;
          const g = this.ctx.createGain();
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.085, now + 0.65);
          g.gain.exponentialRampToValueAtTime(0.0001, now + (stepMs * 6) / 1000 + 0.35);
          osc.connect(flt);
          flt.connect(g);
          g.connect(this.musicGain);
          g.connect(this.reverbNode);
          osc.start(now);
          osc.stop(now + (stepMs * 6) / 1000 + 0.5);
          this.activeMusicNodes.push({ stop: (t) => osc.stop(t), gain: g });
        });
      }

      // Music-box chime (fundamental + bell overtone)
      const note = melody[step % melody.length];
      if (note !== null) {
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(midiToFreq(note), now);
        osc2.frequency.setValueAtTime(midiToFreq(note + 12) * 1.003, now);

        const g1 = this.ctx.createGain();
        g1.gain.setValueAtTime(0.0001, now);
        g1.gain.linearRampToValueAtTime(0.14, now + 0.014);
        g1.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);

        const g2 = this.ctx.createGain();
        g2.gain.setValueAtTime(0.0001, now);
        g2.gain.linearRampToValueAtTime(0.045, now + 0.01);
        g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

        osc1.connect(g1);
        osc2.connect(g2);
        g1.connect(this.musicGain);
        g1.connect(this.reverbNode);
        g2.connect(this.musicGain);
        g2.connect(this.reverbNode);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 1.65);
        osc2.stop(now + 0.65);
      }

      step++;
      // Keep activeMusicNodes list pruned
      if (this.activeMusicNodes.length > 60) {
        this.activeMusicNodes.splice(0, 30);
      }
    };

    playStep();
    this.activeMusicTimer = setInterval(playStep, stepMs);
  }

  // ==========================================================================
  // EXPLORATION BIOME MUSIC (Adaptive per Woodlands zone)
  // ==========================================================================
  playExplorationTheme(mood = 'thicket') {
    const trackKey = `explore_${mood}`;
    if (!this.ctx || this.currentTrack === trackKey) return;
    this.stopMusic(0.55);
    this.currentTrack = trackKey;

    const configs = {
      thicket: {
        stepMs: 500,
        melody: [64, null, 67, 71, null, 69, 67, null, 62, null, 66, 69, null, 67, 64, null],
        bass: [40, 40, 38, 36],
        wave: 'triangle',
        cutoff: 720,
      },
      canopy: {
        stepMs: 360,
        melody: [71, 74, 78, 74, 76, 79, 83, 79, 74, 78, 81, 78, 76, 71, 74, null],
        bass: [43, 45, 40, 38],
        wave: 'sine',
        cutoff: 1200,
      },
      glade: {
        stepMs: 440,
        melody: [69, 72, 76, null, 79, 76, 74, null, 67, 71, 74, null, 72, 71, 69, null],
        bass: [45, 41, 43, 40],
        wave: 'sine',
        cutoff: 950,
      },
      crimson: {
        stepMs: 560,
        melody: [61, null, 62, null, 57, null, 61, 60, 57, null, null, 55, 57, null, null, null],
        bass: [33, 34, 33, 31],
        wave: 'sawtooth',
        cutoff: 480,
      },
      firefly: {
        stepMs: 310,
        melody: [74, 78, 81, 78, 76, 79, 83, null, 74, 76, 78, 81, 86, 81, 78, null],
        bass: [50, 47, 45, 43],
        wave: 'triangle',
        cutoff: 1350,
      },
      interior: {
        stepMs: 430,
        melody: [72, 76, 79, null, 74, 77, 81, null, 72, 74, 76, 79, 76, 74, 72, null],
        bass: [48, 45, 41, 43],
        wave: 'sine',
        cutoff: 880,
      },
    };

    const cfg = configs[mood] || configs.thicket;
    let step = 0;

    const tick = () => {
      if (!this.ctx || this.currentTrack !== trackKey) return;
      const now = this.ctx.currentTime;

      if (step % 4 === 0) {
        const b = cfg.bass[Math.floor(step / 4) % cfg.bass.length];
        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(midiToFreq(b), now);
        const flt = this.ctx.createBiquadFilter();
        flt.type = 'lowpass';
        flt.frequency.value = cfg.cutoff;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.11, now + 0.3);
        g.gain.exponentialRampToValueAtTime(0.0001, now + (cfg.stepMs * 4) / 1000 + 0.25);
        osc.connect(flt);
        flt.connect(g);
        g.connect(this.musicGain);
        g.connect(this.reverbNode);
        osc.start(now);
        osc.stop(now + (cfg.stepMs * 4) / 1000 + 0.3);
        this.activeMusicNodes.push({ stop: (t) => osc.stop(t), gain: g });
      }

      const n = cfg.melody[step % cfg.melody.length];
      if (n !== null) {
        const osc = this.ctx.createOscillator();
        osc.type = cfg.wave;
        osc.frequency.setValueAtTime(midiToFreq(n), now);
        const flt = this.ctx.createBiquadFilter();
        flt.type = 'lowpass';
        flt.frequency.value = cfg.cutoff * 1.4;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.085, now + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
        osc.connect(flt);
        flt.connect(g);
        g.connect(this.musicGain);
        g.connect(this.reverbNode);
        osc.start(now);
        osc.stop(now + 1.25);
      }
      step++;
      if (this.activeMusicNodes.length > 48) this.activeMusicNodes.splice(0, 24);
    };

    tick();
    this.activeMusicTimer = setInterval(tick, cfg.stepMs);
  }

  // ==========================================================================
  // BATTLE THEME (Driving Dark Undertale/Deltarune-Inspired Boss Energy)
  // ==========================================================================
  playBattleTheme(isBoss = false) {
    const trackKey = isBoss ? 'battle_boss' : 'battle_normal';
    if (!this.ctx || this.currentTrack === trackKey) return;
    this.stopMusic(0.2);
    this.currentTrack = trackKey;

    const stepMs = isBoss ? 155 : 180;
    const bassLine = isBoss
      ? [38, 38, 45, 38, 41, 38, 44, 43, 38, 38, 45, 38, 46, 45, 41, 40]
      : [40, 40, 47, 40, 43, 40, 45, 43, 38, 38, 45, 38, 43, 42, 40, 39];
    const leadLine = isBoss
      ? [74, null, 77, 81, 79, null, 77, 76, 74, null, 81, 86, 85, null, 81, 79,
         74, 77, 81, 82, 81, 77, 74, 72, 74, null, 79, 77, 76, null, 73, null]
      : [76, null, 79, 83, 81, null, 79, 76, 74, null, 78, 81, 79, null, 76, null];

    let step = 0;
    const tick = () => {
      if (!this.ctx || this.currentTrack !== trackKey) return;
      const now = this.ctx.currentTime;

      // Driving synth bass
      const b = bassLine[step % bassLine.length];
      const bOsc = this.ctx.createOscillator();
      bOsc.type = 'sawtooth';
      bOsc.frequency.setValueAtTime(midiToFreq(b), now);
      const bFlt = this.ctx.createBiquadFilter();
      bFlt.type = 'lowpass';
      bFlt.frequency.setValueAtTime(680, now);
      bFlt.frequency.exponentialRampToValueAtTime(160, now + 0.14);
      const bG = this.ctx.createGain();
      bG.gain.setValueAtTime(0.16, now);
      bG.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
      bOsc.connect(bFlt);
      bFlt.connect(bG);
      bG.connect(this.musicGain);
      bOsc.start(now);
      bOsc.stop(now + 0.16);

      // Punchy kick on 0, 4, 8, 12
      if (step % 4 === 0) {
        const k = this.ctx.createOscillator();
        k.type = 'sine';
        k.frequency.setValueAtTime(128, now);
        k.frequency.exponentialRampToValueAtTime(36, now + 0.11);
        const kg = this.ctx.createGain();
        kg.gain.setValueAtTime(0.28, now);
        kg.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
        k.connect(kg);
        kg.connect(this.musicGain);
        k.start(now);
        k.stop(now + 0.14);
      }

      // Snare/hat tick on offbeats
      if (step % 4 === 2) {
        const len = Math.floor(this.ctx.sampleRate * 0.06);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
        const s = this.ctx.createBufferSource();
        s.buffer = buf;
        const sg = this.ctx.createGain();
        sg.gain.setValueAtTime(0.1, now);
        sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
        s.connect(sg);
        sg.connect(this.musicGain);
        s.start(now);
      }

      // Neon lead melody
      const l = leadLine[step % leadLine.length];
      if (l !== null) {
        const lOsc = this.ctx.createOscillator();
        lOsc.type = isBoss ? 'square' : 'triangle';
        lOsc.frequency.setValueAtTime(midiToFreq(l), now);
        const lFlt = this.ctx.createBiquadFilter();
        lFlt.type = 'lowpass';
        lFlt.frequency.value = isBoss ? 2200 : 1800;
        const lG = this.ctx.createGain();
        lG.gain.setValueAtTime(0.0001, now);
        lG.gain.linearRampToValueAtTime(isBoss ? 0.095 : 0.1, now + 0.01);
        lG.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
        lOsc.connect(lFlt);
        lFlt.connect(lG);
        lG.connect(this.musicGain);
        lG.connect(this.reverbNode);
        lOsc.start(now);
        lOsc.stop(now + 0.26);
      }

      step++;
    };

    tick();
    this.activeMusicTimer = setInterval(tick, stepMs);
  }

  // ==========================================================================
  // GOD-THRONE FINALE: ANGELIC AURA-FARMING CHOIR + DEEP CINEMATIC BASS DROP!
  // ==========================================================================
  playGodAuraTheme() {
    if (!this.ctx) return;
    if (this.currentTrack === 'god_aura') return;
    this.stopMusic(0.35);
    this.currentTrack = 'god_aura';

    // Majestic slow heavenly chord progression: Dm9 -> Bbmaj7 -> Fmaj7 -> A7sus4
    const chords = [
      [50, 57, 62, 65, 69, 76], // Dm9
      [46, 53, 58, 62, 65, 74], // Bbmaj7
      [41, 48, 53, 57, 60, 72], // Fmaj7
      [45, 52, 57, 62, 64, 73], // A7sus4 -> A major shimmer
    ];
    // Shimmering heavenly harp / bell aura-farming arpeggio
    const harpSeq = [74, 77, 81, 86, 81, 77, 74, 72, 74, 77, 81, 88, 86, 81, 77, 76];
    let step = 0;
    const stepMs = 420; // Slow, heavy, goosebump-inducing aura-farming tempo

    const tick = () => {
      if (!this.ctx || this.currentTrack !== 'god_aura') return;
      const now = this.ctx.currentTime;
      const chordIdx = Math.floor(step / 8) % chords.length;
      const chord = chords[chordIdx];

      // 1. Massive Cathedral Angelic Choir Swell every 8 steps!
      if (step % 8 === 0) {
        chord.forEach((midi, idx) => {
          const osc1 = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          osc1.type = idx === 0 ? 'sine' : 'sawtooth';
          osc2.type = 'triangle';
          const freq = midiToFreq(midi);
          osc1.frequency.setValueAtTime(freq, now);
          osc2.frequency.setValueAtTime(freq * 1.004, now); // lush detuned choir shimmer

          const flt = this.ctx.createBiquadFilter();
          flt.type = 'lowpass';
          flt.frequency.setValueAtTime(idx === 0 ? 320 : 1450, now);
          flt.frequency.linearRampToValueAtTime(idx === 0 ? 260 : 2400, now + 1.8);
          flt.Q.value = 1.6;

          const g = this.ctx.createGain();
          const peak = idx === 0 ? 0.22 : 0.055;
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(peak, now + 0.85);
          g.gain.setValueAtTime(peak * 0.9, now + 2.4);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 3.55);

          osc1.connect(flt);
          osc2.connect(flt);
          flt.connect(g);
          g.connect(this.musicGain);
          g.connect(this.reverbNode);
          osc1.start(now);
          osc2.start(now);
          osc1.stop(now + 3.6);
          osc2.stop(now + 3.6);
        });
      }

      // 2. Heavy Booming Aura-Farming 808 Sub-Bass Impact on Beats 0, 3, 6!
      if (step % 8 === 0 || step % 8 === 3 || step % 8 === 6) {
        const sub = this.ctx.createOscillator();
        sub.type = 'sine';
        const rootFreq = midiToFreq(chord[0] - 12);
        sub.frequency.setValueAtTime(rootFreq * 2.1, now);
        sub.frequency.exponentialRampToValueAtTime(Math.max(32, rootFreq), now + 0.16);
        const sg = this.ctx.createGain();
        sg.gain.setValueAtTime(0.0001, now);
        sg.gain.linearRampToValueAtTime(step % 8 === 0 ? 0.34 : 0.24, now + 0.02);
        sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
        sub.connect(sg);
        sg.connect(this.musicGain);
        sub.start(now);
        sub.stop(now + 0.88);
      }

      // 3. Ethereal High Angelic Soprano Voice Shimmer on Beat 4!
      if (step % 8 === 4) {
        const hi = this.ctx.createOscillator();
        hi.type = 'sine';
        hi.frequency.setValueAtTime(midiToFreq(chord[5] + 12), now);
        const hg = this.ctx.createGain();
        hg.gain.setValueAtTime(0.0001, now);
        hg.gain.linearRampToValueAtTime(0.065, now + 0.45);
        hg.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);
        hi.connect(hg);
        hg.connect(this.reverbNode);
        hg.connect(this.musicGain);
        hi.start(now);
        hi.stop(now + 1.95);
      }

      // 4. Shimmering Golden Celestial Harp / Bell Arpeggio
      const note = harpSeq[step % harpSeq.length];
      const bell = this.ctx.createOscillator();
      bell.type = 'triangle';
      bell.frequency.setValueAtTime(midiToFreq(note), now);
      const bg = this.ctx.createGain();
      bg.gain.setValueAtTime(0.0001, now);
      bg.gain.linearRampToValueAtTime(0.06, now + 0.015);
      bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      bell.connect(bg);
      bg.connect(this.musicGain);
      bg.connect(this.reverbNode);
      bell.start(now);
      bell.stop(now + 0.68);

      step++;
    };

    tick();
    this.activeMusicTimer = setInterval(tick, stepMs);
  }

  // ==========================================================================
  // SFX & VOICE BLIPS
  // ==========================================================================
  playUiMove() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.045);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  playUiConfirm() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 783.99].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.055);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.13, now + i * 0.055);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 0.14);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.16);
    });
  }

  playUiCancel() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.09);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.12, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  playSaveChime() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [587.33, 739.99, 880, 1174.66].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.075);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.14, now + i * 0.075);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.075 + 0.45);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now + i * 0.075);
      osc.stop(now + i * 0.075 + 0.48);
    });
  }

  playVoiceBlip(voice = 'narrator') {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const presets = {
      narrator: { freq: 310, spread: 24, type: 'triangle', dur: 0.036, vol: 0.08 },
      rowan:    { freq: 365, spread: 34, type: 'triangle', dur: 0.038, vol: 0.09 },
      marlowe:  { freq: 470, spread: 55, type: 'square',   dur: 0.034, vol: 0.065 },
      vex:      { freq: 560, spread: 90, type: 'sawtooth', dur: 0.032, vol: 0.055 },
      gideon:   { freq: 240, spread: 25, type: 'sine',     dur: 0.045, vol: 0.1 },
      listener: { freq: 185, spread: 40, type: 'sawtooth', dur: 0.052, vol: 0.075 },
      warden:   { freq: 145, spread: 20, type: 'sawtooth', dur: 0.058, vol: 0.1 },
      duchess:   { freq: 520, spread: 45, type: 'triangle', dur: 0.044, vol: 0.09 },
      sovereign: { freq: 98,  spread: 14, type: 'sawtooth', dur: 0.075, vol: 0.13 },
      troll:     { freq: 118, spread: 22, type: 'sawtooth', dur: 0.062, vol: 0.12 },
      firefly:   { freq: 620, spread: 70, type: 'sine',     dur: 0.032, vol: 0.085 },
      shopkeeper:{ freq: 510, spread: 60, type: 'triangle', dur: 0.034, vol: 0.085 },
      crazy:     { freq: 680, spread: 190,type: 'square',   dur: 0.028, vol: 0.06 },
      homeless:  { freq: 215, spread: 30, type: 'triangle', dur: 0.046, vol: 0.085 },
      cop:       { freq: 295, spread: 28, type: 'square',   dur: 0.040, vol: 0.075 },
      stoner:    { freq: 255, spread: 58, type: 'sine',     dur: 0.054, vol: 0.095 },
      frog:      { freq: 195, spread: 45, type: 'triangle', dur: 0.050, vol: 0.095 },
    };
    const p = presets[voice] || presets.narrator;
    const osc = this.ctx.createOscillator();
    osc.type = p.type;
    osc.frequency.setValueAtTime(p.freq + (Math.random() - 0.5) * p.spread, now);
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.value = 1400;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(p.vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);
    osc.connect(flt);
    flt.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + p.dur + 0.01);
  }

  playCoin() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [987.77, 1318.51].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(f, now + i * 0.07);
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.value = 2600;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.09, now + i * 0.07);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 0.24);
      osc.connect(flt);
      flt.connect(g);
      g.connect(this.sfxGain);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.26);
    });
  }

  playPoliceSiren() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.linearRampToValueAtTime(980, now + 0.22);
    osc.frequency.linearRampToValueAtTime(620, now + 0.44);
    osc.frequency.linearRampToValueAtTime(980, now + 0.66);
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = 1100;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.05);
    g.gain.setValueAtTime(0.14, now + 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);
    osc.connect(flt);
    flt.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.8);
  }

  playGunshot(isShotgun = false) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const dur = isShotgun ? 0.34 : 0.22;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * (isShotgun ? 0.08 : 0.045)));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(isShotgun ? 2400 : 3200, now);
    flt.frequency.exponentialRampToValueAtTime(180, now + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(isShotgun ? 0.55 : 0.42, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(this.sfxGain);
    src.start(now);

    const punch = this.ctx.createOscillator();
    punch.type = 'triangle';
    punch.frequency.setValueAtTime(isShotgun ? 140 : 190, now);
    punch.frequency.exponentialRampToValueAtTime(28, now + 0.16);
    const pg = this.ctx.createGain();
    pg.gain.setValueAtTime(0.45, now);
    pg.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    punch.connect(pg);
    pg.connect(this.sfxGain);
    punch.start(now);
    punch.stop(now + 0.2);
  }

  playBodyExplosion() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.55);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.14));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(950, now);
    flt.frequency.exponentialRampToValueAtTime(85, now + 0.52);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.55, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.54);
    src.connect(flt);
    flt.connect(g);
    g.connect(this.sfxGain);
    src.start(now);

    const sub = this.ctx.createOscillator();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(96, now);
    sub.frequency.exponentialRampToValueAtTime(22, now + 0.42);
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.42, now);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    sub.connect(sg);
    sg.connect(this.sfxGain);
    sub.start(now);
    sub.stop(now + 0.48);
  }

  playCarHorn() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [349.23, 440.0].forEach((f) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.value = 900;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      osc.connect(flt);
      flt.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.26);
    });
  }

  playSlashHit(heavy = false) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    // Sharp metallic slash + visceral impact thump
    const len = Math.floor(this.ctx.sampleRate * (heavy ? 0.24 : 0.16));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.055));
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(heavy ? 1800 : 1200, now);
    flt.frequency.exponentialRampToValueAtTime(220, now + 0.16);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(heavy ? 0.36 : 0.24, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + (heavy ? 0.24 : 0.16));
    src.connect(flt);
    flt.connect(g);
    g.connect(this.sfxGain);
    src.start(now);

    const thump = this.ctx.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(heavy ? 150 : 115, now);
    thump.frequency.exponentialRampToValueAtTime(32, now + 0.18);
    const tg = this.ctx.createGain();
    tg.gain.setValueAtTime(heavy ? 0.42 : 0.28, now);
    tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    thump.connect(tg);
    tg.connect(this.sfxGain);
    thump.start(now);
    thump.stop(now + 0.22);
  }

  playPlayerHurt() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.2);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  playHeal() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.05);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.11, now + i * 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.05 + 0.22);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + 0.25);
    });
  }

  playFootstep() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(75 + Math.random() * 25, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.045);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.05, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }
}

export const audio = new AudioEngine();
