import { birthAge } from './physics';
import { sources } from './book';
const duration = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

// The simple power law is a local approximation. Never extrapolate it to the
// massive second star in the journey. Both bars refer to central H burning.
export function StarClocks({ mass, simple }: { mass: number; simple: number }) {
  const geneva = birthAge(mass);
  return (
    <figure className="star-clocks">
      <figcaption>
        <strong>Dois modelos, a mesma massa inicial</strong>
        <span>
          Fusão de hidrogênio no centro · {duration.format(mass)}{' '}
          {mass === 1 ? 'massa solar' : 'massas solares'}
        </span>
      </figcaption>
      {(
        [
          ['Estimativa simples', simple],
          ['Modelo de Genebra', geneva],
        ] as const
      ).map(([name, years]) => (
        <div key={name} className="clock-line">
          <span>{name}</span>
          <b>{duration.format(years)} bilhões de anos</b>
          <span aria-hidden="true">
            <i style={{ width: years * 10 + '%' }} />
          </span>
        </div>
      ))}
      <p>
        A estimativa simples parte de 10 bilhões de anos para uma massa solar e usa uma regra aproximada para o
        brilho. A simulação de Genebra acompanha as mudanças no interior da estrela, com composição próxima à
        solar e sem rotação.
      </p>
      <p>As barras medem a duração de uma fase. A idade atual do Sol é outra medida.</p>
      <a href={sources.tracks[1]}>Modelos de Genebra · tabela 2 ↗</a>
    </figure>
  );
}
