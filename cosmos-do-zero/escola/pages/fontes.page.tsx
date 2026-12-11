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
export default function Sources({ sources }: { sources: { name: string; url: string }[] }) {
  return (
    <>
      <Meta title="Fontes e créditos" />
      <Lead
        tag="Acervo da escola"
        title="Fontes e créditos"
        text="Cada aula e bancada indica a referência usada para a relação física. Gráficos gerados pela escola identificam os modelos e suas aproximações."
      />
      <div className="wrap reading block prose">
        <h2>A viagem em dez capítulos</h2>
        <p>Saturno usa textura ilustrativa do JPL/Caltech distribuída pela <a href="https://science.nasa.gov/3d-resources/saturn/">NASA</a>. O Cosmos calcula a visão da câmera, a luz e as sombras. A inclinação indica a posição do observador em relação aos anéis. O movimento de câmera e a rotação têm tempo ilustrativo.</p>
        <p><a href={references.sky[1]}>Nebulosa do Caranguejo</a> · cinco observações em cores atribuídas. Rádio, NSF/NRAO/VLA. Infravermelho, NASA/JPL/Caltech. Visível, NASA/STScI. Ultravioleta, ESA/XMM-Newton. Raios X, NASA/CXC/SAO. <a href="https://chandra.harvard.edu/photo/image_use.html">Uso de imagens do Chandra</a>.</p>
        <p>A trilha musical original é sintetizada no aparelho. As ondas sonoras da aula sobre a régua cósmica se propagam no plasma primordial.</p>
        <ul>{Object.values(references).map(([title,url])=><li key={url}><a href={url}>{title}</a></li>)}</ul>
        <h2>Imagens e simulações</h2>
        <p>
          A fotografia de M51 é de NASA, ESA, S. Beckwith (STScI) e The Hubble Heritage Team
          (STScI/AURA). A capa de trilha usa um recorte responsivo.{' '}
          <a href="https://esahubble.org/images/heic0506a/">Imagem original</a> ·{' '}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
        </p>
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
          Blue Marble Next Generation (Terra), LROC (Lua), Hubble OPAL (Júpiter), MESSENGER (Mercúrio) e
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
