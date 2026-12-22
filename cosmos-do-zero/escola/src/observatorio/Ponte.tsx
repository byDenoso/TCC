export function ReturnLink({ number, title }: { number: number; title: string }) {
  return (
    <a className="return-sky" href={'/#aula-' + number}>
      <i className="nx-chevron" aria-hidden="true" />
      Voltar à cena: {title}
    </a>
  );
}
