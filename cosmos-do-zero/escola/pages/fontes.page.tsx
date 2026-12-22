import {sources as references} from '../src/journey/book'
import { atlasMedia } from '../src/components/explorer/atlas-media';
import { stations } from '../src/components/explorer/explorer-data';
import { Lead, Meta } from '../src/components/Frame';
import { curriculum } from '../src/lib/content';
import { labs } from '../src/lib/model';
import { NEXO } from '../src/lib/school';
import { final, journey, type ImageNature } from '../src/components/museu/catalog';

const imageNature: Record<ImageNature, string> = {
  observation: 'Observação', simulation: 'Simulação', diagram: 'Diagrama', map: 'Mapa de observações',
};
export function getStaticProps() {
  return {
    props: {
      sources: [
        ...new Map(
          [...curriculum().map((c) => c.meta.reference), ...labs.map((l) => l.reference)].map((r) => [
            r.url,
            r,
          ])
        ).values(),
      ],
    },
  };
}
const fotografias = [
  {
    nome: 'Nebulosa de Órion, em luz visível e infravermelho',
    credito: 'ESO/J. Emerson/VISTA e R. Gendler. Agradecimento: Cambridge Astronomical Survey Unit',
    url: 'https://www.eso.org/public/images/eso1006c/',
  },
  {
    nome: 'Nebulosa de Carina',
    credito: 'ESO. Agradecimento: VPHAS+ Consortium/Cambridge Astronomical Survey Unit',
    url: 'https://www.eso.org/public/images/eso1250a/',
  },
  { nome: 'Nebulosa do Caranguejo, em luz visível', credito: 'ESO', url: 'https://www.eso.org/public/images/eso9948f/' },
  {
    nome: 'Galáxia de Andrômeda',
    credito: 'T.A. Rector e B.A. Wolpa/NOIRLab/NSF/AURA',
    url: 'https://noirlab.edu/public/images/noao-m31/',
  },
  {
    nome: 'NGC 1300 e Ferradura Cósmica',
    credito: 'Legacy Surveys / D. Lang (Perimeter Institute)',
    url: 'https://www.legacysurvey.org/',
  },
  {
    nome: 'Galáxia do Redemoinho (M51), M74 e aglomerados de Virgem e de Coma',
    credito: 'Sloan Digital Sky Survey, DR18',
    url: 'https://www.sdss.org/',
  },
  {
    nome: 'Mapa de Júpiter',
    credito: 'NASA/JPL/Space Science Institute · sonda Cassini',
    url: 'https://science.nasa.gov/photojournal/cassinis-best-maps-of-jupiter-cylindrical-map/',
  },
];

export default function Sources({ sources }: { sources: { name: string; url: string }[] }) {
  return (
    <>
      <Meta title="Fontes e créditos" />
      <Lead
        title="Fontes e créditos"
        text="Cada aula e bancada indica a referência usada para a relação física. Gráficos gerados pela escola identificam os modelos e suas aproximações."
      />
      <div className="wrap reading block prose">
        <h2>A viagem em dez capítulos</h2>
        <p>As 118 cenas de abertura e as capas dos capítulos são ilustrações criadas com IA para o Cosmos do Zero. Os modelos interativos mostram os efeitos físicos com tamanhos, cores e tempos adaptados. As imagens observacionais têm os créditos dos respectivos instrumentos.</p>
        <p>Saturno usa textura ilustrativa do JPL/Caltech distribuída pela <a href="https://science.nasa.gov/3d-resources/saturn/">NASA</a>. O Cosmos calcula a visão da câmera, a luz e as sombras. A inclinação indica a posição do observador em relação aos anéis. O movimento de câmera e a rotação têm tempo ilustrativo.</p>
        <p><a href={references.sky[1]}>Nebulosa do Caranguejo</a> · cinco observações em cores atribuídas. Rádio, NSF/NRAO/VLA. Infravermelho, NASA/JPL/Caltech. Visível, ESO/VLT. Ultravioleta, ESA/XMM-Newton. Raios X, NASA/CXC/SAO. <a href="https://chandra.harvard.edu/photo/image_use.html">Uso de imagens do Chandra</a>.</p>
        <p>A trilha musical original é sintetizada no aparelho. As ondas sonoras da aula sobre a régua cósmica se propagam no plasma primordial.</p>
        <ul>{Object.values(references).map(([title,url])=><li key={url}><a href={url}>{title}</a></li>)}</ul>
        <h2 id="cinema">A viagem contínua</h2>
        <p>O filme da abertura, O Último Raio, parte de uma situação impossível: uma estrela como o Sol não se apaga de repente. A espera de 8 minutos e 19 segundos é o tempo médio da luz entre o Sol e a Terra. As cenas são ilustrações tridimensionais, com tamanhos, distâncias, cores e tempos adaptados. O brilho mais antigo que aparece no filme é uma simulação feita para o site.</p>
        <p>As cenas iniciais da Terra, de Júpiter e da Lua projetam mapas em superfícies tridimensionais. A iluminação, a posição da câmera, a atmosfera, o fundo estelar e a evolução do tempo são ilustrativos. O Sol aparece em cores atribuídas. Nos dispositivos sem aceleração gráfica, as aberturas usam imagens do acervo. O perfil dos anéis de Saturno vem do modelo do acervo e a opacidade é aproximada.</p>
        <p>As imagens de Órion, NGC 1300, M51, Virgem e Andrômeda e o mapa de temperatura do Planck são observações. O enquadramento de cada abertura varia enquanto você lê. Fontes e licenças estão listadas abaixo.</p>
        <p>Os desenhos dos aprofundamentos são esquemas sem escala. A linha dos gráficos liga amostras do modelo de cada aula. O círculo claro marca o início. Entre duas amostras, a posição do ponto dourado e os números são aproximações por interpolação linear. As variáveis de contagem aparecem como pontos separados. A aula completa apresenta as hipóteses e os créditos de cada experiência.</p>
        <h2>Imagens e simulações</h2>
        <p>
          As fotografias do céu vêm de telescópios em terra e de sondas. Recortamos, giramos, alinhamos e
          ajustamos o contraste de cada uma para caber nas aulas. Todas as fotos do ESO, do NOIRLab e dos
          Legacy Surveys usam a licença <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
        </p>
        <ul>
          {fotografias.map((f) => (
            <li key={f.nome}>
              <strong>{f.nome}</strong> · <a href={f.url}>{f.credito}</a>
            </li>
          ))}
        </ul>
        <h3>Pranchas do Museu</h3>
        <ul>
          {[...journey, final].map((stop) => (
            <li key={stop.anchor}>
              <a href={'/#' + stop.anchor}>{stop.name[0]}</a> · {imageNature[stop.nature]}.{' '}
              {stop.archive ? <a href={stop.archive}>{stop.credit[0]}</a> : stop.credit[0]}
              {stop.licence && <> · <a href={stop.licence.url}>{stop.licence.name}</a></>}
            </li>
          ))}
        </ul>
        <h3>Modelos interativos</h3>
        <p>
          Os modelos 3D da viagem e os retratos dos planetas do
          Explorador usam modelos em Blender e mapas da NASA:
          Blue Marble Next Generation (Terra), LROC (Lua), sonda Cassini (Júpiter), MESSENGER (Mercúrio) e
          JPL/Caltech e USGS (demais planetas). Em Saturno, Urano e Netuno, as cores de cada latitude
          vêm desses mapas e as estrias finas são geradas. A galáxia, a teia cósmica (aproximação de
          Zel’dovich), o disco do buraco negro e a esfera de radiação de fundo são simulações.
          O buraco negro usa traçado de raios na geometria de Schwarzschild. A comparação do Museu
          inclui a <a href="https://www.eso.org/public/images/eso2208-eht-mwa/">reconstrução em rádio de Sagitário A* pelo EHT</a>.{' '}
          <a href="/viagem/manifest.json">Lista dos arquivos gerados</a>.
        </p>
        <p>
          A capa de Cosmologia mostra as anisotropias da radiação cósmica de fundo observadas pelo
          satélite Planck. Crédito ESA e Planck Collaboration. As cores representam variações de
          temperatura. O laboratório de CMB calcula o espectro do corpo negro.{' '}
          <a href="https://www.esa.int/media/planck-s-view-of-the-cosmic-microwave-background-en-213137">
            Mapa original do Planck
          </a>
          .
        </p>
        <h2>Imagens do Explorador</h2>
        <ul>
          {stations.map((station) => {
            const media = atlasMedia[station.id as keyof typeof atlasMedia];
            return <li key={station.id}><strong>{station.short}</strong> · {media.kind}. <a href={media.source}>{media.credit}</a></li>;
          })}
        </ul>
        <h2>Pesquisa pública</h2>
        <p>
          O acervo do NEXO registra hipóteses, testes e resultados com escopo próprio. Os exercícios do
          Cosmos usam dados fornecidos no enunciado ou curvas calculadas.{' '}
          <a href={NEXO}>NEXO Research</a>.
        </p>
        <h2>Bibliografia das aulas e laboratórios</h2>
        <ul>
          {sources.map((s) => (
            <li key={s.url}>
              <a href={s.url}>{s.name}</a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
