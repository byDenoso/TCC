import { Meta, Lead } from '../src/components/Frame';
export default function NotFound() {
  return (
    <>
      <Meta title="Página não encontrada" />
      <Lead
        title="Esta página saiu de órbita."
        text="O endereço mudou ou nunca existiu. As aulas continuam no lugar."
      >
        <a className="btn dark" href="/mapa/">
          Ver as aulas
        </a>
      </Lead>
    </>
  );
}
