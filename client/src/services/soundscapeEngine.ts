// Web Audio API ambient synthesis engine
// Generates soothing pink noise for rain, low-frequency wave modulation for ocean surf,
// filtered breathy wind, and soft harmonic chimes with zero external audio assets.

class SoundscapeEngine {
  private ctx: AudioContext | null = null;
  private rainGain: GainNode | null = null;
  private oceanGain: GainNode | null = null;
  private forestGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private isRunning = false;

  private init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new AudioCtx();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);

    // Rain Node (Pink noise + low-pass filter)
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.setValueAtTime(0, this.ctx.currentTime);
    const rainNoise = this.createNoiseNode('pink');
    const rainFilter = this.ctx.createBiquadFilter();
    rainFilter.type = 'lowpass';
    rainFilter.frequency.setValueAtTime(1200, this.ctx.currentTime);
    rainNoise.connect(rainFilter);
    rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.masterGain);

    // Ocean Node (Brown noise + slow LFO swell)
    this.oceanGain = this.ctx.createGain();
    this.oceanGain.gain.setValueAtTime(0, this.ctx.currentTime);
    const oceanNoise = this.createNoiseNode('brown');
    const oceanFilter = this.ctx.createBiquadFilter();
    oceanFilter.type = 'lowpass';
    oceanFilter.frequency.setValueAtTime(450, this.ctx.currentTime);

    // Ocean LFO modulator (wave cycle ~12s)
    const oceanLFO = this.ctx.createOscillator();
    oceanLFO.frequency.setValueAtTime(0.08, this.ctx.currentTime);
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    oceanLFO.connect(lfoGain);
    lfoGain.connect(this.oceanGain.gain);
    oceanLFO.start();

    oceanNoise.connect(oceanFilter);
    oceanFilter.connect(this.oceanGain);
    this.oceanGain.connect(this.masterGain);

    // Wind Node (Bandpass filtered white noise)
    this.windGain = this.ctx.createGain();
    this.windGain.gain.setValueAtTime(0, this.ctx.currentTime);
    const windNoise = this.createNoiseNode('white');
    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.setValueAtTime(320, this.ctx.currentTime);
    windFilter.Q.setValueAtTime(2.5, this.ctx.currentTime);
    windNoise.connect(windFilter);
    windFilter.connect(this.windGain);
    this.windGain.connect(this.masterGain);

    // Forest / Night Chimes (Gentle high melodic harmonic oscillator)
    this.forestGain = this.ctx.createGain();
    this.forestGain.gain.setValueAtTime(0, this.ctx.currentTime);
    const forestOsc = this.ctx.createOscillator();
    forestOsc.type = 'sine';
    forestOsc.frequency.setValueAtTime(528, this.ctx.currentTime); // 528Hz Solfeggio Love/Peace Frequency
    forestOsc.connect(this.forestGain);
    forestOsc.start();
    this.forestGain.connect(this.masterGain);
  }

  private createNoiseNode(type: 'pink' | 'brown' | 'white'): AudioNode {
    if (!this.ctx) throw new Error('AudioContext missing');
    const bufferSize = 2 * this.ctx.sampleRate;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    let lastOut = 0.0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'white') {
        output[i] = white * 0.15;
      } else if (type === 'pink') {
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
        b6 = white * 0.115926;
      } else if (type === 'brown') {
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 0.4;
      }
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;
    whiteNoise.start(0);
    return whiteNoise;
  }

  public playChime(freq = 432) {
    if (!this.ctx) this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.98, this.ctx.currentTime + 3);

    gain.gain.setValueAtTime(0, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.25, this.ctx.currentTime + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 3.5);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 3.6);
  }

  public setVolume(channel: 'rain' | 'ocean' | 'forest' | 'wind', val: number) {
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const targetGain = channel === 'rain' ? this.rainGain
      : channel === 'ocean' ? this.oceanGain
      : channel === 'forest' ? this.forestGain
      : this.windGain;

    if (targetGain) {
      targetGain.gain.setTargetAtTime(val * 0.35, this.ctx.currentTime, 0.2);
    }
    this.isRunning = true;
  }

  public pauseAll() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [this.rainGain, this.oceanGain, this.forestGain, this.windGain].forEach(g => {
      if (g) g.gain.setTargetAtTime(0, now, 0.2);
    });
    this.isRunning = false;
  }
}

export const soundscapeEngine = new SoundscapeEngine();
