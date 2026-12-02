import { final, journey, micro, type Stop } from './catalog';
import { Measurement } from './Experiment';

type Language = 0 | 1;

export function Opening({ lang }: { lang: Language }) {
  const cover = journey.find((s) => s.id === 'galaxias')!;
  return (
    <section className="mu-opening" aria-labelledby="opening-title">
      <div className="mu-opening-copy">
        <p className="mu-kicker">{lang ? 'Interactive museum' : 'Museu interativo'}</p>
        <h1 id="opening-title" tabIndex={-1}>
          {lang ? 'From you to the edge of the observable Universe' : 'De você ao horizonte do Universo'}
        </h1>
        <p>
          {lang
            ? 'Start at a human height. Travel through the Solar System, nearby stars and galaxies until you reach the oldest light we can see.'
            : 'Comece à altura de uma pessoa. Atravesse o Sistema Solar, as estrelas vizinhas e as galáxias até chegar à luz mais antiga que podemos ver.'}
        </p>
        <a className="mu-primary-action" href={'#' + journey[0].anchor}>
          {lang ? 'Start the journey' : 'Começar a viagem'} <span aria-hidden="true">→</span>
        </a>
        <p className="mu-opening-count">
          {journey.length}{' '}
          {lang ? 'stations · optional microscopic trail' : 'estações · trilha microscópica opcional'}
        </p>
      </div>
      <figure className="mu-cover-plate">
        <img
          src={cover.image}
          srcSet={`${cover.image!.replace('.webp', '-608.webp')} 608w, ${cover.image} ${cover.width}w`}
          sizes="(max-width:800px) 100vw, 62vw"
          width={cover.width}
          height={cover.height}
          fetchPriority="high"
          alt={cover.description?.[lang]}
        />
        <figcaption>
          <strong>NGC 1300</strong> <a href={cover.archive}>{cover.credit[lang]}</a>
        </figcaption>
      </figure>
    </section>
  );
}

export function RouteMenu({ lang, value }: { lang: Language; value: string }) {
  return (
    <select
      className="mu-route-select"
      value={value}
      aria-label={lang ? 'Jump to a station or chapter' : 'Ir a uma estação ou capítulo'}
      onChange={(e) => {
        location.hash = e.currentTarget.value;
      }}
    >
      <optgroup label={lang ? 'Main journey' : 'Viagem principal'}>
        {journey.map((stop) => (
          <option value={stop.anchor} key={stop.anchor}>
            {stop.name[lang]}
          </option>
        ))}
      </optgroup>
      <optgroup label={lang ? 'Microscopic trail' : 'Trilha microscópica'}>
        {[...micro].reverse().map((stop) => (
          <option value={stop.anchor} key={stop.anchor}>
            {stop.name[lang]}
          </option>
        ))}
      </optgroup>
      <option value={final.anchor}>{final.title[lang]}</option>
    </select>
  );
}

export function ContinueJourney({
  stop,
  lang,
  compact = false,
}: {
  stop: Stop;
  lang: Language;
  compact?: boolean;
}) {
  const main = journey.includes(stop);
  const route = main ? journey : [...micro].reverse();
  const next = route[route.indexOf(stop) + 1];
  const target = next ?? (main ? final : journey[0]);
  const label = next
    ? lang
      ? 'Next'
      : 'Próxima'
    : main
      ? lang
        ? 'Final chapter'
        : 'Capítulo final'
      : lang
        ? 'Back to you'
        : 'Voltar a você';
  const link = (
    <a className={compact ? 'mu-short-next' : 'mu-primary-action'} href={'#' + target.anchor}>
      {label} <span aria-hidden="true">→</span>
    </a>
  );
  if (compact) return link;
  return (
    <nav className="mu-continue" aria-label={lang ? 'Continue the journey' : 'Continuar a viagem'}>
      <div>
        <span>{lang ? 'Up next' : 'A seguir'}</span>
        <strong>{target.name[lang]}</strong>
      </div>
      {link}
    </nav>
  );
}

export function JourneyProgress({ stop, lang }: { stop: Stop; lang: Language }) {
  const main = journey.includes(stop);
  const route = main ? journey : [...micro].reverse();
  const step = route.indexOf(stop);
  return (
    <nav className="mu-progress" aria-label={lang ? 'Journey progress' : 'Progresso da viagem'}>
      <div className="mu-progress-track">
        <span>
          {main ? (lang ? 'Station' : 'Estação') : lang ? 'Microscopic trail' : 'Trilha microscópica'}{' '}
          {step + 1} / {route.length}
        </span>
        <ol>
          {route.map((item, i) => (
            <li key={item.id}>
              <a
                href={'#' + item.anchor}
                aria-label={item.name[lang]}
                title={item.name[lang]}
                aria-current={item === stop ? 'step' : undefined}
                data-past={i < step}
              >
                <i aria-hidden="true" />
              </a>
            </li>
          ))}
        </ol>
      </div>
      <RouteMenu lang={lang} value={stop.anchor} />
      <ContinueJourney stop={stop} lang={lang} compact />
    </nav>
  );
}

export function Finale({ lang }: { lang: Language }) {
  return (
    <div className="mu-finale">
      <div className="mu-finale-top">
        <a href={'#' + journey[journey.length - 1].anchor}>
          {lang ? '← Back to fossil light' : '← Voltar à luz fóssil'}
        </a>
        <RouteMenu lang={lang} value={final.anchor} />
      </div>
      <p className="mu-kicker">{lang ? 'Final chapter' : 'Capítulo final'}</p>
      <h1 id="station-title" tabIndex={-1}>
        {final.title[lang]}
      </h1>
      <p className="mu-story">{final.story[lang]}</p>
      {final.image && (
        <figure className="mu-final-map">
          <div>
            <img src={final.image} width="1120" height="433" alt={final.description?.[lang]} />
            <span className="mu-nature">{lang ? 'Observation' : 'Observação'}</span>
          </div>
          <figcaption>
            {final.plate[lang]} · {final.credit[lang]}{' '}
            <a href={final.source}>{lang ? 'Scientific reference' : 'Referência científica'}</a>
          </figcaption>
        </figure>
      )}
      <Measurement lang={lang} />
      <div className="mu-finale-links">
        <a className="mu-primary-action" href={'/aulas/' + final.lesson + '/'}>
          {lang ? 'Study this lesson (PT)' : 'Aprofundar na aula'} <span aria-hidden="true">→</span>
        </a>
        <a href="https://nexoresearch.org/">
          {lang ? 'Explore the research at NEXO Research' : 'Explore a pesquisa no NEXO Research'}
        </a>
      </div>
    </div>
  );
}
