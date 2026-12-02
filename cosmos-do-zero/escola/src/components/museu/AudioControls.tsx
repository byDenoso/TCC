import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { stops, type Chapter } from './catalog';
import styles from './AudioControls.module.css';

type Lang = 0 | 1;
type AudioProps = { log: number; lang: Lang; station?: Chapter };
const floor = Math.log10(stops[0].meters);
const ceiling = Math.log10(stops[stops.length - 1].meters);

function createAmbience(Context: typeof AudioContext, log: number, volume: number) {
  const ctx = new Context();
  const gain = ctx.createGain();
  gain.gain.value = 0;
  gain.connect(ctx.destination);
  const pad = ctx.createGain();
  pad.gain.value = 0.92;
  pad.connect(gain);

  // A slow amplitude variation, independent of frame rate.
  const breath = ctx.createOscillator(), depth = ctx.createGain();
  breath.frequency.value = 0.075;
  depth.gain.value = 0.07;
  breath.connect(depth).connect(pad.gain);
  const voices = [0.58, 0.25, 0.17].map(weight => {
    const oscillator = ctx.createOscillator(), level = ctx.createGain();
    level.gain.value = weight;
    oscillator.connect(level).connect(pad);
    return oscillator;
  });
  const intervals = [1, 1.5, 2];
  let lastScale = -1;

  function tune(logMetres: number) {
    const fraction = Math.max(0, Math.min(1, (logMetres - floor) / (ceiling - floor)));
    if (!Number.isFinite(fraction) || Math.abs(fraction - lastScale) < 0.001) return;
    const base = 220 * 2 ** (-1.8 * fraction);
    voices.forEach((oscillator, i) => {
      const pitch = base * intervals[i];
      if (lastScale < 0) oscillator.frequency.value = pitch;
      else oscillator.frequency.setTargetAtTime(pitch, ctx.currentTime, 0.18);
    });
    lastScale = fraction;
  }
  function level(percent: number) {
    gain.gain.setTargetAtTime(0.12 * (percent / 100) ** 1.5, ctx.currentTime, 0.085);
  }

  tune(log);
  level(volume);
  breath.start();
  voices.forEach(oscillator => oscillator.start());
  return {
    tune, level,
    resume: () => ctx.resume(),
    suspend: () => ctx.suspend(),
    stop() {
      if (ctx.state !== 'running') { void ctx.close().catch(() => {}); return; }
      const now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0, now, 0.025);
      for (const oscillator of [breath, ...voices]) oscillator.stop(now + 0.12);
      window.setTimeout(() => { void ctx.close().catch(() => {}); }, 160);
    },
  };
}

const copy = {
  group: ['Áudio da viagem', 'Journey audio'],
  ambience: ['Som ambiente', 'Ambient sound'],
  pitch: ['O som fica mais grave nas escalas maiores.', 'The sound gets deeper at larger scales.'],
  narration: ['Narração', 'Narration'],
  voice: ['Voz do dispositivo em português', 'Device voice in English'],
  noVoice: ['Sem voz local em português neste aparelho. Leia o trecho abaixo.', 'There is no local English voice on this device. Read the passage below.'],
  noSound: ['O áudio está indisponível neste navegador.', 'Audio is unavailable in this browser.'],
  volume: ['Volume do ambiente', 'Ambient volume'],
  opening: ['A viagem começa na escala de uma pessoa. Role para explorar o Universo.', 'The journey begins at human scale. Scroll to explore the Universe.'],
} as const;

function passage(station: Chapter | undefined, lang: Lang) {
  if (!station) return copy.opening[lang];
  const paragraph = station.story[lang].trim();
  // Match a sentence ending, keeping decimal points within numbers.
  return paragraph.match(/^.*?[.!?](?=\s|$)/u)?.[0] ?? paragraph;
}

export default function AudioControls({ log, lang, station }: AudioProps) {
  const ambient = useRef<ReturnType<typeof createAmbience> | null>(null);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const lastCue = useRef('');
  const [sound, setSound] = useState(false);
  const [narration, setNarration] = useState(false);
  const [noSound, setNoSound] = useState(false);
  const [textOnly, setTextOnly] = useState(false);
  const [volume, setVolume] = useState(32);
  const volumeId = useId();
  const text = passage(station, lang);
  const cue = `${lang}/${station?.id ?? 'opening'}/${text}`;

  const cancelVoice = useCallback(() => {
    if (!utterance.current) return;
    utterance.current = null;
    window.speechSynthesis?.cancel();
  }, []);

  const read = useCallback(() => {
    cancelVoice();
    lastCue.current = cue;
    const speech = window.speechSynthesis;
    const locale = lang ? 'en-US' : 'pt-BR';
    const primary = lang ? 'en' : 'pt';
    const localVoices = speech?.getVoices().filter(voice => voice.localService) ?? [];
    const voice = localVoices.find(v => v.lang.replaceAll('_', '-').toLowerCase() === locale.toLowerCase()) ??
      localVoices.find(v => v.lang.split(/[-_]/)[0].toLowerCase() === primary);
    if (!voice || !('SpeechSynthesisUtterance' in window)) {
      setTextOnly(true);
      return;
    }
    try {
      const item = new SpeechSynthesisUtterance(text);
      item.voice = voice;
      item.lang = voice.lang;
      item.rate = 0.94;
      item.onend = () => { if (utterance.current === item) utterance.current = null; };
      item.onerror = () => {
        if (utterance.current !== item) return;
        utterance.current = null;
        setTextOnly(true);
      };
      utterance.current = item;
      setTextOnly(false);
      speech.speak(item);
    } catch {
      utterance.current = null;
      setTextOnly(true);
    }
  }, [cancelVoice, cue, lang, text]);

  useEffect(() => { ambient.current?.tune(log); }, [log]);
  useEffect(() => { ambient.current?.level(volume); }, [volume]);
  useEffect(() => () => {
    ambient.current?.stop();
    ambient.current = null;
    cancelVoice();
  }, [cancelVoice]);

  useEffect(() => {
    if (!sound) return;
    const sync = () => {
      const pad = ambient.current;
      if (!pad) return;
      void (document.hidden ? pad.suspend() : pad.resume()).catch(() => {
        if (ambient.current !== pad) return;
        pad.stop(); ambient.current = null; setSound(false); setNoSound(true);
      });
    };
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [sound]);

  useEffect(() => {
    if (!narration) return;
    let timer = 0;
    const schedule = () => {
      window.clearTimeout(timer);
      if (document.hidden) { cancelVoice(); lastCue.current = ''; return; }
      if (lastCue.current === cue) return;
      cancelVoice();
      // Pass through intermediate stations silently while scrolling quickly.
      timer = window.setTimeout(read, 550);
    };
    const voicesReady = () => {
      if (textOnly) { lastCue.current = ''; schedule(); }
    };
    schedule();
    document.addEventListener('visibilitychange', schedule);
    window.speechSynthesis?.addEventListener('voiceschanged', voicesReady);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', schedule);
      window.speechSynthesis?.removeEventListener('voiceschanged', voicesReady);
    };
  }, [cancelVoice, cue, narration, read, textOnly]);

  async function toggleSound() {
    if (ambient.current) {
      ambient.current.stop(); ambient.current = null;
      setSound(false);
      return;
    }
    const Context = window.AudioContext ?? (window as Window & {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (!Context) { setNoSound(true); return; }
    let pad: ReturnType<typeof createAmbience> | undefined;
    try {
      pad = createAmbience(Context, log, volume);
      ambient.current = pad;
      setNoSound(false); setSound(true);
      await pad.resume();
    } catch {
      if (pad !== undefined && ambient.current !== pad) return;
      pad?.stop(); ambient.current = null;
      setSound(false); setNoSound(true);
    }
  }

  function toggleNarration() {
    setNarration(!narration);
    if (narration) { cancelVoice(); lastCue.current = ''; setTextOnly(false); }
    else read();
  }

  return <div className={styles.audio} role="group" aria-label={copy.group[lang]}>
    <button type="button" aria-pressed={sound} onClick={toggleSound} title={copy.pitch[lang]}>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/>
        {sound ? <path d="M16 8q5 4 0 8m2-11q8 7 0 14"/> : <path d="m17 10 4 4m0-4-4 4"/>}</svg>
      {copy.ambience[lang]}
    </button>
    <button type="button" aria-pressed={narration} onClick={toggleNarration} title={copy.voice[lang]}>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24"><path d="M4 4h16v12H9l-5 4zM8 8h8m-8 4h5"/></svg>
      {copy.narration[lang]}
    </button>
    {sound && <label className={styles.volume} htmlFor={volumeId}>
      {copy.volume[lang]}
      <input id={volumeId} type="range" min="0" max="100" step="1" value={volume}
        aria-valuetext={`${volume}%`} onChange={e => setVolume(e.currentTarget.valueAsNumber)}/>
    </label>}
    {noSound && <small className={styles.message} role="status">{copy.noSound[lang]}</small>}
    {narration && textOnly && <div className={styles.message}>
      <small role="status">{copy.noVoice[lang]}</small><p>{text}</p>
    </div>}
  </div>;
}
