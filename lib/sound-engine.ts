import type { MusicId } from './data';

const tempos = { dembow: 96, house: 120, disco: 112, cosmic: 100 };
type ActiveMusic = Exclude<MusicId, 'none' | 'custom'>;
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** Original instrumental arrangements. No recordings, network requests or autoplay. */
export class SoundEngine {
  readonly context: AudioContext;
  readonly analyser: AnalyserNode;
  private bus: GainNode;
  private echo: DelayNode;
  private noise: AudioBuffer;
  private timer?: ReturnType<typeof setInterval>;
  private cursor = 0;
  private next = 0;
  private level = .28;
  private running = false;
  private request = 0;
  constructor(readonly style: ActiveMusic) {
    const Constructor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Constructor) throw new Error('Este navegador no puede reproducir el ambiente musical.');
    this.context = new Constructor();
    this.bus = this.context.createGain(); this.bus.gain.value = 0;
    this.analyser = this.context.createAnalyser(); this.analyser.fftSize = 128;
    const compressor = this.context.createDynamicsCompressor();
    compressor.threshold.value = -20; compressor.knee.value = 20; compressor.ratio.value = 4;
    this.bus.connect(this.analyser); this.analyser.connect(compressor); compressor.connect(this.context.destination);
    this.echo = this.context.createDelay(.8); this.echo.delayTime.value = 60 / tempos[style] * .75;
    const feedback = this.context.createGain(); feedback.gain.value = .21;
    const wet = this.context.createGain(); wet.gain.value = .16;
    this.echo.connect(feedback); feedback.connect(this.echo); this.echo.connect(wet); wet.connect(this.bus);
    this.noise = this.context.createBuffer(1, this.context.sampleRate, this.context.sampleRate);
    const samples = this.noise.getChannelData(0);
    let seed = 8127;
    for (let i = 0; i < samples.length; i++) { seed = (seed * 16807) % 2147483647; samples[i] = seed / 1073741824 - 1; }
  }
  async play() {
    const request = ++this.request;
    await this.context.resume();
    if (request !== this.request) return;
    if (this.context.state !== 'running') throw new Error('No pudimos activar el audio. Toca reproducir para intentarlo de nuevo.');
    if (this.running) return;
    this.running = true; this.cursor = 0; this.next = this.context.currentTime + .04;
    this.bus.gain.setTargetAtTime(this.level, this.context.currentTime, .04);
    const schedule = () => {
      while (this.running && this.next < this.context.currentTime + .16) {
        this.step(this.cursor++, this.next);
        this.next += 60 / tempos[this.style] / 4;
      }
    };
    schedule(); this.timer = setInterval(schedule, 40);
  }
  pause() { this.request++; this.running = false; clearInterval(this.timer); this.timer = undefined; if (this.context.state !== 'closed') this.bus.gain.setTargetAtTime(0, this.context.currentTime, .025); }
  volume(value: number) { this.level = Math.max(0, Math.min(.65, value)); if (this.running) this.bus.gain.setTargetAtTime(this.level, this.context.currentTime, .04); }
  dispose() { this.pause(); void this.context.close(); }
  private tone(time: number, note: number, duration: number, volume: number, wave: OscillatorType = 'triangle', filter = 1800, echo = false) {
    const oscillator = this.context.createOscillator(); const gain = this.context.createGain(); const low = this.context.createBiquadFilter();
    oscillator.type = wave; oscillator.frequency.value = hz(note); low.type = 'lowpass'; low.frequency.setValueAtTime(filter, time); low.frequency.exponentialRampToValueAtTime(Math.max(160, filter * .36), time + duration);
    gain.gain.setValueAtTime(.0001, time); gain.gain.exponentialRampToValueAtTime(volume, time + .012); gain.gain.exponentialRampToValueAtTime(.0001, time + duration);
    oscillator.connect(low); low.connect(gain); gain.connect(this.bus); if (echo) gain.connect(this.echo);
    oscillator.start(time); oscillator.stop(time + duration + .02);
    oscillator.onended = () => { oscillator.disconnect(); low.disconnect(); gain.disconnect(); };
  }
  private kick(time: number, soft = false) {
    const oscillator = this.context.createOscillator(); const gain = this.context.createGain();
    oscillator.frequency.setValueAtTime(150, time); oscillator.frequency.exponentialRampToValueAtTime(43, time + .15);
    gain.gain.setValueAtTime(soft ? .4 : .78, time); gain.gain.exponentialRampToValueAtTime(.0001, time + .3);
    oscillator.connect(gain); gain.connect(this.bus); oscillator.start(time); oscillator.stop(time + .32);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  }
  private percussion(time: number, type: 'hat' | 'clap' | 'rim', strength = 1) {
    const source = this.context.createBufferSource(); const filter = this.context.createBiquadFilter(); const gain = this.context.createGain();
    source.buffer = this.noise; filter.type = type === 'hat' ? 'highpass' : 'bandpass'; filter.frequency.value = type === 'hat' ? 7500 : type === 'rim' ? 1900 : 1400;
    const duration = type === 'hat' ? .055 : type === 'rim' ? .065 : .16;
    gain.gain.setValueAtTime((type === 'hat' ? .11 : .22) * strength, time); gain.gain.exponentialRampToValueAtTime(.0001, time + duration);
    source.connect(filter); filter.connect(gain); gain.connect(this.bus); source.start(time); source.stop(time + duration + .01);
    source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
    if (type === 'rim') this.tone(time, 74, .065, .045, 'sine', 3000);
  }
  private step(index: number, time: number) {
    const step = index % 16; const bar = Math.floor(index / 16); const root = [48, 44, 51, 46][bar % 4]; const sixteenth = 60 / tempos[this.style] / 4;
    if (this.style === 'dembow') {
      if ([0, 6, 8, 14].includes(step)) this.kick(time);
      if ([4, 7, 12, 15].includes(step)) this.percussion(time, 'rim', step % 4 ? .7 : 1);
      if (step % 2 === 0) this.percussion(time + (step % 4 === 2 ? .012 : 0), 'hat', step % 4 ? .6 : .9);
      if ([0, 3, 6, 8, 11, 14].includes(step)) this.tone(time, root - 12 + (step === 11 ? 7 : 0), .19, .2, 'triangle', 550);
      if ([2, 10].includes(step)) [0, 3, 7, 10].forEach(interval => this.tone(time, root + 12 + interval, .42, .026, 'triangle', 1400));
      if (bar % 2 && [1, 6, 10, 14].includes(step)) this.tone(time, root + 24 + [7, 10, 3, 0][[1, 6, 10, 14].indexOf(step)], .25, .07, 'sine', 3600, true);
    } else if (this.style === 'house' || this.style === 'disco') {
      if (step % 4 === 0) this.kick(time);
      if ([4, 12].includes(step)) this.percussion(time, 'clap');
      if (step % 2 === 0) this.percussion(time, 'hat', step % 4 === 2 ? 1 : .4);
      if ([0, 3, 6, 8, 10, 14].includes(step)) this.tone(time, root - 12 + (step === 6 || step === 14 ? 12 : step === 3 ? 7 : 0), .14, .18, 'sawtooth', 650);
      if ([2, 6, 10, 14].includes(step)) [0, 3, 7, 10].forEach(interval => this.tone(time, root + 12 + interval, this.style === 'disco' ? .16 : .38, .031, 'triangle', 2300));
      if (bar % 2 === 0 && [5, 9, 13].includes(step)) this.tone(time, root + 24 + [7, 10, 14][[5, 9, 13].indexOf(step)], .2, .045, 'sine', 4000, true);
    } else {
      if ([0, 8].includes(step)) this.kick(time, true);
      if ([4, 12].includes(step)) this.percussion(time, 'clap', .4);
      if (step % 2 === 0) { this.percussion(time, 'hat', .35); this.tone(time, root + 24 + [0, 7, 12, 10, 3, 7, 14, 12][step / 2], sixteenth * 3, .065, 'sine', 4200, true); }
      if (step === 0) [0, 3, 7].forEach(interval => this.tone(time, root + interval, sixteenth * 14, .028, 'triangle', 1200));
      if ([0, 6, 8, 14].includes(step)) this.tone(time, root - 12, .32, .1, 'sine', 450);
    }
  }
}
