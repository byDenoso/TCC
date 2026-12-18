import {Resume} from '../src/observatorio/Ponte'
import { Meta } from '../src/components/Frame';
import { Journey } from '../src/components/Catalog';
import { MetodoPesquisa } from '../src/components/pesquisa/MetodoPesquisa';
import { journey } from '../src/components/museu/catalog';
import { cards } from '../src/lib/content';


export function getStaticProps() {
  const lessons = new Map(cards().map(lesson => [lesson.slug, lesson.title]));
  const stations = journey.map(stop => {
    const title = lessons.get(stop.lesson);
    if (!title) throw new Error('Aula ausente para ' + stop.anchor);
    return {
      anchor: stop.anchor,
      name: stop.name[0],
      measure: stop.measure[0],
      subject: stop.subject[0],
      comparison: stop.comparison[0],
      slug: stop.lesson,
      title,
    };
  });
  return { props: { stations, courses: cards().map(({slug, title, level}) => ({slug, title, level})) } };
}

type Station = ReturnType<typeof getStaticProps>['props']['stations'][number];

export default function Program({ stations, courses }: ReturnType<typeof getStaticProps>['props']) {
  return (
    <>
      <Meta title="Escola" desc="Estude a física de cada estação do Museu. Escolha uma aula, aprofunde os cálculos e experimente os laboratórios." />
      <header className="wrap school-intro editorial-opening">
        <div>
          <h1>Escola</h1><Resume/>
          <p className="deck">Como medimos a distância de uma estrela? O que uma órbita revela sobre a massa de uma galáxia? Explore essas perguntas com as aulas e os laboratórios.</p>
          <div className="editorial-actions">
            <a className="text-link" href="/mapa/">Viagem sem fórmulas</a>
            <a className="btn dark" href="#aulas-por-estacao">Aulas por estação</a>
            <a className="text-link" href="#programa">Percursos de estudo</a>
          </div>
        </div>
        <figure>
          <img src="/museu/ngc1300.webp" width="6637" height="3787" alt="A galáxia NGC 1300, com braços espirais partindo de uma barra brilhante." fetchPriority="high"/>
          <figcaption>NGC 1300 · <a href="https://esahubble.org/images/opo0501a/">Telescópio Hubble / NASA e ESA</a></figcaption>
        </figure>
      </header>
      <section className="wrap block" id="programa">
        <div className="section-title">
          <h2>Percursos de estudo</h2>
          <a className="text-link" href="/trilhas/">Ver todas as disciplinas</a>
        </div>
        <Journey courses={courses} />
      </section>
      <section className="wrap school-lessons" aria-labelledby="aulas-por-estacao">
        <div className="section-title">
          <div>
            <h2 id="aulas-por-estacao">Aulas por estação</h2>
            <p>Escolha uma aula ou volte à mesma escala no Museu.</p>
          </div>
        </div>
        <ol className="school-catalog">
          {stations.map(s => (
            <li key={s.anchor} id={s.anchor} data-station={s.anchor}>
              <div className="school-station-title">
                <h3>{s.name}</h3>
                <span>{s.measure}</span> <small>{s.subject}</small>
                <p>{s.comparison}</p>
              </div>
              <a className="school-lesson" href={'/aulas/' + s.slug + '/'}>{s.title}</a>
              <a className="school-stop-link" href={'/#' + s.anchor} aria-label={'Ver ' + s.name + ' no Museu'}>Ver no Museu</a>
            </li>
          ))}
        </ol>
      </section>
      <MetodoPesquisa />
    </>
  );
}
