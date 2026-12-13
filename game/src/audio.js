// BENTENG PASANG — tiny WebAudio synth: clicks, hits, splashes, fanfares.
window.BP = window.BP || {};
BP.audio = {
  ctx: null, muted: false,
  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); }
      catch (e) { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  },
  tone(freq, dur, type, vol, slideTo, delay) {
    if (this.muted) return;
    const ctx = this.ensure(); if (!ctx) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type || "sine"; osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol || 0.08, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  },
  noise(dur, vol, delay) { // filtered noise burst = splash / boom
    if (this.muted) return;
    const ctx = this.ensure(); if (!ctx) return;
    const t0 = ctx.currentTime + (delay || 0);
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buffer;
    const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 900;
    const gain = ctx.createGain(); gain.gain.value = vol || 0.12;
    src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
    src.start(t0);
  },
  play(name) {
    if (this.muted) return;
    switch (name) {
      case "click": this.tone(660, 0.05, "triangle", 0.05); break;
      case "select": this.tone(520, 0.07, "triangle", 0.06, 780); break;
      case "move": this.tone(300, 0.09, "sine", 0.05, 420); break;
      case "attack": this.noise(0.12, 0.14); this.tone(180, 0.12, "square", 0.05, 70); break;
      case "ability": this.tone(440, 0.18, "sawtooth", 0.05, 880); break;
      case "heal": this.tone(523, 0.16, "sine", 0.07); this.tone(784, 0.2, "sine", 0.07, null, 0.1); break;
      case "fall": this.tone(320, 0.3, "triangle", 0.09, 60); break;
      case "splash": this.noise(0.35, 0.08); break;
      case "flood": this.noise(0.7, 0.16); this.tone(110, 0.6, "sine", 0.08, 55); break;
      case "warn": this.tone(880, 0.14, "square", 0.06); this.tone(880, 0.14, "square", 0.06, null, 0.18); break;
      case "boom": this.noise(0.5, 0.22); this.tone(70, 0.5, "sine", 0.14, 35); break;
      case "victory": [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.28, "triangle", 0.09, null, i * 0.14)); break;
      case "defeat": [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.34, "triangle", 0.09, null, i * 0.18)); break;
      case "relic": this.tone(1046, 0.2, "sine", 0.08); this.tone(1318, 0.3, "sine", 0.08, null, 0.12); break;
    }
  },
  toggleMute() { this.muted = !this.muted; return this.muted; },
};
