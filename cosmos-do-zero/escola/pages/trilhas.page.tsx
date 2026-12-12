import { Lead, Meta } from '../src/components/Frame';
import { LevelCard, LibrarySearch } from '../src/components/Catalog';
import { cards } from '../src/lib/content';
import { levels, type Card } from '../src/lib/school';
export function getStaticProps() {
  return { props: { all: cards(true) } };
}
export default function Trails({ all }: { all: Card[] }) {
  return (
    <>
      <Meta title="Trilhas de aprendizagem" />
      <Lead
        tag="Escola Cosmos"
        title="Trilhas de aprendizagem"
        text="Procure pela pergunta, pelo exemplo ou pelo nome científico. Para seguir as 118 aulas em ordem, use o mapa da viagem."
      >
        <a className="btn light" href="/mapa/">
          Ver a jornada completa
        </a>
      </Lead>
      <LibrarySearch
        all={all}
        heading={
          <div className="level-grid">
            {levels.map((l, i) => (
              <LevelCard key={l.name} i={i} />
            ))}
          </div>
        }
      />
    </>
  );
}
