import { useScene } from './memoria';
import { itinerary } from '../journey/bridges';
export function ReturnLink({ number, title }: { number: number; title: string }) {
  return (
    <a className="return-sky" href={'/#aula-' + number}>
      <span aria-hidden>←</span>
      <span>
        Voltar à experiência <strong>{title}</strong>
      </span>
    </a>
  );
}
export function Resume({ children }: { children?: React.ReactNode }) {
  const n = useScene(itinerary);
  return n ? (
    <a className="return-sky" href={'/#aula-' + n}>
      Continuar a viagem · Aula {n} →
    </a>
  ) : (
    (children ?? null)
  );
}
