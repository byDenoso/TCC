import { useMemo } from 'react';
import Guia from '../src/components/guia/Guia';
import { curriculum } from '../src/lib/content';
import { filmScript } from '../src/film/script';
import { toPageCut, fromPageCut } from '../src/film/cut';

export function getStaticProps() {
  const cuts = filmScript(curriculum().map((l) => l.meta)).map(toPageCut);
  return { props: { cuts } };
}

export default function Home({ cuts }: ReturnType<typeof getStaticProps>['props']) {
  const scenes = useMemo(() => cuts.map(fromPageCut), [cuts]);
  return <Guia cuts={scenes} />;
}
