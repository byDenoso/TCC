import {bridges} from '../../src/journey/bridges'
import {findStop,route} from '../../src/journey/book'
import { stops, final } from '../../src/components/museu/catalog';
import { Meta } from '../../src/components/Frame';
import { Exercise, StudyTools, PublishedNote } from '../../src/components/Study';
import { Plot } from '../../src/components/Plot';
import { curriculum, renderBody } from '../../src/lib/content';
import { levels, isDiscreteLessonGraph, type Lesson } from '../../src/lib/school';
import { labs } from '../../src/lib/model';
import { LessonScene } from '../../src/components/LessonScene';
import { visualScene } from '../../src/lib/lessonVisual';
export function getStaticPaths() {
  return { paths: curriculum().map(({ meta }) => ({ params: { slug: meta.slug } })), fallback: false };
}
export async function getStaticProps({ params }: { params: { slug: string } }) {
  const all = curriculum(),
    i = all.findIndex((v) => v.meta.slug === params.slug),
    v = all[i];
  const ref = (j: number) => (all[j] ? { slug: all[j].meta.slug, title: all[j].meta.title } : null);
  const chapter = [...stops, final].find(stop => stop.lesson === params.slug);
  const museum = chapter ? { anchor: chapter.anchor, name: chapter.name[0] } : null;
  return {
    props: { museum, lesson: v.meta, html: await renderBody(v.body), prev: ref(i - 1), next: ref(i + 1) },
  };
}
type Ref = { slug: string; title: string } | null;
export default function Article({
  lesson: l,
  museum,
  html,
  prev,
  next,
}: {
  lesson: Lesson;
  museum: { anchor: string; name: string } | null;
  html: string;
  prev: Ref;
  next: Ref;
}) {
  const visual=findStop(bridges[l.slug])
  const lab = labs.find((b) => b.id === l.lab)!;
  return (
    <>
      <Meta title={l.title} desc={l.objective} />
      <div className="wrap article-layout">
        <article className="lesson">
          <header>
            <p className="kicker">
              <a href="/trilhas/">Trilhas</a> /{' '}
              <a href={'/niveis/' + l.level + '/'}>{levels[l.level - 1].name}</a>
            </p>
            <span className="subject">
              {l.subject} · Aula {l.order}
            </span>
            <h1>{l.title}</h1>
            <p className="deck">{l.objective}</p>
            {visual && <a className="jr-related" href={route(visual.id)}>Explorar sem fórmulas · {visual.name} →</a>}
            {museum && <a className="school-museum-return" href={'/#' + museum.anchor}>Ver {museum.name} no Museu</a>}
          </header>
          <LessonScene lesson={l} />
          <StudyTools slug={l.slug} />
          <section id="conceito" className="prose" dangerouslySetInnerHTML={{ __html: html }} />
          <section id="grafico">
            <p className="kicker">Explore a relação</p>
            <h2>Leia o gráfico</h2>
            <Plot
              points={l.graph.points}
              discrete={isDiscreteLessonGraph(l.slug)}
              {...{ xLabel: l.graph.xLabel, yLabel: l.graph.yLabel, caption: l.graph.caption }}
            />
          </section>
          <section className="related">
            <div>
              <p className="kicker">Bancada complementar</p>
              <h3>{lab.title}</h3>
              <p>{lab.description}</p>
            </div>
            <a className="btn dark" href={'/laboratorios/' + l.lab + '/'}>
              Abrir laboratório
            </a>
          </section>
          <Exercise lesson={l} />
          <section id="resumo">
            <h2>Para guardar</h2>
            <p>{l.summary}</p>
            <h3>Referência</h3>
            <a href={l.reference.url}>{l.reference.name} ↗</a>
            {l.level === 6 && (
              <p>
                <a href="https://nexoresearch.org/pt/results/t-05ae703af393">
                  Estudo de caso do NEXO · sensibilidade de um ajuste à seleção por desvio para o vermelho ↗
                </a>
              </p>
            )}
          </section>
          <PublishedNote slug={l.slug} />
          <nav className="lesson-next" aria-label="Sequência didática">
            <div>
              <small>Pré-requisito recomendado</small>
              {prev ? (
                <a href={'/aulas/' + prev.slug + '/'}>{prev.title}</a>
              ) : (
                <p>Operações aritméticas básicas. Esta é a primeira aula.</p>
              )}
            </div>
            <div>
              <small>{next ? 'Próxima aula' : 'Encerramento'}</small>
              <a href={next ? '/aulas/' + next.slug + '/' : '/avaliacao/6/'}>
                {next ? next.title : 'Avaliação de Cosmologia Avançada'}
              </a>
            </div>
          </nav>
        </article>
        <aside className="lesson-aside">
          <p className="kicker">Nesta aula</p>
          {[
            ['visual', visualScene(l.slug) ? 'Cena 3D' : 'Relação física'],
            ['conceito', 'Conceito e cálculo'],
            ['grafico', 'Gráfico interativo'],
            ['exercicio', 'Exercício'],
            ['resumo', 'Resumo e fontes'],
          ].map(([id, t]) => (
            <a href={'#' + id} key={id}>
              {t}
            </a>
          ))}
          <a href={'/niveis/' + l.level + '/'}>Ver a trilha completa</a>
        </aside>
      </div>
    </>
  );
}
