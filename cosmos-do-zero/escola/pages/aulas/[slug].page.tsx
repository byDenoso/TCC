import { useEffect } from 'react';
import { bridges } from '../../src/journey/bridges';
import { findStop, route } from '../../src/journey/book';
import { stops, final } from '../../src/components/museu/catalog';
import { Meta } from '../../src/components/Frame';
import { Exercise, StudyTools, PublishedNote } from '../../src/components/Study';
import { GuidedGraph } from '../../src/components/GuidedGraph';
import { curriculum, renderBody } from '../../src/lib/content';
import { levels } from '../../src/lib/school';
import { labs } from '../../src/lib/model';
import { LessonScene } from '../../src/components/LessonScene';
import { visualScene, type LessonVisualSlug } from '../../src/lib/lessonVisual';
import { firstLook } from '../../src/lib/firstLook';

export function getStaticPaths() {
  return { paths: curriculum().map(({ meta }) => ({ params: { slug: meta.slug } })), fallback: false };
}
export async function getStaticProps({ params }: { params: { slug: string } }) {
  const all = curriculum(),
    i = all.findIndex((v) => v.meta.slug === params.slug),
    v = all[i];
  const guide = firstLook[v.meta.slug as LessonVisualSlug];
  const ref = (j: number) =>
    all[j] ? { slug: all[j].meta.slug, title: firstLook[all[j].meta.slug as LessonVisualSlug].question } : null;
  const chapter = [...stops, final].find((stop) => stop.lesson === params.slug);
  const museum = chapter ? { anchor: chapter.anchor, name: chapter.name[0] } : null;
  return {
    props: {
      museum,
      guide,
      lesson: v.meta,
      html: await renderBody(v.body),
      prev: ref(i - 1),
      next: ref(i + 1),
    },
  };
}

export default function Article({
  lesson: l,
  guide,
  museum,
  html,
  prev,
  next,
}: Awaited<ReturnType<typeof getStaticProps>>['props']) {
  const visual = findStop(bridges[l.slug]);
  const lab = labs.find((b) => b.id === l.lab)!;
  // Keep links from bookmarks and older study notes working in collapsed sections.
  useEffect(() => {
    const openTarget = () => {
      const id = location.hash.slice(1);
      if (id !== 'conceito' && id !== 'exercicio') return;
      const section = document.getElementById(id);
      const panel = section?.closest('details');
      if (panel) {
        panel.open = true;
        panel.scrollIntoView({ block: 'start' });
      }
    };
    openTarget();
    window.addEventListener('hashchange', openTarget);
    return () => window.removeEventListener('hashchange', openTarget);
  }, [l.slug]);
  return (
    <>
      <Meta title={l.title} desc={guide.question + ' ' + guide.imagine} />
      <div key={l.slug} className="wrap article-layout guided-lesson">
        <article className="lesson">
          <header>
            <p className="kicker">
              <a href="/trilhas/">Trilhas</a> /{' '}
              <a href={'/niveis/' + l.level + '/'}>{levels[l.level - 1].name}</a>
            </p>
            <span className="subject">
              {l.subject} · Aula {l.order}
            </span>
            <h1>{guide.question}</h1>
            <p className="deck">{guide.imagine}</p>
          </header>
          <LessonScene lesson={l}>
            <GuidedGraph lesson={l} guide={guide} />
          </LessonScene>
          <StudyTools slug={l.slug} />
          <section id="resumo" className="prose">
            <p className="kicker">Para guardar</p>
            <p>{guide.why}</p>
            {visual && (
              <a className="jr-related" href={route(visual.id)}>
                Na viagem · {visual.name} →
              </a>
            )}
            {museum && (
              <a className="school-museum-return" href={'/#' + museum.anchor}>
                Ver {museum.name} no Museu
              </a>
            )}
          </section>
          <div className="first-deeper">
            <details>
              <summary>Ver o cálculo e o exemplo resolvido</summary>
              <section id="conceito" className="prose">
                <h2>{l.title}</h2>
                <p>{l.objective}</p>
                <div dangerouslySetInnerHTML={{ __html: html }} />
                <p>
                  <strong>Em termos físicos</strong> · {l.summary}
                </p>
              </section>
            </details>
            <details>
              <summary>Tentar o exercício da trilha</summary>
              <Exercise lesson={l} hint={guide.hint} />
            </details>
            <details>
              <summary>Consultar as fontes</summary>
              <p>
                <a href={l.reference.url}>{l.reference.name} ↗</a>
              </p>
              {l.level === 6 && (
                <p>
                  <a href="https://nexoresearch.org/pt/results/t-05ae703af393">
                    Estudo de caso do NEXO · sensibilidade de um ajuste à seleção por desvio para o vermelho ↗
                  </a>
                </p>
              )}
            </details>
          </div>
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
          <PublishedNote slug={l.slug} />
          <nav className="lesson-next" aria-label="Sequência didática">
            <div>
              <small>{prev ? 'Aula anterior' : 'Ponto de partida'}</small>
              {prev ? (
                <a href={'/aulas/' + prev.slug + '/'}>{prev.title}</a>
              ) : (
                <a href="/mapa/">Explorar a viagem</a>
              )}
            </div>
            <div>
              <small>{next ? 'Próxima pergunta' : 'Encerramento'}</small>
              <a href={next ? '/aulas/' + next.slug + '/' : '/avaliacao/6/'}>
                {next ? next.title : 'Avaliação de Cosmologia Avançada'}
              </a>
            </div>
          </nav>
        </article>
        <aside className="lesson-aside">
          <p className="kicker">Nesta aula</p>
          <a href="#grafico">Comparar e descobrir</a>
          {visualScene(l.slug) && <a href="#cena">Ver a cena 3D</a>}
          <a href="#resumo">Ideia principal</a>
          <a href="#conceito">Cálculo explicado</a>
          <a href="#exercicio">Exercício com pista</a>
          <a href={'/niveis/' + l.level + '/'}>Ver a trilha completa</a>
        </aside>
      </div>
    </>
  );
}
