import { useState, useEffect, useRef } from 'react';

export function Atmosphere({ en = false }: { en?: boolean }) {
  const sound = useRef<AudioContext | null>(null);
  const [playing, set] = useState(false);
  useEffect(() => {
    function hide() {
      if (document.hidden) {
        sound.current?.suspend();
        set(false);
      }
    }
    document.addEventListener('visibilitychange', hide);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      sound.current?.close();
    };
  }, []);
  async function toggle() {
    if (!sound.current) {
      const ac = (sound.current = new AudioContext());
      const master = ac.createGain();
      master.gain.setValueAtTime(0, ac.currentTime);
      master.gain.linearRampToValueAtTime(0.068, ac.currentTime + 1.4);
      master.connect(ac.destination);
      [110, 164.81, 220.1, 277.18, 329.65, 493.88].forEach((hz, i) => {
        const note = ac.createOscillator(),
          amp = ac.createGain(),
          lfo = ac.createOscillator(),
          mod = ac.createGain();
        note.frequency.value = hz;
        lfo.frequency.value = 0.044 + i * 0.016;
        mod.gain.value = 0.22 / (i + 1);
        amp.gain.value = 0.27 / (i + 1);
        lfo.connect(mod).connect(amp.gain);
        note.connect(amp).connect(master);
        note.start();
        lfo.start();
      });
    }
    if (playing) await sound.current.suspend();
    else await sound.current.resume();
    set(!playing);
  }
  return (
    <button
      type="button"
      className="sound"
      onClick={toggle}
      aria-pressed={playing}
      title={en ? 'Ambient score' : 'Trilha ambiente'}
      aria-label={en ? 'Ambient score' : 'Trilha ambiente'}
    >
      <i />
      <i />
      <i />
      <i />
      <i />
    </button>
  );
}
