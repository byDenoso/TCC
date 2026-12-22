import { LessonsHead } from '../src/components/Aulas';
import { Meta } from '../src/components/Frame';
import { journey } from '../src/components/museu/catalog';
import { byKey } from '../src/journey/bridges';
import { directory } from '../src/journey/thread';
import { cards } from '../src/lib/content';
import { Thumb } from '../src/observatorio/Quadro';

export function getStaticProps() {
  const lessons = new Map(cards().map((lesson) => [lesson.slug, lesson.title]));
  const stations = journey.map((stop) => {
    const title = lessons.get(stop.lesson);
    if (!title) throw new Error('Aula ausente para ' + stop.anchor);
    return {
      anchor: stop.anchor,
      // A capa é a da aula daquele tamanho. Assim nenhuma se repete.
      cover: byKey.get(stop.lesson)!.number,
      name: stop.name[0],
      measure: stop.measure[0],
      subject: stop.subject[0],
      comparison: stop.comparison[0],
      slug: stop.lesson,
      title,
    };
  });
  return { props: { stations, titles: directory.map((d) => d.question) } };
}

export default function Program({ stations, titles }: ReturnType<typeof getStaticProps>['props']) {
  return (
    <>
      <Meta title="Aulas por tamanho" desc="Quinze tamanhos, de uma pessoa ao Universo observável, com a cena e a aula de cada um." />
      <LessonsHead
        here="/programa/"
        title="Aulas por tamanho"
        text="Comece por você. Cada passo leva a algo muito maior."
        titles={titles}
      />
      <ol className="wrap school-catalog" id="programa">
        {stations.map((s) => (
          <li key={s.anchor} id={s.anchor} data-station={s.anchor}>
            <Thumb n={s.cover} />
            <div className="school-station-title">
              <h2>{s.name}</h2>
              <span>{s.measure}</span> <small>{s.subject}</small>
              <p>{s.comparison}</p>
            </div>
            <div className="school-links">
              <a className="btn dark school-stop-link" href={'/#' + s.anchor} aria-label={'Abrir a cena: ' + s.name}>
                Abrir a cena
              </a>
              <a className="school-lesson" href={'/aulas/' + s.slug + '/'}>
                {s.title}
              </a>
            </div>
          </li>
        ))}
      </ol>
      <p className="wrap nx-more">
        Quer sentir a diferença entre esses tamanhos? <a href="/escala/">Role a Régua do Universo</a>.
      </p>
    </>
  );
}
