import { curriculum } from '../src/lib/content';
import { filmScript } from '../src/film/script';
export { default } from '../src/components/guia/Guia';
export function getStaticProps() {
  return { props: { cuts: filmScript(curriculum().map((l) => l.meta)) } };
}
