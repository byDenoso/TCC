import type { AppProps } from 'next/app';
import '@fontsource-variable/figtree/wght.css';
import 'katex/dist/katex.min.css';
import '../styles/globals.css';
import '../src/components/explorer/explorer.css';
import '../styles/premium.css';
import '../styles/institutional.css';
import '../styles/viagem.css';
import '../styles/identidade.css';
import '../styles/motion.css';
import '../styles/museum.css';
import '../styles/cosmos-shell.css';
import '../styles/guia.css';
import '../src/components/hero/hero-sky.css';
import '../styles/orbit.css';
import '../styles/journey.css';
import '../styles/learn.css';
import '../styles/path.css';
import '../styles/film.css';
import '../styles/flight.css';
import '../styles/daylight.css';
import { Frame } from '../src/components/Frame';
import '../styles/observatorio.css';
import '../styles/travessia.css';
import '../styles/viagem-viva.css';
import '../styles/orbita.css';
import '../styles/descobertas.css';
import '../styles/descobrir.css';
import '../styles/percurso.css';
import '../styles/raio.css';
import '../styles/aula.css';
import '../styles/nexo.css';
export default function App({ Component, pageProps, router }: AppProps) {
  if (router.pathname === '/' || router.pathname === '/guia' || router.pathname === '/escala') return <Component {...pageProps} />;
  return (
    <Frame>
      <Component {...pageProps} />
    </Frame>
  );
}
