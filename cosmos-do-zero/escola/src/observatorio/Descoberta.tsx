import { recordStep, keep, read } from './memoria';
import { useState, useEffect } from 'react';
import tess from './tess.json';
import { asset } from './assets';
export function Detective() {
  const [round, go] = useState(0);
  const [choice, select] = useState(-1);
  const [boost, amp] = useState(true);
  const { light, center } = tess.runs[round];
  const [guess, setGuess] = useState(-1);
  useEffect(() => {
    const sync = () => setGuess(read('cosmos:palpite-transito', -1));
    sync();
    window.addEventListener('cosmos:palpite', sync);
    return () => window.removeEventListener('cosmos:palpite', sync);
  }, []);
  const [prediction, predict] = useState(-1);
  const hit = choice === center;
  const end = round === 2;
  const names = ['Primeiro', 'Segundo', 'Terceiro', 'Quarto', 'Quinto'];
  return (
    <section id="tess" tabIndex={-1} className="detective">
      <span className="kicker">TESS · telescópio que procura planetas</span>
      <h4>Quando a estrela perdeu luz?</h4>
      <p>
        {round === 0
          ? 'Outro trecho da estrela WASP-18. Em qual dos cinco instantes a luz diminuiu?'
          : 'Outra passagem da mesma estrela. Qual momento ficou mais escuro?'}
      </p>
      <div className="lightbox">
        {light.map((v, i) => (
          <button
            key={i}
            aria-pressed={choice === i}
            aria-label={
              names[i] +
              ' momento, ' +
              'brilho relativo de ' +
              (v * 100).toLocaleString('pt-BR', { maximumFractionDigits: 3 }) +
              ' por cento'
            }
            onClick={() => {
              select(i);
              if (i === center) recordStep('tess');
            }}
          >
            <i style={{ opacity: Math.max(0.08, Math.min(1, boost ? 0.93 + (v - 1) * 56 : v * 0.93)) }} />
          </button>
        ))}
      </div>
      {hit && prediction >= 0 && (
        <p className="model-check">
          {prediction === center
            ? 'Seu palpite coincidiu com o ponto mais fraco.'
            : 'Você marcou o ' +
              names[prediction].toLowerCase() +
              ' ponto. A queda ficou no ' +
              names[center].toLowerCase() +
              '.'}{' '}
          Cada trecho começa em um instante diferente.
        </p>
      )}
      {choice >= 0 && (
        <svg
          viewBox="0 0 300 70"
          role="img"
          aria-label="Curva de brilho da mesma estrela. A queda é realçada em dourado."
          className="trace-tess"
        >
          <polyline
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            points={light
              .map((v, i) =>
                [
                  30 + i * 60,
                  10 + (48 * (Math.max(...light) - v)) / (Math.max(...light) - Math.min(...light)),
                ].join(','),
              )
              .join(' ')}
          />
          <circle cx={30 + center * 60} cy="58" r="6" fill="#ffae50" />
        </svg>
      )}
      {guess >= 0 && round === 0 && (
        <p>
          No modelo, você marcou{' '}
          {guess < 0.4 ? 'antes do centro' : guess > 0.6 ? 'depois do centro' : 'a passagem central'}. Nos
          dados, procure a queda em outra sequência.
        </p>
      )}
      <button className="contrast" aria-pressed={boost} onClick={() => amp(!boost)}>
        {boost ? 'Contraste ampliado · ver brilho proporcional' : 'Brilho proporcional · ampliar contraste'}
      </button>
      <div className="verdict" role="status">
        {choice === -1
          ? round === 0
            ? 'Os pontos representam medidas do telescópio, com o brilho convertido em luz na tela.'
            : 'Este é outro trecho da mesma observação. A queda voltou?'
          : hit
            ? end
              ? 'A queda se repetiu nas três passagens. Aqui acompanhamos um planeta já conhecido, WASP-18 b. Uma estrela dupla também pode causar quedas periódicas.'
              : 'Você localizou a queda de brilho. Uma passagem de planeta pode causar isso. Será que a queda se repete?'
            : 'Esse momento tem brilho habitual. Compare o halo de cada ponto com o dos vizinhos.'}
      </div>
      <a className="camera-link" href="#aula-118">
        {hit ? 'E se fosse a câmera? Testar agora →' : 'Ir ao teste da câmera →'}
      </a>
      {hit && !end && (
        <fieldset className="forecast">
          <legend>Onde você aposta que estará a queda no próximo recorte?</legend>
          {names.map((name, i) => (
            <button
              key={name}
              aria-label={'Apostar no ' + name.toLowerCase()}
              onClick={() => {
                predict(i);
                select(-1);
                go(round + 1);
              }}
            >
              {i + 1}
            </button>
          ))}
        </fieldset>
      )}
      {hit && (
        <button
          className="again"
          onClick={() => {
            predict(-1);
            select(-1);
            go((round + 1) % 3);
          }}
        >
          {end ? 'Recomeçar' : 'Tentar outra passagem →'}
        </button>
      )}
      <small>
        TESS / NASA · arquivo MAST · segundo setor
        <br />
        Recortes escolhidos com os tempos publicados por Shporer e colaboradores. Cada ponto resume pouco mais
        de meia hora de luz.
      </small>
    </section>
  );
}

export function Address() {
  const [city, change] = useState('');
  useEffect(() => {
    const sync = () => change(read('cosmos:cidade', ''));
    sync();
    addEventListener('cosmos:cidade', sync);
    return () => removeEventListener('cosmos:cidade', sync);
  }, []);
  return (
    <div className="address">
      <label htmlFor="city">Seu endereço no Universo</label>
      <input
        id="city"
        type="text"
        autoComplete="off"
        placeholder="Escreva sua cidade"
        maxLength={42}
        value={city}
        onChange={(e) => {
          change(e.target.value);
          keep('cosmos:cidade', e.target.value);
        }}
      />
      {city.trim() && (
        <p>
          <strong>{city}</strong>
          <span>Terra</span>
          <span>Sistema Solar</span>
          <span>Via Láctea</span>
          <span>Grupo Local</span>
        </p>
      )}
      <button
        className="mission"
        onClick={(e) =>
          e.currentTarget
            .closest('article')
            ?.querySelector<HTMLButtonElement>('.pocket button[aria-label="Baixar cartão vertical"]')
            ?.click()
        }
      >
        Criar meu cartão ↓
      </button>
      <small>A cidade entra na imagem. Nenhum dado é enviado.</small>
    </div>
  );
}

// PNG vertical produzido localmente, sem enviar posição ou cidade a um servidor.
export async function postcard(n: number, title: string) {
  const row = document.getElementById('aula-' + n)!;
  const view = row.querySelector<HTMLElement>('.ex-window')!;
  const canvas = view.querySelector<HTMLCanvasElement>('.optics[data-drawn]');
  const src = view.querySelector<HTMLImageElement>('img')!;
  const city = document.querySelector<HTMLInputElement>('#city')?.value.trim();
  const data = (view.classList.contains('reveal') && canvas) || src;
  const sky = new Image();
  sky.src = asset('/luz/horizonte.webp');
  await Promise.all([src.decode(), sky.decode(), document.fonts.ready]);
  const card = document.createElement('canvas');
  card.width = 1080;
  card.height = 1920;
  const ctx = card.getContext('2d')!;
  ctx.fillStyle = '#040b18';
  ctx.fillRect(0, 0, 1080, 1920);
  ctx.globalAlpha = 0.37;
  ctx.drawImage(sky, -100, 0, 1280, 1920);
  ctx.globalAlpha = 1;
  const fade = ctx.createLinearGradient(0, 0, 0, 1700);
  fade.addColorStop(0, '#03081250');
  fade.addColorStop(0.65, '#040b18d0');
  fade.addColorStop(1, '#040b18');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 1080, 1920);
  function text(s: string, x: number, y: number, size: number, weight = 600, color = '#fff') {
    ctx.font = weight + ' ' + size + 'px "Inter Variable",Arial,sans-serif';
    ctx.fillStyle = color;
    ctx.fillText(s, x, y, 930);
  }
  text('NEXO', 76, 226, 56, 900);
  text('COSMOS DO ZERO', 321, 224, 29, 630);
  ctx.fillStyle = '#ff9141';
  ctx.fillRect(78, 318, 98, 7);
  const question = n === 1 && city ? 'Meu endereço no Universo' : title;
  let y = 435,
    line = '';
  const size = question.length > 55 ? 72 : 83;
  ctx.font = '720 ' + size + 'px "Inter Variable",Arial';
  for (const word of question.split(' ')) {
    if (ctx.measureText(line + word).width > 924) {
      text(line.trim(), 76, y, size, 720);
      y += size * 1.09;
      line = '';
    }
    line += word + ' ';
  }
  text(line.trim(), 76, y, size, 720);
  const top = Math.max(694, y + 70);
  if (data === src) {
    const slot = (n - 1) % 6,
      w = src.naturalWidth / 2.06,
      h = (w * 9) / 16;
    const x = (((slot % 2) + 0.5) * src.naturalWidth) / 2 - w / 2;
    const sy = ((Math.floor(slot / 2) + 0.5) * src.naturalHeight) / 3 - h / 2;
    ctx.drawImage(src, x, sy, w, h, 0, top, 1080, 607.5);
  } else ctx.drawImage(data, 0, top, 1080, 607.5);
  y = top + 100 + 608;
  if (n === 1 && city) {
    text(city, 76, y, 64, 630, '#ffad69');
    text('Terra   /   Sistema Solar   /   Via Láctea', 76, y + 86, 42);
    text('Grupo Local   /   Universo observável', 76, y + 149, 42);
  } else {
    const lead = row.querySelector('.after p strong')!.textContent!;
    ctx.font = '480 41px "Inter Variable",Arial';
    line = '';
    for (const word of lead.split(' ')) {
      if (ctx.measureText(line + word).width > 920) {
        text(line.trim(), 76, y, 41, 480);
        y += 54;
        line = '';
      }
      line += word + ' ';
    }
    text(line.trim(), 76, y, 41, 480);
  }
  text(row.querySelector('figcaption small')!.textContent!, 76, 1690, 26, 510, '#c0d0e5');
  text('Fundo · Órion / Webb · NASA, ESA, CSA, M. McCaughrean e S. Pearson', 76, 1755, 22, 450, '#b4c3da');
  text('Recorte · CC BY-SA 3.0 IGO', 76, 1788, 22, 450, '#b4c3da');
  const blob = await new Promise<Blob | null>((ok) => card.toBlob(ok));
  if (!blob) throw Error('Sem imagem');
  const a = document.createElement('a');
  a.download = 'Cosmos-' + n + '.png';
  a.href = URL.createObjectURL(blob);
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
