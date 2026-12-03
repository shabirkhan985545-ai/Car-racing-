/* audio.js - Procedural Web Audio API Engine, Effects & Synthwave Soundtrack */

class RacingAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.musicGain = null;

    this.soundEnabled = true;
    this.musicEnabled = true;
    this.initialized = false;

    // Continuous vehicle nodes
    this.engineOsc1 = null;
    this.engineOsc2 = null;
    this.engineSub = null;
    this.engineFilter = null;
    this.engineGain = null;

    this.screechGain = null;
    this.screechFilter = null;
    this.nitroGain = null;
    this.nitroFilter = null;

    this.musicTimer = null;
    this.musicStep = 0;
    this.isRacing = false;
  }

  init() {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.soundEnabled ? 0.75 : 0;
      this.sfxGain.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? 0.28 : 0;
      this.musicGain.connect(this.masterGain);

      this._setupEngineNodes();
      this._setupNoiseLoops();
      this._startMusicSequencer();
      this.initialized = true;
    } catch (e) {
      console.warn('WebAudio init failed:', e);
    }
  }

  _createNoiseBuffer(seconds = 2) {
    const length = Math.floor(this.ctx.sampleRate * seconds);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  _setupEngineNodes() {
    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0;

    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.value = 340;
    this.engineFilter.Q.value = 2.4;

    this.engineOsc1 = this.ctx.createOscillator();
    this.engineOsc1.type = 'sawtooth';
    this.engineOsc1.frequency.value = 65;

    this.engineOsc2 = this.ctx.createOscillator();
    this.engineOsc2.type = 'triangle';
    this.engineOsc2.frequency.value = 130;

    this.engineSub = this.ctx.createOscillator();
    this.engineSub.type = 'sine';
    this.engineSub.frequency.value = 32.5;

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.value = 0.45;
    const subGain = this.ctx.createGain();
    subGain.gain.value = 0.55;

    this.engineOsc1.connect(this.engineFilter);
    this.engineOsc2.connect(osc2Gain);
    osc2Gain.connect(this.engineFilter);
    this.engineSub.connect(subGain);
    subGain.connect(this.engineFilter);

    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.sfxGain);

    this.engineOsc1.start();
    this.engineOsc2.start();
    this.engineSub.start();
  }

  _setupNoiseLoops() {
    const noiseBuf = this._createNoiseBuffer(2);

    // Tire screech loop
    const screechSrc = this.ctx.createBufferSource();
    screechSrc.buffer = noiseBuf;
    screechSrc.loop = true;

    this.screechFilter = this.ctx.createBiquadFilter();
    this.screechFilter.type = 'bandpass';
    this.screechFilter.frequency.value = 1350;
    this.screechFilter.Q.value = 6.5;

    this.screechGain = this.ctx.createGain();
    this.screechGain.gain.value = 0;

    screechSrc.connect(this.screechFilter);
    this.screechFilter.connect(this.screechGain);
    this.screechGain.connect(this.sfxGain);
    screechSrc.start();

    // Nitro turbine whoosh loop
    const nitroSrc = this.ctx.createBufferSource();
    nitroSrc.buffer = noiseBuf;
    nitroSrc.loop = true;

    this.nitroFilter = this.ctx.createBiquadFilter();
    this.nitroFilter.type = 'bandpass';
    this.nitroFilter.frequency.value = 450;
    this.nitroFilter.Q.value = 1.6;

    this.nitroGain = this.ctx.createGain();
    this.nitroGain.gain.value = 0;

    nitroSrc.connect(this.nitroFilter);
    this.nitroFilter.connect(this.nitroGain);
    this.nitroGain.connect(this.sfxGain);
    nitroSrc.start();
  }

  setSettings(soundOn, musicOn) {
    this.soundEnabled = soundOn;
    this.musicEnabled = musicOn;
    if (!this.initialized) return;
    const t = this.ctx.currentTime;
    this.sfxGain.gain.setTargetAtTime(soundOn ? 0.75 : 0, t, 0.04);
    this.musicGain.gain.setTargetAtTime(musicOn ? 0.28 : 0, t, 0.08);
  }

  setRacingActive(active) {
    this.isRacing = active;
    if (!this.initialized) return;
    const t = this.ctx.currentTime;
    if (!active) {
      this.engineGain.gain.setTargetAtTime(0, t, 0.08);
      this.screechGain.gain.setTargetAtTime(0, t, 0.05);
      this.nitroGain.gain.setTargetAtTime(0, t, 0.05);
    }
  }

  updateVehicle(rpmNorm, throttle, speedRatio, driftIntensity, nitroActive, braking) {
    if (!this.initialized || !this.isRacing || !this.soundEnabled) return;
    const t = this.ctx.currentTime;

    // Engine frequency & harmonic growl
    const baseFreq = 42 + rpmNorm * 145 + (nitroActive ? 22 : 0);
    this.engineOsc1.frequency.setTargetAtTime(baseFreq, t, 0.03);
    this.engineOsc2.frequency.setTargetAtTime(baseFreq * 2.01, t, 0.03);
    this.engineSub.frequency.setTargetAtTime(baseFreq * 0.5, t, 0.03);

    const cutoff = 260 + rpmNorm * 1500 + (throttle > 0.1 ? 320 : 0) + (nitroActive ? 500 : 0);
    this.engineFilter.frequency.setTargetAtTime(cutoff, t, 0.04);

    const engVol = 0.14 + throttle * 0.14 + rpmNorm * 0.1;
    this.engineGain.gain.setTargetAtTime(engVol, t, 0.04);

    // Tire screech (drift or hard braking at speed)
    const brakeScreech = braking && speedRatio > 0.22 ? 0.45 : 0;
    const screechAmt = Math.min(1, Math.max(driftIntensity, brakeScreech));
    this.screechGain.gain.setTargetAtTime(screechAmt * 0.22, t, 0.04);
    this.screechFilter.frequency.setTargetAtTime(1100 + screechAmt * 650, t, 0.05);

    // Nitro whoosh
    this.nitroGain.gain.setTargetAtTime(nitroActive ? 0.34 : 0, t, 0.05);
    this.nitroFilter.frequency.setTargetAtTime(nitroActive ? 900 + speedRatio * 900 : 400, t, 0.06);
  }

  playCollision(intensity = 0.7) {
    if (!this.initialized || !this.soundEnabled) return;
    const t = this.ctx.currentTime;
    const vol = Math.min(1, Math.max(0.2, intensity));

    // Low thump
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(135, t);
    osc.frequency.exponentialRampToValueAtTime(34, t + 0.18);
    g.gain.setValueAtTime(0.55 * vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.23);

    // Metallic crunch burst
    const src = this.ctx.createBufferSource();
    src.buffer = this._createNoiseBuffer(0.25);
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 950;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.45 * vol, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(this.sfxGain);
    src.start(t);
    src.stop(t + 0.21);
  }

  playTone(freq = 660, duration = 0.12, type = 'sine', gainVal = 0.25) {
    if (!this.initialized || !this.soundEnabled) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  playCountdown(go = false) {
    if (go) {
      this.playTone(880, 0.32, 'sawtooth', 0.3);
      setTimeout(() => this.playTone(1320, 0.35, 'triangle', 0.28), 60);
    } else {
      this.playTone(440, 0.16, 'triangle', 0.24);
    }
  }

  playLapChime() {
    this.playTone(660, 0.12, 'triangle', 0.22);
    setTimeout(() => this.playTone(990, 0.22, 'triangle', 0.24), 90);
  }

  playClick() {
    this.init();
    this.playTone(540, 0.05, 'sine', 0.12);
  }

  _startMusicSequencer() {
    const bassNotes = [55, 55, 65.41, 55, 73.42, 65.41, 82.41, 73.42]; // A1-C2-D2-E2 synthwave groove
    const arpNotes = [220, 261.63, 329.63, 440, 392, 329.63, 293.66, 261.63];

    this.musicTimer = setInterval(() => {
      if (!this.initialized || !this.musicEnabled || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime;
      const step = this.musicStep % 16;
      const noteIdx = Math.floor(step / 2) % bassNotes.length;

      // Kick every 4 steps during racing
      if (this.isRacing && step % 4 === 0) {
        const k = this.ctx.createOscillator();
        const kg = this.ctx.createGain();
        k.type = 'sine';
        k.frequency.setValueAtTime(115, t);
        k.frequency.exponentialRampToValueAtTime(38, t + 0.11);
        kg.gain.setValueAtTime(0.42, t);
        kg.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
        k.connect(kg);
        kg.connect(this.musicGain);
        k.start(t);
        k.stop(t + 0.14);
      }

      // Driving bass pulse
      if (step % 2 === 0) {
        const b = this.ctx.createOscillator();
        const bf = this.ctx.createBiquadFilter();
        const bg = this.ctx.createGain();
        b.type = 'sawtooth';
        b.frequency.setValueAtTime(bassNotes[noteIdx], t);
        bf.type = 'lowpass';
        bf.frequency.setValueAtTime(this.isRacing ? 520 : 310, t);
        bg.gain.setValueAtTime(0.24, t);
        bg.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        b.connect(bf);
        bf.connect(bg);
        bg.connect(this.musicGain);
        b.start(t);
        b.stop(t + 0.17);
      }

      // Synth arp lead
      if (this.isRacing || step % 4 === 2) {
        const a = this.ctx.createOscillator();
        const ag = this.ctx.createGain();
        a.type = 'triangle';
        a.frequency.setValueAtTime(arpNotes[step % arpNotes.length], t);
        ag.gain.setValueAtTime(this.isRacing ? 0.11 : 0.06, t);
        ag.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        a.connect(ag);
        ag.connect(this.musicGain);
        a.start(t);
        a.stop(t + 0.13);
      }

      this.musicStep++;
    }, 135); // ~111 BPM 16th-note groove
  }

  suspend() {
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }
}

window.RacingAudioEngine = RacingAudioEngine;
