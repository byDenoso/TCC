// A estrela da Leda: brilha e cresce com o volume real da voz gravada.
export function Estrela({ volume }: { volume: number }) {
  return (
    <svg className="aula-estrela" viewBox="-20 -20 40 40" aria-hidden="true" style={{ ['--v' as string]: volume.toFixed(2) }}>
      <circle r="17" />
      <path d="M0-13C1.6-3.6 3.6-1.6 13 0 3.6 1.6 1.6 3.6 0 13-1.6 3.6-3.6 1.6-13 0-3.6-1.6-1.6-3.6 0-13Z" />
    </svg>
  );
}
