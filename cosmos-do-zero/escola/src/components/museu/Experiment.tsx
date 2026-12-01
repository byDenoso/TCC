import { useState } from 'react';
import dynamic from 'next/dynamic';
import {
  distanciaLuzKm,
  massaContida,
  periodoAnos,
  picoWienNm,
  raioSchwarzschildKm,
  razaoAneis,
  redshiftDeEscala,
  temperaturaCmb,
  MLY_POR_MPC,
} from '../viagem/fisica';
import { estacoes } from '../viagem/estacoes';

const Instrument = dynamic(() => import('./Instrument').then(module => module.Instrument));

type Copy = [string, string];
interface Meter {
  label: Copy;
  result: Copy;
  unit: string;
  model: (x: number) => number;
}
const meters: Record<string, Meter> = {
  luz: {
    label: ['Tempo de viagem (s)', 'Travel time (s)'],
    result: ['Distância percorrida', 'Distance travelled'],
    unit: 'km',
    model: distanciaLuzKm,
  },
  'sistema-solar': {
    label: ['Semieixo orbital (au)', 'Orbital semimajor axis (au)'],
    result: ['Período orbital', 'Orbital period'],
    unit: 'yr',
    model: periodoAnos,
  },
  saturno: {
    label: ['Ângulo de visão dos anéis (°)', 'Ring opening angle (°)'],
    result: ['Eixo menor / maior', 'Minor / major axis'],
    unit: '%',
    model: (x) => 100 * razaoAneis(x),
  },
  estrelas: {
    label: ['Temperatura superficial (K)', 'Surface temperature (K)'],
    result: ['Pico do espectro por comprimento de onda', 'Peak wavelength'],
    unit: 'nm',
    model: picoWienNm,
  },
  'buraco-negro': {
    label: ['Logaritmo da massa solar (log₁₀ M/M☉)', 'Log mass in solar units (log₁₀ M/M☉)'],
    result: ['Raio de Schwarzschild', 'Schwarzschild radius'],
    unit: 'km',
    model: (x) => raioSchwarzschildKm(10 ** x),
  },
  galaxias: {
    label: ['Raio da órbita (kpc)', 'Orbital radius (kpc)'],
    result: [
      'Massa interior a 220 km/s (aproximação esférica)',
      'Enclosed mass at 220 km/s (spherical approximation)',
    ],
    unit: 'M☉',
    model: (x) => massaContida(x, 220),
  },
  'teia-cosmica': {
    label: ['Comprimento (Mpc)', 'Length (Mpc)'],
    result: ['Distância em anos-luz', 'Distance in light-years'],
    unit: 'ly',
    model: (x) => x * MLY_POR_MPC * 1e6,
  },
  expansao: {
    label: ['Fator de escala na emissão', 'Scale factor at emission'],
    result: ['Desvio para o vermelho', 'Redshift'],
    unit: '',
    model: redshiftDeEscala,
  },
  'luz-fossil': {
    label: ['Desvio para o vermelho', 'Redshift'],
    result: ['Temperatura da radiação', 'Radiation temperature'],
    unit: 'K',
    model: temperaturaCmb,
  },
};
export function Experiment({
  id,
  lang,
  value,
  update,
}: {
  id: string;
  lang: 0 | 1;
  value: number;
  update: (x: number) => void;
}) {
  const e = estacoes.find((s) => s.id === id),
    meter = meters[id];
  if (!e || !meter) return null;
  const { min, max, passo } = e.controle;
  const n = (x: number) => x.toLocaleString(lang ? 'en-US' : 'pt-BR', { maximumSignificantDigits: 4 });
  return (
    <div className="mu-experiment">
      <label htmlFor="experiment-range">
        {meter.label[lang]} <strong>{n(value)}</strong>
      </label>
      <input
        id="experiment-range"
        type="range"
        min={min}
        max={max}
        step={passo}
        value={value}
        onChange={(e) => update(+e.target.value)}
      />
      <p>
        {meter.result[lang]}{' '}
        <output htmlFor="experiment-range">
          {n(meter.model(value))}{' '}
          {meter.unit === 'yr' && !lang ? 'anos' : meter.unit === 'ly' && !lang ? 'al' : meter.unit}
        </output>
      </p>
      <Instrument id={id} lang={lang} value={value} />
    </div>
  );
}

const methods = [
  {
    name: ['Régua acústica', 'Acoustic ruler'],
    text: [
      'Uma onda sonora atravessou o gás do Universo jovem. Hoje, pares de galáxias têm uma pequena preferência por essa separação. O DESI mede o ângulo e o intervalo em desvio para o vermelho dessa marca. Para obter distâncias em metros, precisamos calibrar a régua.',
      'Sound travelled through the early gas. Galaxy pairs still slightly favour that separation. DESI measures its angular and redshift extent. To convert those ratios to metres we need a calibrated ruler.',
    ],
    value: ['147,09 ± 0,26 Mpc', '147.09 ± 0.26 Mpc'],
    unit: ['Régua comóvel inferida pelo Planck em ΛCDM plano', 'Comoving ruler inferred from Planck in flat ΛCDM'],
    url: 'https://doi.org/10.1051/0004-6361/201833910',
    src: 'Planck 2018 VI',
  },
  {
    name: ['Supernovas Ia', 'Type Ia supernovae'],
    text: [
      'O brilho padronizado de uma supernova Ia revela a distância relativa à sua galáxia. Cefeidas em galáxias próximas calibram o brilho absoluto. A equipe SH0ES compara essas distâncias ao desvio para o vermelho para medir a expansão atual.',
      'The standardized brightness of a Type Ia supernova gives a relative distance. Cepheids in nearby hosts calibrate its absolute brightness. SH0ES compares distances with redshift to measure the present expansion.',
    ],
    value: ['73,04 ± 1,04', '73.04 ± 1.04'],
    unit: ['km/s/Mpc · escada local de distâncias', 'km/s/Mpc · local distance ladder'],
    url: 'https://doi.org/10.3847/2041-8213/ac5c5b',
    src: 'SH0ES 2022',
  },
  {
    name: ['Tensão de H₀', 'H₀ tension'],
    text: [
      'H₀ indica quanto a velocidade média de afastamento aumenta a cada megaparsec adicional (3,26 milhões de anos-luz). A luz fóssil, interpretada com o modelo ΛCDM plano, prevê uma expansão mais lenta que a medida com Cefeidas e supernovas locais. A origem da diferença permanece aberta.',
      'H₀ tells us how much faster galaxies recede, on average, for each extra megaparsec (3.26 million light-years). Fossil light interpreted in flat ΛCDM predicts slower expansion than nearby Cepheids and supernovae indicate. The origin of the difference remains open.',
    ],
    value: ['67,36 ± 0,54', '67.36 ± 0.54'],
    unit: ['km/s/Mpc · inferência do Planck', 'km/s/Mpc · Planck inference'],
    url: 'https://doi.org/10.1051/0004-6361/201833910',
    src: 'Planck 2018 VI',
  },
];
export function Measurement({ lang }: { lang: 0 | 1 }) {
  const [active, setActive] = useState(0);
  const m = methods[active];
  return (
    <section className="mu-methods">
      <div className="mu-method-buttons">
        {methods.map((t, i) => (
          <button key={t.src + i} type="button" onClick={() => setActive(i)} aria-pressed={active === i}>
            {t.name[lang]}
          </button>
        ))}
      </div>
      <p>{m.text[lang]}</p>
      <strong>{m.value[lang]}</strong> <span>{m.unit[lang]}</span> <a href={m.url}>{m.src}</a>
      <Instrument id="medidas" lang={lang} value={active} />
      {active === 2 && (
        <ul>
          <li>
            Planck · 67{lang ? '.' : ','}36 ± 0{lang ? '.' : ','}54 km/s/Mpc
          </li>
          <li>
            <a href={methods[1].url}>SH0ES</a> · 73{lang ? '.' : ','}04 ± 1{lang ? '.' : ','}04 km/s/Mpc
          </li>
        </ul>
      )}
    </section>
  );
}
