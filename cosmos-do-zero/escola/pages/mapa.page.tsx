import { ChapterList, LessonsHead } from '../src/components/Aulas';
import { Meta } from '../src/components/Frame';
import { directory, type Destination } from '../src/journey/thread';

export function getStaticProps() {
  return { props: { places: directory } };
}
export default function MapPage({ places }: { places: Destination[] }) {
  return (
    <>
      <Meta title="Aulas" desc="118 cenas para mexer, em dez capítulos, da sua rua às fronteiras do Universo." />
      <LessonsHead
        here="/mapa/"
        title="Aulas"
        text="118 perguntas sobre o Universo. Em cada uma, você mexe em uma cena e vê o que acontece."
        titles={places.map((p) => p.question)}
      />
      <ChapterList places={places} />
    </>
  );
}
