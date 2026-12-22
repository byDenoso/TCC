import { LessonsHead } from '../src/components/Aulas';
import { LibrarySearch } from '../src/components/Catalog';
import { Meta } from '../src/components/Frame';
import { directory } from '../src/journey/thread';
import { cards } from '../src/lib/content';
import type { Card } from '../src/lib/school';

export function getStaticProps() {
  return { props: { all: cards(true), titles: directory.map((d) => d.question) } };
}
export default function Trails({ all, titles }: { all: Card[]; titles: string[] }) {
  return (
    <>
      <Meta title="Aulas por matéria" desc="Física, matemática, astronomia e cosmologia, com leitura, contas e exercícios." />
      <LessonsHead
        here="/trilhas/"
        title="Aulas por matéria"
        text="Para estudar com leitura, contas e exercícios. Escolha um nível ou procure um assunto."
        titles={titles}
      />
      <LibrarySearch all={all} />
    </>
  );
}
