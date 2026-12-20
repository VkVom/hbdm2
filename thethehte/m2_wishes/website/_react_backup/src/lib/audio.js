// =====================================================================
//  AudioManager — Web Audio API for retro SFX + synth flute notes,
//  and HTML5 Audio for background music (BGM).
//  Single shared instance exported as `audio`.
// =====================================================================

import { SFX, ASSETS } from '../config.js';

class AudioManager {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.unlocked = false;
    this.bgm = null;
    this.bgmReady = false;
    this._listeners = new Set();
  }

  // Create AudioContext + master gain. Must be called from a user gesture.
  unlock() {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 1;
    this.master.connect(this.ctx.destination);
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.unlocked = true;
    this._prepareBgm();
  }

  _prepareBgm() {
    if (this.bgm) return;
    try {
      const el = new Audio(ASSETS.music);
      el.loop = true;
      el.preload = 'auto';
      el.volume = 0;
      el.crossOrigin = 'anonymous';
      // Missing file should never crash the app.
      el.addEventListener('canplaythrough', () => (this.bgmReady = true), { once: true });
      el.addEventListener('error', () => (this.bgmReady = false), { once: true });
      this.bgm = el;
    } catch {
      this.bgm = null;
    }
  }

  // Fade BGM in over `dur` seconds to `target` volume.
  startBgm(target = 0.5, dur = 2.2) {
    if (!this.bgm) this._prepareBgm();
    if (!this.bgm) return;
    const play = this.bgm.play();
    if (play && play.catch) play.catch(() => {});
    this._fadeBgm(this.muted ? 0 : target, dur);
    this._targetVol = target;
  }

  _fadeBgm(to, dur) {
    if (!this.bgm) return;
    const el = this.bgm;
    const from = el.volume;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / (dur * 1000));
      el.volume = from + (to - from) * t;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  setMuted(m) {
    this.muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, 0.05);
    }
    if (this.bgm) this._fadeBgm(m ? 0 : this._targetVol || 0.5, 0.4);
    this._listeners.forEach((fn) => fn(m));
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  onMuteChange(fn) {
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }

  // ---- Retro SFX --------------------------------------------------
  play(name) {
    const def = SFX[name];
    if (!def || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = def.type || 'square';
    osc.frequency.setValueAtTime(def.freq, now);
    if (def.sweep) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(30, def.freq + def.sweep),
        now + def.dur
      );
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(def.gain || 0.2, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + def.dur);
    osc.connect(gain).connect(this.master);
    osc.start(now);
    osc.stop(now + def.dur + 0.02);
  }

  // ---- Synth flute note with LFO vibrato --------------------------
  playFlute(freq, dur = 0.9) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    // Vibrato: LFO modulates the oscillator frequency.
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(5.5, now);
    lfoGain.gain.setValueAtTime(freq * 0.012, now);
    lfo.connect(lfoGain).connect(osc.frequency);

    // Soft breathy attack + release envelope.
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.22, now + 0.06);
    gain.gain.setValueAtTime(0.22, now + dur * 0.6);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    // A gentle second harmonic for a fuller flute timbre.
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);
    gain2.gain.setValueAtTime(0.0001, now);
    gain2.gain.exponentialRampToValueAtTime(0.05, now + 0.08);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain).connect(this.master);
    osc2.connect(gain2).connect(this.master);

    osc.start(now);
    osc2.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.05);
    osc2.stop(now + dur + 0.05);
    lfo.stop(now + dur + 0.05);
  }
}

export const audio = new AudioManager();
