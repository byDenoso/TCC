import { Html, Head, Main, NextScript } from 'next/document';

// Resolve the saved reader preference before styles paint or React hydrates.
// Nothing from storage is interpolated into the markup or accepted as CSS.
const appearance = `(function () {
  var root = document.documentElement, mode;
  try { mode = localStorage.getItem('cosmos:theme'); } catch(e) {}
  if (mode !== 'light' && mode !== 'dark') mode = 'system';
  var dark = mode === 'system' ? matchMedia('(prefers-color-scheme: dark)').matches : mode === 'dark';
  root.dataset.themeMode = mode;
  root.dataset.theme = dark ? 'dark' : 'light';
  root.style.colorScheme = root.dataset.theme;
})();`;

export default function Document() {
  return (
    <Html lang="pt-BR">
      <Head><script dangerouslySetInnerHTML={{ __html: appearance }} /></Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
