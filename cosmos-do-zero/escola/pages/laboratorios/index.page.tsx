import { Lead, Meta } from '../../src/components/Frame';
import { MetodoPesquisa } from '../../src/components/pesquisa/MetodoPesquisa';
import { labArt } from '../../src/lib/labArt';
import { labs } from '../../src/lib/model';
import { specials } from '../../src/observatorio/capitulos';
import { Picture } from '../../src/observatorio/Quadro';

const groups = [
  ['Mecânica e campos', 0, 5],
  ['Relatividade e gravitação', 5, 9],
  ['Cosmologia', 9, 15],
] as const;
const places = [
  { href: '/#filme', name: 'O Último Raio', about: 'Apague o Sol e conduza o filme até a última luz.', src: '/luz/horizonte.webp' },
  { href: '/escala/', name: 'Régua do Universo', about: 'Role do próton ao horizonte do Universo.', n: 58 },
  { href: '/universo/', name: 'História do Universo', about: 'Do começo até hoje, em oito cenas.', n: 73 },
  { href: '/explorador/', name: 'Explorador', about: 'Gire planetas e atravesse galáxias.', n: 7 },
  { href: '/guia/', name: 'Guia de Saturno', about: 'Uma visita guiada em português e inglês.', src: '/viagem/saturno-1200.webp' },
];

export default function LabList() {
  return (
    <>
      <Meta title="Experimentos" desc="Cenas e simuladores para mexer com a física do Universo, da gravidade à luz mais antiga." />
      <Lead title="Experimentos" text="Mexa em uma coisa e veja o que muda." />
      <section className="wrap nx-shelf" aria-labelledby="grandes">
        <h2 id="grandes">Para passear</h2>
        <div className="nx-tiles nx-tiles-wide">
          {places.map(({ href, name, about, n, src }) => (
            <a className="nx-tile" key={href} href={href}>
              <Picture n={n} src={src} />
              <strong>{name}</strong>
              <span>{about}</span>
            </a>
          ))}
        </div>
      </section>
      <section className="wrap nx-shelf" aria-labelledby="mudancas">
        <h2 id="mudancas">Mude uma coisa só</h2>
        <div className="nx-tiles">
          {Object.entries(specials).map(([n, name]) => (
            <a className="nx-tile" key={n} href={'/#aula-' + n}>
              <Picture n={+n} />
              <strong>{name}</strong>
            </a>
          ))}
        </div>
      </section>
      <section className="wrap nx-shelf" aria-labelledby="simuladores">
        <h2 id="simuladores">Simuladores com medidas</h2>
        <p>Aqui aparecem números e gráficos. Mude os valores, guarde uma referência e compare os resultados.</p>
        {groups.map(([name, a, b]) => (
          <div key={name} className="lab-group">
            <h3>{name}</h3>
            <div className="index-grid">
              {labs.slice(a, b).map((m) => (
                <a className="index-card" key={m.id} href={'/laboratorios/' + m.id + '/'}>
                  <Picture n={labArt[m.id]} />
                  <h4>{m.title}</h4>
                  <p>{m.description}</p>
                </a>
              ))}
            </div>
          </div>
        ))}
      </section>
      <MetodoPesquisa />
    </>
  );
}
