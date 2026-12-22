// Símbolo oficial do NEXO, a lente com o N, com a geometria do arquivo da marca.
const side = 'M2 50 A48 48 0 0 1 56 2.38 C37 6 24 16 19 31 L19 86.65 A48 48 0 0 1 2 50Z';
const letter = 'M26 91.56V34Q26 21 40 15C43 31 52 46 60 52V5L74 8.44V67Q74 80 60 85C57 69 48 54 40 48V95Z';

export function Lens() {
  return (
    <svg className="nx-lens" viewBox="0 0 104 104" fill="currentColor" aria-hidden="true">
      <g transform="translate(2 2)">
        <g className="nx-lens-ring">
          <path d={side} />
          <path d={side} transform="rotate(180 50 50)" />
        </g>
        <path d={letter} />
      </g>
    </svg>
  );
}

// A assinatura completa mora em um arquivo só. A máscara deixa a cor por conta do tema.
export function Signature() {
  return <span className="nx-signature" role="img" aria-label="NEXO Research Institute" />;
}
