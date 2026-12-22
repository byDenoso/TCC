const fs = require('node:fs'),
  es = require('esbuild');
const read = (p) => fs.readFileSync(p, 'utf8'),
  b64 = (p) => fs.readFileSync(p).toString('base64');
const list = ['observatorio', 'luz', 'caranguejo', 'narrado', 'pistas']
  .flatMap((d) => fs.readdirSync('public/' + d).map((x) => '/' + d + '/' + x))
  .concat([
    '/viagem/buraco-negro-1200.webp',
    '/viagem/buraco-negro-m.glb',
    '/atlas/orion-visivel.webp',
    '/atlas/orion-infravermelho.webp',
    '/atlas/virgo.webp',
    '/atlas/desi.webp',
    '/museu/fotografias/sgr-a-eht.webp',
    '/museu/fotografias/galaxias.webp',
    '/imagens/m51.webp',
    '/museu/fotografias/planck-cmb-mapa.webp',
    '/atlas/m31.webp',
    ...['terra', 'lua', 'relevo', 'saturno', 'aneis'].map((x) => '/filme/' + x + '.webp'),
  ]);
// Os arquivos ficam fora do código compilado. Quando uma mídia entra em uso,
// a URL local toma o lugar da cópia em base64.
const media = list
  .map(
    (p, i) =>
      '<script type="application/octet-stream" id="cosmos-file-' + i + '">' + b64('public' + p) + '</script>',
  )
  .join('');
function setupMedia(paths) {
  const files = new Map(paths.map((p, i) => [p, 'cosmos-file-' + i]));
  const urls = new Map();
  globalThis.cosmosMedia = function (path) {
    if (urls.has(path)) return urls.get(path);
    const block = document.getElementById(files.get(path));
    if (!block) throw Error(path);
    const bytes = Uint8Array.fromBase64
      ? Uint8Array.fromBase64(block.textContent)
      : Uint8Array.from(atob(block.textContent), (c) => c.charCodeAt(0));
    const type = {
      mp3: 'audio/mpeg',
      jpg: 'image/jpeg',
      mp4: 'video/mp4',
      glb: 'model/gltf-binary',
      webp: 'image/webp',
    }[path.split('.').pop()];
    const url = URL.createObjectURL(new Blob([bytes], { type }));
    urls.set(path, url);
    block.remove();
    return url;
  };
}
const app = JSON.parse(read('.next/server/pages/index.json')).pageProps;
const css =
  ':root{--sans:"Figtree Variable",system-ui,sans-serif}*,*::before,*::after{box-sizing:border-box}body{margin:0} @font-face{font-family:"Figtree Variable";font-weight:100 900;src:url(data:font/woff2;base64,' +
  b64('node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2') +
  ')}' +
  read('styles/observatorio.css') +
  read('styles/travessia.css') +
  read('styles/viagem-viva.css') +
  read('styles/orbita.css') +
  read('styles/descobertas.css') +
  read('styles/descobrir.css') +
  read('styles/percurso.css') +
  read('styles/raio.css') +
  read('styles/nexo.css').replaceAll("url('/marca.svg')", 'url(data:image/svg+xml;base64,' + b64('public/marca.svg') + ')');
es.build({
  tsconfigRaw: { compilerOptions: { jsx: 'react-jsx' } },
  stdin: {
    contents: `import {createRoot} from "react-dom/client";import Journey from "./src/observatorio/Journey";createRoot(document.getElementById('app')).render(<Journey {...window.course}/>);`,
    loader: 'tsx',
    resolveDir: process.cwd(),
  },
  jsx: 'automatic',
  bundle: true,
  format: 'iife',
  minify: true,
  write: false,
  define: { 'process.env.NODE_ENV': '"production"' },
}).then((r) =>
  fs.writeFileSync(
    process.argv[2] || 'Cosmos-Interativo.html',
    `<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Cosmos do Zero · NEXO</title><style>${css}</style><div id="app"></div>${media}<script>history.scrollRestoration='manual';(${setupMedia.toString()})(${JSON.stringify(list)});window.course=${JSON.stringify(app)};document.addEventListener('click',function(e){const link=e.target.closest('a[href^="/"]');if(link){link.target='_blank';link.rel='noopener';link.href='https://cosmos.denerpereira.com.br'+link.getAttribute('href')}},true);${r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')}</script></html>`,
  ),
);
