import { NEXO } from '../lib/school';
import { Signature } from './Marca';

type Text = [pt: string, en: string];
const shelves: [Text, [string, Text][]][] = [
  [
    ['Aulas', 'Lessons'],
    [
      ['/mapa/', ['Por capítulo', 'By chapter (PT)']],
      ['/trilhas/', ['Por matéria', 'By subject (PT)']],
      ['/programa/', ['Por tamanho', 'By size (PT)']],
      ['/certificado/', ['Certificado', 'Certificate (PT)']],
    ],
  ],
  [
    ['Experimentos', 'Experiments'],
    [
      ['/laboratorios/', ['Todos os experimentos', 'All experiments (PT)']],
      ['/escala/', ['Régua do Universo', 'Scale of the Universe']],
      ['/universo/', ['História do Universo', 'History of the Universe (PT)']],
      ['/explorador/', ['Explorador', 'Explorer (PT)']],
      ['/guia/', ['Guia de Saturno', 'Saturn guide']],
    ],
  ],
  [
    ['Sobre', 'About'],
    [
      ['/fontes/', ['Fontes e créditos', 'Sources and credits (PT)']],
      [NEXO, ['NEXO Research Institute', 'NEXO Research Institute']],
    ],
  ],
];

export function Footer({ lang = 0 }: { lang?: 0 | 1 }) {
  return (
    <footer className="nx-foot">
      <div className="foot">
        <div className="nx-foot-brand">
          <Signature />
          <p lang="en">Nature, Exploration &amp; Origins</p>
          <p>
            {lang
              ? 'Cosmos do Zero is the open school of the NEXO Research Institute.'
              : 'O Cosmos do Zero é a escola aberta do NEXO Research Institute.'}
          </p>
        </div>
        {shelves.map(([title, links]) => (
          <nav key={title[0]} aria-label={title[lang]}>
            <h2>{title[lang]}</h2>
            <ul>
              {links.map(([href, name]) => (
                <li key={href}>
                  <a href={href}>{name[lang]}</a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
