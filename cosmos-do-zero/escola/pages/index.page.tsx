import Head from 'next/head';
import { readFileSync } from 'node:fs';
import { directory } from '../src/journey/thread';
import { chapters } from '../src/journey/book';
import Journey from '../src/observatorio/Journey';

export function getStaticProps() {
  const rows = readFileSync('src/observatorio/roteiro.txt', 'utf8').trim().split('\n');
  const actions = readFileSync('src/observatorio/gestos.txt', 'utf8').trim().split('\n');
  const invites = readFileSync('src/observatorio/convites.txt', 'utf8').trim().split('\n');
  const turns = readFileSync('src/observatorio/viradas.txt', 'utf8')
    .trim()
    .split('\n')
    .map((row) => row.split('|'));
  if (
    turns.length !== directory.length ||
    turns.some((row) => row.length !== 2 || !row[0] || !row[1]) ||
    rows.length !== directory.length ||
    invites.length !== directory.length ||
    actions.length !== directory.length
  )
    throw Error('Roteiro incompleto');
  return {
    props: {
      chapters,
      lessons: directory.map(({ key, chapter, href, number, question }, i) => ({
        key,
        chapter,
        href,
        number,
        invite: invites[i],
        turn: turns[i],
        question,
        act: actions[i].split('|'),
        copy: rows[i].split('|'),
      })),
    },
  };
}
export default function Home(props: ReturnType<typeof getStaticProps>['props']) {
  return (
    <>
      <Head>
        <title>Cosmos do Zero · NEXO</title>
        <meta name="description" content="Uma viagem da Terra às fronteiras do Universo, sem fórmulas." />
      </Head>
      <Journey {...props} />
    </>
  );
}
