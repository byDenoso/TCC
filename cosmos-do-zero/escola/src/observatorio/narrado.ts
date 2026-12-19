// Cada valor é o fim de uma legenda na gravação, em segundos.
// A posição da cena usa o mesmo intervalo para cada trecho do roteiro.
export function secondsAt(cues: number[], progress: number) {
  const frame = Math.min(1, Math.max(0, progress)) * cues.length;
  const i = Math.min(Math.floor(frame), cues.length - 1),
    start = cues[i - 1] ?? 0;
  return start + (cues[i] - start) * (frame - i);
}
export function positionAt(cues: number[], seconds: number) {
  const i = cues.findIndex((stop) => seconds < stop);
  if (i === -1) return 1;
  const start = cues[i - 1] ?? 0;
  return (i + Math.max(0, seconds - start) / (cues[i] - start)) / cues.length;
}
