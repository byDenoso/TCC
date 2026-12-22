import { opening } from '../../src/observatorio/aberturas';
import { ReturnLink } from '../../src/observatorio/Ponte';
import { useEffect } from 'react';
import { thread } from '../../src/journey/thread';
import { Passage, Position } from '../../src/journey/Passage';
import { stops, final } from '../../src/components/museu/catalog';
import { Meta } from '../../src/components/Frame';
import { Exercise, StudyTools, PublishedNote } from '../../src/components/Study';
import { GuidedGraph } from '../../src/components/GuidedGraph';
import { curriculum, renderBody } from '../../src/lib/content';
import { levels } from '../../src/lib/school';
import { labs } from '../../src/lib/model';
import { LessonScene } from '../../src/components/LessonScene';
import { relatedLab, visualScene, type LessonVisualSlug } from '../../src/lib/lessonVisual';
import { firstLook } from '../../src/lib/firstLook';
import dynamic from 'next/dynamic';
import { roteiros } from '../../src/aula/roteiros';

const KeplerScroll = dynamic(() => import('../../src/components/KeplerScroll'));

export function getStaticPaths() {
  return { paths: curriculum().map(({ meta }) => ({ params: { slug: meta.slug } })), fallback: false };
}
export async function getStaticProps({ params }: { params: { slug: string } }) {
  const all = curriculum(),
    i = all.findIndex((v) => v.meta.slug === params.slug),
    v = all[i];
  const guide = firstLook[v.meta.slug as LessonVisualSlug];
  const chapter = [...stops, final].find((stop) => stop.lesson === params.slug);
  const museum = chapter ? { anchor: chapter.anchor, name: chapter.name[0] } : null;
  const path = thread(v.meta.slug);
  return {
    props: {
      scene: opening(path.here.number),
      museum,
      guide,
      lesson: v.meta,
      html: await renderBody(v.body),
      path,
      assistir: roteiros().some((r) => r.slug === v.meta.slug && r.audio_base),
    },
  };
}

export default function Article({
  scene,
  lesson: l,
  guide,
  museum,
  html,
  path,
  assistir,
}: Awaited<ReturnType<typeof getStaticProps>>['props']) {
  const lab = labs.find((b) => b.id === relatedLab(l.slug));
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
      <Meta title={guide.question} desc={guide.question + ' ' + guide.imagine} />
      <div key={l.slug} className="wrap article-layout guided-lesson">
        <article className="lesson">
          <header>
            <Position path={path} />
            <ReturnLink number={path.here.number} title={scene} />
            <span className="subject">
              <a href={'/niveis/' + l.level + '/'}>{levels[l.level - 1].name}</a> · {l.subject}
            </span>
            <h1>{guide.question}</h1>
            <p className="deck">{guide.imagine}</p>
            {assistir && (
              <a className="aula-assistir" href={'/assistir/' + l.slug + '/'}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
                Assistir com a Leda
              </a>
            )}
          </header>
          <LessonScene lesson={l}>
            <GuidedGraph lesson={l} guide={guide} />
          </LessonScene>
          {l.slug === 'o-periodo-revela-a-orbita' && <KeplerScroll />}
          <StudyTools slug={l.slug} />
          <section id="resumo" className="prose">
            <p className="kicker">Para guardar</p>
            <p>{guide.why}</p>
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
                <a href={l.reference.url}>{l.reference.name}</a>
              </p>
              {l.level === 6 && (
                <p>
                  <a href="https://nexoresearch.org/pt/results/t-05ae703af393">
                    Estudo de caso do NEXO · sensibilidade de um ajuste à seleção por desvio para o vermelho
                  </a>
                </p>
              )}
            </details>
          </div>
          {lab && (
            <section className="related">
              <div>
                <p className="kicker">Bancada complementar</p>
                <h2 className="nx-sub">{lab.title}</h2>
                <p>{lab.description}</p>
              </div>
              <a className="btn dark" href={'/laboratorios/' + lab.id + '/'}>
                Abrir laboratório
              </a>
            </section>
          )}
          <PublishedNote slug={l.slug} />
          <Passage path={path} />
        </article>
        <aside className="lesson-aside">
          <p className="kicker">Nesta aula</p>
          <a href="#grafico">Comparar e descobrir</a>
          {visualScene(l.slug) && <a href="#cena">Ver a cena 3D</a>}
          <a href="#resumo">Ideia principal</a>
          <a href="#conceito">Cálculo explicado</a>
          <a href="#exercicio">Exercício com pista</a>
          <a href={'/niveis/' + l.level + '/'}>Ver a trilha completa</a>
          <a href="/trilhas/">Buscar outra aula</a>
        </aside>
      </div>
    </>
  );
}
