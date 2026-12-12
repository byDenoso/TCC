// Both arrows use the same pixels per newton and stop at the static limit.
export function Friction({ pull, resistance, limit }: { pull: number; resistance: number; limit: number }) {
  const left = 132 - (110 * resistance) / limit;
  const right = 228 + (110 * pull) / limit;
  return (
    <figure className="pull-demo">
      <figcaption>Por que a caixa fica parada?</figcaption>
      <svg
        viewBox="0 0 360 140"
        role="img"
        aria-label={
          'Caixa em repouso. Atrito de ' +
          resistance +
          ' N para a esquerda e puxão de ' +
          pull +
          ' N para a direita.'
        }
      >
        <path d="M8 103H352" stroke="#7790ad" strokeWidth="2" />
        <path d="M12 107H348" stroke="#39516d" strokeWidth="4" strokeDasharray="3 6" />
        <rect x="133" y="42" width="94" height="60" rx="5" fill="#233b55" stroke="#b5d3eb" />
        <path d="M137 47L223 97M137 97L223 47" stroke="#66839e" />
        <g fill="#bcdef7" textAnchor="middle" fontSize="15">
          <text x="71" y="25">
            Atrito · {resistance} N
          </text>
          <text x="289" y="25" fill="#e9d1a3">
            Puxão · {pull} N
          </text>
          <text x="180" y="132">
            Força horizontal total · {pull - resistance} N
          </text>
        </g>
        {resistance > 0 && (
          <path d={`M132 71 H${left} l8 -7 M${left} 71 l8 7`} fill="none" stroke="#bcdef7" strokeWidth="3" />
        )}
        {pull > 0 && (
          <path
            d={`M228 71 H${right} l-8 -7 M${right} 71 l-8 7`}
            fill="none"
            stroke="#e9d1a3"
            strokeWidth="3"
          />
        )}
      </svg>
      <p>
        {pull === limit
          ? 'No limite, a mesa ainda consegue equilibrar o puxão. Para um puxão maior, precisaríamos de um modelo com deslizamento.'
          : 'Mova o ponto no gráfico. As setas têm o mesmo tamanho e sentidos opostos até o limite de aderência.'}
      </p>
    </figure>
  );
}
