import { useState } from 'react';
import Experimento from './Experimento';
export type Demonstration = { n: number; title: string; gesture: string[]; invite: string };
export function LaboratoryIntro({ demo }: { demo: Demonstration }) {
  const [open, set] = useState(false);
  return (
    <div className="lab-entry">
      <button
        type="button"
        className="btn dark"
        aria-controls="visual-lab"
        aria-expanded={open}
        onClick={() => set(!open)}
      >
        {open ? 'Fechar experiência' : 'Experimentar sem fórmulas'}
      </button>
      <a className="btn ghost" href="#medidas">
        Ver as medidas
      </a>
      <div className={open ? 'ex' : undefined} id="visual-lab" hidden={!open}>
        {open && (
          <article className="ex-wide" id={'aula-' + demo.n}>
            <div className="ex-copy">
              <h3>{demo.title}</h3>
              <p>{demo.invite}</p>
            </div>
            <Experimento n={demo.n} act={demo.gesture} title={demo.title} />
            <a href={'/#aula-' + demo.n}>Continuar na viagem</a>
          </article>
        )}
      </div>
    </div>
  );
}
