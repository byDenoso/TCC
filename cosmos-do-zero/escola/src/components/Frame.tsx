import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { ORIGIN } from '../lib/school';
import { usePremiumMotion } from './premium-motion';
import CosmosHeader from './CosmosHeader';
import { Footer } from './Rodape';

export const pathOf = (address: string) => (address.split(/[?#]/)[0] || '/').replace(/\/?$/, '/');

export function Frame({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  usePremiumMotion(router.asPath);
  useEffect(() => {
    document.documentElement.dataset.ready = 'true';
  }, [router.asPath]);
  return (
    <div className="cosmos-school">
      <a className="skip" href="#conteudo">
        Pular para o conteúdo
      </a>
      <CosmosHeader path={pathOf(router.asPath)} />
      <main id="conteudo" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
export function Meta({
  title,
  desc = 'Aulas, experimentos e viagens guiadas pela física do Universo.',
}: {
  title: string;
  desc?: string;
}) {
  const r = useRouter();
  const path = r.asPath.split(/[?#]/)[0];
  return (
    <Head>
      <title>{title + ' · Cosmos do Zero'}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={ORIGIN + path} />
      <meta property="og:type" content="website" />
      <meta property="og:locale" content="pt_BR" />
      <meta property="og:site_name" content="Cosmos do Zero" />
      <meta property="og:title" content={title + ' · Cosmos do Zero'} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={ORIGIN + path} />
      <meta property="og:image" content={ORIGIN + '/cosmos-social.jpg'} />
      <meta property="og:image:type" content="image/jpeg" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="Ilustração de Saturno e seus anéis" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="theme-color" content="#02050b" />
      <link rel="icon" href="/simbolo.svg" />
    </Head>
  );
}
export function Lead({
  title,
  text,
  aside,
  children,
}: {
  title: string;
  text?: string;
  aside?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="nx-head wrap">
      <div className="nx-head-row">
        <div>
          <h1>{title}</h1>
          {text && <p className="deck">{text}</p>}
          {children}
        </div>
        {aside}
      </div>
    </div>
  );
}
