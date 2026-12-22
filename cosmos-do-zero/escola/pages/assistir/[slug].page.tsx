import dynamic from 'next/dynamic';
import { Meta } from '../../src/components/Frame';
import { curriculum } from '../../src/lib/content';
import { roteiros } from '../../src/aula/roteiros';

const Player = dynamic(() => import('../../src/aula/Player'), { ssr: false });

export function getStaticPaths() {
  return { paths: roteiros().map((r) => ({ params: { slug: r.slug } })), fallback: false };
}
export function getStaticProps({ params }: { params: { slug: string } }) {
  const aulas = curriculum();
  const roteiro = roteiros(aulas.map((a) => a.meta.slug)).find((r) => r.slug === params.slug)!;
  const aula = aulas.find((a) => a.meta.slug === params.slug)!.meta;
  return { props: { roteiro, exercicio: aula.exercise } };
}

export default function Assistir({ roteiro, exercicio }: ReturnType<typeof getStaticProps>['props']) {
  return (
    <>
      <Meta title={roteiro.titulo + ' · aula em vídeo'} desc={'Aula em vídeo narrada e interativa: ' + roteiro.titulo} />
      <div className="wrap aula-pagina">
        <header>
          <h1>{roteiro.titulo}</h1>
          <p>
            <a href={'/aulas/' + roteiro.slug + '/'}>Prefere ler? Abra a aula escrita</a>
          </p>
        </header>
        <Player roteiro={roteiro} exercicio={exercicio} aula={roteiro.slug} />
        <p className="aula-dica">
          No teclado, espaço pausa e continua. As setas voltam ou avançam 5 segundos. Nas perguntas, use 1, 2 ou 3.
        </p>
      </div>
    </>
  );
}
