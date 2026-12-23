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
  // a próxima da trilha que já tem a voz da Leda
  const gravadas = roteiros().filter((r) => r.audio_base).map((r) => r.slug);
  const trilha = aulas.map((a) => a.meta.slug).filter((s) => gravadas.includes(s));
  const depois = roteiros().find((r) => r.slug === trilha[trilha.indexOf(params.slug) + 1]);
  const proxima = trilha.includes(params.slug) && depois ? { slug: depois.slug, titulo: depois.titulo } : null;
  return { props: { roteiro, exercicio: aula.exercise, proxima } };
}

export default function Assistir({ roteiro, exercicio, proxima }: ReturnType<typeof getStaticProps>['props']) {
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
        <Player roteiro={roteiro} exercicio={exercicio} aula={roteiro.slug} proxima={proxima} />
        <p className="aula-dica">
          No teclado, espaço pausa e continua. As setas voltam ou avançam 5 segundos. Nas perguntas, use 1, 2 ou 3.
        </p>
      </div>
    </>
  );
}
