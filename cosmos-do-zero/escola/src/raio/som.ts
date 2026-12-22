import { asset } from '../observatorio/assets';
import type { Mood } from './roteiro';

// Trilha sintetizada na hora e narração cortada das gravações das aulas.
const chords: Record<Mood, { notes: number[]; level: number; bright: number; air: number }> = {
  casa: { notes: [110, 164.8, 220, 277.2, 329.6], level: 0.5, bright: 760, air: 0.05 },
  vazio: { notes: [55, 82.4, 110, 164.8, 185], level: 0.42, bright: 300, air: 0.12 },
  voo: { notes: [73.4, 110, 146.8, 220, 329.6], level: 0.6, bright: 920, air: 0.3 },
  fundo: { notes: [98, 146.8, 196, 246.9, 293.7], level: 0.46, bright: 620, air: 0.06 },
  peso: { notes: [49, 73.4, 98, 116.5, 146.8], level: 0.62, bright: 380, air: 0.16 },
  origem: { notes: [65.4, 130.8, 196, 293.7, 392], level: 0.55, bright: 840, air: 0.26 },
  silencio: { notes: [55, 82.4, 110, 110, 164.8], level: 0, bright: 200, air: 0 },
};
export type Hit = 'apaga' | 'explode' | 'encaixa' | 'acende';

export class Sound {
  private ctx?: AudioContext;
  private master?: GainNode;
  private music?: GainNode;
  private voice?: GainNode;
  private filter?: BiquadFilterNode;
  private air?: GainNode;
  private pads: OscillatorNode[][] = [];
  private files = new Map<string, Promise<AudioBuffer | null>>();
  private loaded = new Map<string, AudioBuffer>();
  private line?: AudioBufferSourceNode;
  private on = true;
  private level = 0;

  // Precisa nascer dentro de um toque: é o que os celulares exigem para liberar o som.
  start(on: boolean) {
    this.on = on;
    if (this.ctx) return;
    try {
      const ctx = (this.ctx = new AudioContext());
      const master = (this.master = ctx.createGain());
      master.gain.value = on ? 1 : 0;
      master.connect(ctx.destination);
      this.voice = ctx.createGain();
      this.voice.gain.value = 1;
      this.voice.connect(master);
      const music = (this.music = ctx.createGain());
      music.gain.value = 0;
      const filter = (this.filter = ctx.createBiquadFilter());
      filter.type = 'lowpass';
      filter.frequency.value = 500;
      const hall = ctx.createConvolver();
      hall.buffer = this.room(ctx);
      const wet = ctx.createGain();
      wet.gain.value = 0.8;
      filter.connect(music);
      filter.connect(hall).connect(wet).connect(music);
      const level = ctx.createGain();
      level.gain.value = 0.24;
      music.connect(level).connect(master);
      this.pads = chords.casa.notes.map((hz, i) => {
        const amp = ctx.createGain(),
          sway = ctx.createOscillator(),
          depth = ctx.createGain();
        amp.gain.value = 0.2 / (1 + i * 0.35);
        sway.frequency.value = 0.05 + i * 0.023;
        depth.gain.value = 0.07 / (1 + i * 0.35);
        sway.connect(depth).connect(amp.gain);
        sway.start();
        amp.connect(filter);
        return [-3.5, 3.5].map((cents) => {
          const o = ctx.createOscillator();
          o.type = i < 2 ? 'triangle' : 'sawtooth';
          o.frequency.value = hz;
          o.detune.value = cents;
          o.connect(amp);
          o.start();
          return o;
        });
      });
      const wind = ctx.createBufferSource();
      wind.buffer = this.noise(ctx, 4);
      wind.loop = true;
      const soft = ctx.createBiquadFilter();
      soft.type = 'bandpass';
      soft.frequency.value = 340;
      soft.Q.value = 0.4;
      this.air = ctx.createGain();
      this.air.gain.value = 0;
      wind.connect(soft).connect(this.air).connect(music);
      wind.start();
    } catch {
      this.ctx = undefined;
    }
  }
  private noise(ctx: AudioContext, seconds: number) {
    const b = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  private room(ctx: AudioContext) {
    const n = ctx.sampleRate * 3,
      b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3 * 0.35;
    }
    return b;
  }
  mood(name: Mood, slow = 1.6) {
    if (!this.ctx || !this.music) return;
    const c = chords[name],
      t = this.ctx.currentTime;
    c.notes.forEach((hz, i) => this.pads[i]?.forEach((o) => o.frequency.setTargetAtTime(hz, t, 0.9)));
    this.level = c.level;
    this.music.gain.setTargetAtTime(c.level, t, name === 'silencio' ? 0.25 : slow);
    this.filter!.frequency.setTargetAtTime(c.bright, t, 1.4);
    this.air!.gain.setTargetAtTime(c.air, t, 1.2);
  }
  // O gesto também se ouve: a trilha abre enquanto a pessoa segura ou arrasta.
  press(amount: number, name: Mood) {
    if (!this.ctx) return;
    this.filter!.frequency.setTargetAtTime(chords[name].bright * (1 + 1.6 * amount), this.ctx.currentTime, 0.15);
  }
  hit(kind: Hit) {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const t = ctx.currentTime,
      amp = ctx.createGain();
    amp.connect(this.master);
    if (kind === 'encaixa') {
      [659.3, 987.8, 1318.5].forEach((hz, i) => {
        const o = ctx.createOscillator(),
          a = ctx.createGain();
        o.frequency.value = hz;
        a.gain.value = 0;
        a.gain.setValueAtTime(0, t + i * 0.07);
        a.gain.linearRampToValueAtTime(0.05, t + i * 0.07 + 0.02);
        a.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.07 + 1.9);
        o.connect(a).connect(this.master!);
        // Antes da hora marcada o ganho vale o padrão. A nota só pode nascer junto com ele.
        o.start(t + i * 0.07);
        o.stop(t + 2.3);
      });
      return;
    }
    const long = kind === 'explode' ? 3.2 : 2;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(kind === 'acende' ? 44 : 110, t);
    o.frequency.exponentialRampToValueAtTime(kind === 'acende' ? 110 : 26, t + long * 0.7);
    amp.gain.setValueAtTime(kind === 'acende' ? 0.02 : 0.5, t);
    if (kind === 'acende') amp.gain.linearRampToValueAtTime(0.26, t + long * 0.6);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + long);
    o.connect(amp);
    o.start(t);
    o.stop(t + long);
    if (kind === 'explode') {
      const n = ctx.createBufferSource(),
        f = ctx.createBiquadFilter(),
        a = ctx.createGain();
      n.buffer = this.noise(ctx, 3);
      f.type = 'lowpass';
      f.frequency.setValueAtTime(1900, t);
      f.frequency.exponentialRampToValueAtTime(90, t + 2.6);
      a.gain.setValueAtTime(0.3, t);
      a.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
      n.connect(f).connect(a).connect(this.master);
      n.start(t);
    }
  }
  load(id: string) {
    if (!this.files.has(id))
      this.files.set(
        id,
        fetch(asset('/narrado/' + id + '.mp3'))
          .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(Error(id))))
          .then((b) => (this.ctx ? this.ctx.decodeAudioData(b) : null))
          .then((b) => {
            if (b) this.loaded.set(id, b);
            else this.files.delete(id);
            return b;
          })
          .catch(() => null),
      );
    return this.files.get(id)!;
  }
  // Devolve falso quando não há som para tocar. A legenda então usa o tempo de leitura.
  say(id: string, from: number, to: number) {
    this.hush();
    const b = this.loaded.get(id);
    if (!this.ctx || !this.on || !b || !this.voice) return false;
    const s = this.ctx.createBufferSource();
    s.buffer = b;
    s.connect(this.voice);
    s.start(0, Math.max(0, from), Math.max(0.05, to - from));
    this.line = s;
    // A trilha recua enquanto alguém fala.
    this.music?.gain.setTargetAtTime(this.level * 0.4, this.ctx.currentTime, 0.2);
    return true;
  }
  hush() {
    try {
      this.line?.stop();
    } catch {
      /* A fala já tinha terminado. */
    }
    this.line = undefined;
  }
  mute(off: boolean) {
    this.on = !off;
    if (off) this.hush();
    if (this.ctx) this.master!.gain.setTargetAtTime(off ? 0 : 1, this.ctx.currentTime, 0.08);
  }
  pause() {
    void this.ctx?.suspend();
  }
  resume() {
    void this.ctx?.resume();
  }
  dispose() {
    this.hush();
    void this.ctx?.close();
    this.ctx = undefined;
  }
}
