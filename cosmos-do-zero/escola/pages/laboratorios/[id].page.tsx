import { readFileSync } from 'node:fs';
import { opening } from '../../src/observatorio/aberturas';
import { LaboratoryIntro, type Demonstration } from '../../src/observatorio/Laboratorio';
import { Lead, Meta } from '../../src/components/Frame';
import { LabView } from '../../src/components/Laboratory';
import { labs } from '../../src/lib/model';
import { cards } from '../../src/lib/content';
import { relatedLab } from '../../src/lib/lessonVisual';
import { LessonList } from '../../src/components/Catalog';
import type { Card } from '../../src/lib/school';
export function getStaticPaths() {
  return { paths: labs.map((l) => ({ params: { id: l.id } })), fallback: false };
}
export function getStaticProps({ params }: { params: { id: string } }) {
  const intro: Record<string, number> = {
    orbitas: 31,
    gravitacao: 29,
    'n-corpos': 56,
    ondas: 16,
    campos: 25,
    relatividade: 21,
    curvatura: 35,
    lentes: 37,
    'buracos-negros': 50,
    expansao: 65,
    estruturas: 85,
    rotacao: 55,
    'fator-de-escala': 66,
    'energia-escura': 83,
    cmb: 77,
  };
  const n = intro[params.id];
  const row = (file: string) => readFileSync('src/observatorio/' + file + '.txt', 'utf8').split('\n')[n - 1];
  const demo = { n, title: opening(n), gesture: row('gestos').split('|'), invite: row('convites') };
  return { props: { demo, id: params.id, lessons: cards().filter((c) => relatedLab(c.slug) === params.id) } };
}
export default function Lab({ id, lessons, demo }: { id: string; lessons: Card[]; demo: Demonstration }) {
  const l = labs.find((p) => p.id === id)!;
  return (
    <>
      <Meta title={l.title} />
      <div className="bench-title">
        <Lead tag="Laboratório / Simulação didática" title={l.title} text={l.description} />
      </div>
      <div className="wrap">
        <LaboratoryIntro demo={demo} />
      </div>
      <section id="medidas" className={id === 'expansao' ? 'wrap block expansion-block' : 'wrap block'}>
        <LabView key={id} id={id} />
        <aside className="orbit-paper">
          <small>NEXO Research Institute</small>
          <h2>Como os pesquisadores testam isso?</h2>
          <p>
            {['expansao', 'fator-de-escala', 'energia-escura'].includes(id)
              ? 'Veja como as distâncias de supernovas e as medidas do DESI ajudam a reconstruir a expansão do Universo.'
              : 'Veja quais dados, hipóteses e limites entram nas análises do instituto.'}
          </p>
          <a
            href={
              'https://nexoresearch.org/pt/' +
              (['expansao', 'fator-de-escala', 'energia-escura'].includes(id)
                ? 'research/expansion'
                : 'results')
            }
          >
            Explorar a pesquisa ↗
          </a>
        </aside>
        {lessons.length > 0 && (
          <section className="block">
            <h2>Aulas relacionadas</h2>
            <LessonList items={lessons} />
          </section>
        )}
        <a className="text-link" href="/laboratorios/">
          Todos os laboratórios
        </a>
      </section>
    </>
  );
}
