const fs = require('node:fs'),
  es = require('esbuild');
const read = (p) => fs.readFileSync(p, 'utf8'),
  b64 = (p) => fs.readFileSync(p).toString('base64');
const list = ['observatorio', 'luz']
  .flatMap((d) => fs.readdirSync('public/' + d).map((x) => '/' + d + '/' + x))
  .concat([
    '/viagem/buraco-negro-1200.webp',
    '/viagem/buraco-negro-m.glb',
    '/atlas/orion-short.webp',
    '/atlas/orion-long.webp',
    '/atlas/virgo.webp',
    '/atlas/desi.webp',
    '/museu/fotografias/sgr-a-eht.webp',
    '/museu/fotografias/galaxias.webp',
    '/imagens/m51.webp',
    '/museu/fotografias/planck-cmb-mapa.webp',
    '/atlas/m31.webp',
  ]);
const media = Object.fromEntries(list.map((p) => [p, b64('public' + p)]));
const app = JSON.parse(read('.next/server/pages/index.json')).pageProps;
const css =
  'body{margin:0} @font-face{font-family:"Inter Variable";font-weight:100 900;src:url(data:font/woff2;base64,' +
  b64('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2') +
  ')}' +
  read('styles/observatorio.css') +
  read('styles/travessia.css');
es.build({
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
  plugins: [
    {
      name: 'standalone',
      setup(b) {
        b.onLoad({ filter: /Journey\.tsx$/ }, ({ path }) => ({
          loader: 'tsx',
          contents: read(path)
            .replace(/<a href=\{href\}>[^<]*<\/a>/, '')
            .replace(/<a href="\/(guia|fontes)\/">[^<]*<\/a>/g, ''),
        }));
      },
    },
  ],
}).then((r) =>
  fs.writeFileSync(
    process.argv[2] || 'Cosmos-Interativo.html',
    `<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Cosmos do Zero · NEXO</title><style>${css}</style><div id="app"></div><script>const media=${JSON.stringify(media)},urls={};globalThis.cosmosMedia=function(p){if(!media[p])throw Error(p);return urls[p] ||= URL.createObjectURL(new Blob([Uint8Array.from(atob(media[p]),c=>c.charCodeAt(0))],{type:p.endsWith('mp4')?'video/mp4':p.endsWith('glb')?'model/gltf-binary':'image/webp'}))};window.course=${JSON.stringify(app)};${r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')}</script></html>`,
  ),
);
