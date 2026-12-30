// Studio-grade procedural Web Audio API synthesizer — zero external audio files or 404s

type Mood = 'town' | 'forest' | 'mountain' | 'coast' | 'swamp' | 'volcanic' | 'dungeon';

export type SoundKind =
  | 'click'
  | 'tab'
  | 'chop'
  | 'mine'
  | 'fish'
  | 'splash'
  | 'hit'
  | 'miss'
  | 'crit'
  | 'bow'
  | 'magic'
  | 'eat'
  | 'potion'
  | 'coin'
  | 'equip'
  | 'smith'
  | 'craft'
  | 'prayer'
  | 'level_up'
  | 'quest_complete'
  | 'teleport'
  | 'error'
  | 'bury'
  | 'fire'
  | 'slam'
  | 'special'
  | 'thunder'
  | 'discover';

interface MoodTheme {
  tempoMs: number;
  chords: number[][]; // 4-chord progression (Hz)
  melody: number[];
  padFilterHz: number;
  pluckWave: OscillatorType;
}

const MOOD_THEMES: Record<Mood, MoodTheme> = {
  town: {
    tempoMs: 560,
    chords: [
      [130.81, 196.0, 261.63, 329.63], // Cmaj
      [146.83, 220.0, 261.63, 349.23], // Dm7
      [110.0, 164.81, 220.0, 261.63],  // Am
      [196.0, 246.94, 293.66, 392.0],  // G
    ],
    melody: [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 440.0, 523.25],
    padFilterHz: 780,
    pluckWave: 'triangle',
  },
  forest: {
    tempoMs: 640,
    chords: [
      [110.0, 164.81, 220.0, 261.63],  // Am
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [130.81, 196.0, 246.94, 329.63], // Cmaj7
      [164.81, 196.0, 246.94, 329.63], // Em
    ],
    melody: [440.0, 523.25, 587.33, 659.25, 523.25, 493.88, 392.0, 440.0],
    padFilterHz: 680,
    pluckWave: 'sine',
  },
  mountain: {
    tempoMs: 610,
    chords: [
      [196.0, 246.94, 293.66, 392.0],  // G
      [164.81, 220.0, 293.66, 329.63], // Em7
      [130.81, 196.0, 261.63, 329.63], // C
      [146.83, 220.0, 293.66, 369.99], // D
    ],
    melody: [392.0, 440.0, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0],
    padFilterHz: 860,
    pluckWave: 'triangle',
  },
  coast: {
    tempoMs: 590,
    chords: [
      [146.83, 220.0, 293.66, 369.99], // D
      [123.47, 185.0, 246.94, 293.66], // Bm
      [196.0, 246.94, 293.66, 392.0],  // G
      [110.0, 164.81, 220.0, 277.18],  // A
    ],
    melody: [587.33, 659.25, 739.99, 783.99, 659.25, 587.33, 493.88, 587.33],
    padFilterHz: 900,
    pluckWave: 'triangle',
  },
  swamp: {
    tempoMs: 740,
    chords: [
      [164.81, 196.0, 246.94, 311.13], // Em(maj7)
      [130.81, 164.81, 196.0, 246.94], // C
      [123.47, 146.83, 185.0, 220.0],  // Bm7
      [146.83, 174.61, 220.0, 246.94], // Dm6
    ],
    melody: [329.63, 349.23, 392.0, 329.63, 293.66, 261.63, 246.94, 329.63],
    padFilterHz: 520,
    pluckWave: 'sine',
  },
  volcanic: {
    tempoMs: 520,
    chords: [
      [146.83, 174.61, 220.0, 293.66], // Dm
      [155.56, 196.0, 233.08, 311.13], // Eb
      [130.81, 155.56, 196.0, 261.63], // Cm
      [110.0, 146.83, 174.61, 220.0],  // A/D tension
    ],
    melody: [293.66, 311.13, 349.23, 440.0, 349.23, 311.13, 293.66, 233.08],
    padFilterHz: 580,
    pluckWave: 'sawtooth',
  },
  dungeon: {
    tempoMs: 780,
    chords: [
      [130.81, 155.56, 196.0, 233.08], // Cm7
      [103.83, 155.56, 196.0, 261.63], // Abmaj7
      [116.54, 155.56, 174.61, 233.08], // Bb
      [98.0, 146.83, 196.0, 233.08],   // Gm
    ],
    melody: [261.63, 311.13, 349.23, 392.0, 349.23, 311.13, 261.63, 233.08],
    padFilterHz: 460,
    pluckWave: 'triangle',
  },
};

class GameAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbSend: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private pinkNoiseBuffer: AudioBuffer | null = null;

  private ambientSource: AudioBufferSourceNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private ambientGain: GainNode | null = null;
  private weatherMode: 'none' | 'rain' | 'snow' | 'fog' = 'none';
  private weatherIntensity = 0;

  private sfxEnabled = true;
  private musicEnabled = true;
  private sfxVol = 0.5;
  private musicVol = 0.28;
  private currentMood: Mood = 'town';
  private musicTimer: number | null = null;
  private beatStep = 0;
  private activeTempoMs = 560;

  private buildNoiseBuffers(ctx: AudioContext) {
    const sr = ctx.sampleRate;
    const len = sr * 2;
    const white = ctx.createBuffer(1, len, sr);
    const wData = white.getChannelData(0);
    for (let i = 0; i < len; i++) {
      wData[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = white;

    const pink = ctx.createBuffer(1, len, sr);
    const pData = pink.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const wn = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + wn * 0.0555179;
      b1 = 0.99332 * b1 + wn * 0.0750759;
      b2 = 0.969 * b2 + wn * 0.153852;
      b3 = 0.8665 * b3 + wn * 0.3104856;
      b4 = 0.55 * b4 + wn * 0.5329522;
      b5 = -0.7616 * b5 - wn * 0.016898;
      pData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + wn * 0.5362) * 0.09;
      b6 = wn * 0.115926;
    }
    this.pinkNoiseBuffer = pink;
  }

  private buildReverbImpulse(ctx: AudioContext): AudioBuffer {
    const sr = ctx.sampleRate;
    const dur = 2.1;
    const len = Math.floor(sr * dur);
    const impulse = ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, 2.75);
        data[i] = (Math.random() * 2 - 1) * env * 0.45;
      }
    }
    return impulse;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        const ctx = new AudioCtx();
        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -16;
        compressor.knee.value = 18;
        compressor.ratio.value = 4;
        compressor.attack.value = 0.008;
        compressor.release.value = 0.18;

        const master = ctx.createGain();
        master.gain.value = 0.92;
        const sfxBus = ctx.createGain();
        sfxBus.gain.value = this.sfxVol;
        const musicBus = ctx.createGain();
        musicBus.gain.value = this.musicVol;

        const reverb = ctx.createConvolver();
        reverb.buffer = this.buildReverbImpulse(ctx);
        const revSend = ctx.createGain();
        revSend.gain.value = 0.34;

        sfxBus.connect(master);
        sfxBus.connect(revSend);
        musicBus.connect(master);
        musicBus.connect(revSend);
        revSend.connect(reverb);
        reverb.connect(master);
        master.connect(ctx.destination);

        this.ctx = ctx;
        this.masterGain = master;
        this.sfxGain = sfxBus;
        this.musicGain = musicBus;
        this.reverbNode = reverb;
        this.reverbSend = revSend;
        this.buildNoiseBuffers(ctx);
        this.syncAmbientLoop();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
    this.startMusicLoop();
    this.syncAmbientLoop();
  }

  public configure(cfg: { sfxEnabled: boolean; musicEnabled: boolean; sfxVolume: number; musicVolume: number }) {
    this.sfxEnabled = cfg.sfxEnabled;
    this.musicEnabled = cfg.musicEnabled;
    this.sfxVol = Math.max(0, Math.min(1, cfg.sfxVolume));
    this.musicVol = Math.max(0, Math.min(1, cfg.musicVolume));
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxEnabled ? this.sfxVol : 0, this.ctx.currentTime, 0.05);
    }
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.musicEnabled ? this.musicVol : 0, this.ctx.currentTime, 0.12);
    }
    if (this.ambientGain && this.ctx) {
      const target = this.sfxEnabled && this.weatherMode !== 'none'
        ? this.weatherIntensity * (this.weatherMode === 'rain' ? 0.11 : 0.05) * this.sfxVol
        : 0;
      this.ambientGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.35);
    }
    if (this.musicEnabled) {
      this.startMusicLoop();
    } else {
      this.stopMusicLoop();
    }
  }

  public setMood(mood: Mood) {
    if (this.currentMood === mood) return;
    this.currentMood = mood;
    const theme = MOOD_THEMES[mood];
    if (theme && this.musicTimer !== null && theme.tempoMs !== this.activeTempoMs) {
      this.stopMusicLoop();
      this.startMusicLoop();
    }
  }

  public setWeatherAmbient(mode: 'none' | 'rain' | 'snow' | 'fog', intensity = 0) {
    const clamped = Math.max(0, Math.min(1, intensity));
    if (mode === this.weatherMode && Math.abs(clamped - this.weatherIntensity) < 0.04) return;
    this.weatherMode = mode;
    this.weatherIntensity = clamped;
    this.syncAmbientLoop();
  }

  private syncAmbientLoop() {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.pinkNoiseBuffer) return;

    if (!this.ambientSource) {
      const src = ctx.createBufferSource();
      src.buffer = this.pinkNoiseBuffer;
      src.loop = true;
      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.value = 1100;
      filt.Q.value = 0.55;
      const gain = ctx.createGain();
      gain.gain.value = 0.0001;
      src.connect(filt);
      filt.connect(gain);
      gain.connect(this.masterGain);
      src.start();
      this.ambientSource = src;
      this.ambientFilter = filt;
      this.ambientGain = gain;
    }

    if (!this.ambientFilter || !this.ambientGain) return;
    const now = ctx.currentTime;
    if (!this.sfxEnabled || this.weatherMode === 'none' || this.weatherIntensity <= 0.03) {
      this.ambientGain.gain.setTargetAtTime(0.0001, now, 0.4);
      return;
    }
    const freq = this.weatherMode === 'rain' ? 1350 : this.weatherMode === 'snow' ? 420 : 280;
    const q = this.weatherMode === 'rain' ? 0.45 : 1.15;
    const level = this.weatherIntensity * (this.weatherMode === 'rain' ? 0.1 : 0.045) * this.sfxVol;
    this.ambientFilter.frequency.setTargetAtTime(freq, now, 0.5);
    this.ambientFilter.Q.setTargetAtTime(q, now, 0.5);
    this.ambientGain.gain.setTargetAtTime(Math.max(0.0001, level), now, 0.45);
  }

  private startMusicLoop() {
    if (this.musicTimer !== null || !this.musicEnabled) return;
    const theme = MOOD_THEMES[this.currentMood];
    this.activeTempoMs = theme.tempoMs;
    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
      const th = MOOD_THEMES[this.currentMood];
      const bar = Math.floor(this.beatStep / 8) % th.chords.length;
      const sub = this.beatStep % 8;
      const chord = th.chords[bar];

      // Beat 0: lush warm low-passed pad chord swell
      if (sub === 0) {
        chord.forEach((f, idx) => {
          this.playPadNote(f, (th.tempoMs * 8) / 1000, idx === 0 ? 0.2 : 0.12, th.padFilterHz);
        });
      }

      // Gentle lute / harp arpeggio pluck on alternating beats
      if (sub === 0 || sub === 2 || sub === 3 || sub === 5 || sub === 6) {
        const arpOrder = [0, 1, 2, 3, 2, 1, 3, 2];
        const noteFreq = chord[arpOrder[sub] % chord.length] * (sub >= 5 ? 2 : 1);
        this.playPluckNote(noteFreq, 1.35, th.pluckWave, sub === 0 ? 0.24 : 0.15);
      }

      // Expressive wooden flute melody line drifting every other phrase
      if ((bar % 2 === 0 && (sub === 1 || sub === 4)) || (bar % 2 === 1 && sub === 2)) {
        const mIdx = (bar * 2 + (sub >= 4 ? 1 : 0) + (this.beatStep % 3 === 0 ? 1 : 0)) % th.melody.length;
        this.playFluteNote(th.melody[mIdx], 1.75, 0.14);
      }

      this.beatStep = (this.beatStep + 1) % 64;
    }, this.activeTempoMs);
  }

  public stopMusicLoop() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playPadNote(freq: number, dur: number, vol: number, cutoffHz: number) {
    const ctx = this.ctx;
    const bus = this.musicGain;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filt = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc2.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 1.003, now);
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(cutoffHz, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.85);
    gain.gain.setValueAtTime(vol * 0.82, now + dur * 0.72);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.35);
    osc.connect(filt);
    osc2.connect(filt);
    filt.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + dur + 0.4);
    osc2.stop(now + dur + 0.4);
  }

  private playPluckNote(freq: number, dur: number, type: OscillatorType, vol: number) {
    const ctx = this.ctx;
    const bus = this.musicGain;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filt = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(2200, now);
    filt.frequency.exponentialRampToValueAtTime(480, now + dur * 0.85);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(filt);
    filt.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  }

  private playFluteNote(freq: number, dur: number, vol: number) {
    const ctx = this.ctx;
    const bus = this.musicGain;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    lfo.frequency.setValueAtTime(4.8, now);
    lfoGain.gain.setValueAtTime(3.2, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.22);
    gain.gain.setValueAtTime(vol * 0.88, now + dur * 0.65);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.08);
    lfo.stop(now + dur + 0.08);
  }

  public play(kind: SoundKind) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    const out = this.sfxGain;
    if (!ctx || !out) return;
    const now = ctx.currentTime;
    const v = 0.42;

    const tone = (freq: number, endFreq: number, dur: number, type: OscillatorType, vol = 1, delay = 0) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + delay);
      osc.frequency.exponentialRampToValueAtTime(Math.max(28, endFreq), now + delay + dur);
      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.linearRampToValueAtTime(Math.max(0.001, v * vol), now + delay + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.03);
    };

    const noise = (
      dur: number,
      filterType: BiquadFilterType,
      freqStart: number,
      freqEnd: number,
      vol = 0.5,
      q = 1.2,
      delay = 0,
      usePink = false
    ) => {
      const buf = usePink ? this.pinkNoiseBuffer : this.noiseBuffer;
      if (!buf) return;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filt = ctx.createBiquadFilter();
      filt.type = filterType;
      filt.frequency.setValueAtTime(Math.max(40, freqStart), now + delay);
      filt.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + delay + dur);
      filt.Q.setValueAtTime(q, now + delay);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.linearRampToValueAtTime(Math.max(0.001, v * vol), now + delay + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
      src.connect(filt);
      filt.connect(gain);
      gain.connect(out);
      src.start(now + delay, Math.random() * 0.4, dur + 0.04);
      src.stop(now + delay + dur + 0.05);
    };

    switch (kind) {
      case 'click':
        tone(620, 460, 0.045, 'triangle', 0.28);
        break;
      case 'tab':
        tone(490, 620, 0.055, 'sine', 0.24);
        break;
      case 'equip':
        noise(0.09, 'bandpass', 1200, 600, 0.35, 2.0);
        tone(420, 620, 0.09, 'triangle', 0.32, 0.02);
        break;
      case 'chop':
        noise(0.09, 'bandpass', 540, 220, 0.65, 2.2);
        tone(165, 62, 0.13, 'triangle', 0.62);
        tone(96, 48, 0.09, 'square', 0.24, 0.012);
        break;
      case 'mine':
        noise(0.06, 'highpass', 2400, 1400, 0.42, 1.5);
        tone(1180 + Math.random() * 140, 720, 0.16, 'triangle', 0.52);
        tone(2240, 1680, 0.14, 'sine', 0.32, 0.01);
        break;
      case 'fish':
      case 'splash':
        noise(0.24, 'bandpass', 950, 320, 0.42, 1.4);
        tone(290, 520, 0.1, 'sine', 0.35);
        tone(520, 175, 0.22, 'sine', 0.42, 0.06);
        break;
      case 'hit':
        noise(0.11, 'bandpass', 980, 260, 0.72, 1.1);
        tone(175, 52, 0.15, 'sawtooth', 0.5);
        tone(115, 42, 0.14, 'sine', 0.55);
        break;
      case 'crit':
        noise(0.16, 'bandpass', 1650, 280, 0.85, 0.9);
        tone(240, 48, 0.22, 'sawtooth', 0.65);
        tone(880, 1180, 0.22, 'triangle', 0.42, 0.015);
        tone(1320, 990, 0.18, 'sine', 0.28, 0.04);
        break;
      case 'miss':
        noise(0.12, 'bandpass', 1800, 520, 0.34, 2.1);
        break;
      case 'bow':
        noise(0.11, 'highpass', 2200, 900, 0.32, 1.4);
        tone(340, 140, 0.14, 'triangle', 0.55);
        tone(680, 260, 0.08, 'sine', 0.22, 0.015);
        break;
      case 'magic':
        noise(0.28, 'bandpass', 1200, 3600, 0.32, 1.8);
        tone(440, 880, 0.24, 'sine', 0.42);
        tone(659.25, 1318.5, 0.26, 'triangle', 0.32, 0.05);
        tone(987.77, 1760, 0.22, 'sine', 0.22, 0.11);
        break;
      case 'eat':
        noise(0.08, 'lowpass', 820, 360, 0.38, 1.2);
        tone(280, 180, 0.08, 'triangle', 0.36);
        noise(0.07, 'lowpass', 760, 320, 0.32, 1.2, 0.1);
        tone(320, 210, 0.08, 'triangle', 0.32, 0.1);
        break;
      case 'potion':
        tone(392, 698, 0.22, 'sine', 0.42);
        tone(587.33, 987.77, 0.22, 'sine', 0.34, 0.07);
        noise(0.18, 'bandpass', 1800, 900, 0.2, 2.5, 0.04);
        break;
      case 'coin':
        tone(1174.66, 1174.66, 0.1, 'sine', 0.42);
        tone(1567.98, 1567.98, 0.22, 'sine', 0.46, 0.065);
        tone(2349.32, 2349.32, 0.16, 'triangle', 0.22, 0.065);
        break;
      case 'smith':
        noise(0.07, 'highpass', 2600, 1100, 0.55, 1.2);
        tone(1046.5, 980, 0.36, 'triangle', 0.58);
        tone(1568, 1480, 0.28, 'sine', 0.38, 0.01);
        tone(220, 90, 0.12, 'square', 0.22);
        break;
      case 'craft':
        noise(0.08, 'bandpass', 1000, 520, 0.3, 1.8);
        tone(440, 620, 0.13, 'triangle', 0.4);
        break;
      case 'prayer':
        tone(329.63, 493.88, 0.58, 'sine', 0.38);
        tone(493.88, 659.25, 0.56, 'sine', 0.32, 0.08);
        tone(659.25, 987.77, 0.54, 'triangle', 0.22, 0.16);
        break;
      case 'bury':
        noise(0.18, 'lowpass', 520, 180, 0.52, 0.9, 0, true);
        tone(160, 75, 0.16, 'triangle', 0.4);
        break;
      case 'fire':
        noise(0.28, 'bandpass', 1600, 480, 0.42, 0.9);
        tone(220, 440, 0.22, 'sawtooth', 0.18);
        break;
      case 'teleport':
        noise(0.35, 'bandpass', 600, 3200, 0.38, 1.6);
        tone(293.66, 987.77, 0.42, 'sine', 0.46);
        tone(440, 1318.5, 0.34, 'triangle', 0.32, 0.07);
        break;
      case 'error':
        tone(185, 118, 0.16, 'sawtooth', 0.25);
        tone(142, 96, 0.15, 'triangle', 0.24, 0.06);
        break;
      case 'level_up': {
        const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
        notes.forEach((n, i) => {
          tone(n, n, 0.38, 'triangle', 0.48, i * 0.09);
          tone(n * 0.5, n * 0.5, 0.42, 'sine', 0.26, i * 0.09);
        });
        break;
      }
      case 'quest_complete': {
        const notes = [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66];
        notes.forEach((n, i) => {
          tone(n, n, 0.48, 'triangle', 0.52, i * 0.1);
          tone(n * 0.5, n * 0.5, 0.5, 'sine', 0.24, i * 0.1);
        });
        break;
      }
      case 'slam':
        noise(0.38, 'lowpass', 640, 120, 0.85, 0.8, 0, true);
        tone(110, 32, 0.44, 'sawtooth', 0.68);
        tone(68, 28, 0.52, 'sine', 0.65, 0.02);
        break;
      case 'special':
        noise(0.24, 'bandpass', 900, 2800, 0.55, 1.3);
        tone(260, 680, 0.2, 'sawtooth', 0.46);
        tone(587.33, 180, 0.28, 'triangle', 0.56, 0.07);
        break;
      case 'thunder':
        noise(1.85, 'lowpass', 480, 82, 0.82, 0.6, 0, true);
        noise(0.18, 'bandpass', 1800, 420, 0.55, 1.0);
        tone(82, 28, 1.3, 'triangle', 0.35, 0.08);
        break;
      case 'discover':
        tone(440, 440, 0.24, 'triangle', 0.4);
        tone(554.37, 554.37, 0.28, 'triangle', 0.42, 0.1);
        tone(659.25, 880, 0.46, 'sine', 0.48, 0.2);
        break;
    }
  }
}

export const gameAudio = new GameAudio();
