// Exporta o resultado da investigação no aparelho, sem enviar respostas ao servidor.
import data from './tess.json';
import { asset } from './assets';
export async function saveInvestigation() {
  const sky = new Image();
  sky.src = asset('/observatorio/ceu.webp');
  await Promise.all([document.fonts.ready, sky.decode()]);
  const card = document.createElement('canvas');
  card.width = 1080;
  card.height = 1920;
  const c = card.getContext('2d')!;
  c.fillStyle = '#030b1a';
  c.fillRect(0, 0, 1080, 1920);
  c.drawImage(sky, -490, -90, 1870, 1242);
  const shade = c.createLinearGradient(0, 0, 0, 1100);
  shade.addColorStop(0, '#030b1a88');
  shade.addColorStop(0.4, '#030b1a99');
  shade.addColorStop(1, '#030b1a');
  c.fillStyle = shade;
  c.fillRect(0, 0, 1080, 1160);
  const amber = '#ffc481',
    paper = '#f7faff';
  function line(text: string, y: number, size: number, weight = 580, color = paper) {
    c.font = weight + ' ' + size + 'px "Inter Variable",Arial';
    c.fillStyle = color;
    c.fillText(text, 78, y, 920);
  }
  line('NEXO    /    COSMOS DO ZERO', 180, 34, 720);
  c.fillStyle = amber;
  c.fillRect(80, 284, 95, 6);
  line('Uma estrela,', 417, 108, 700);
  line('cinco instantes.', 536, 106, 700, amber);
  line('Encontrei uma queda de brilho.', 648, 53);
  line('Você consegue achar também?', 710, 53);
  const obs = data.runs[0];
  obs.light.forEach((v, i) => {
    const x = 154 + i * 193,
      y = 921;
    const glow = c.createRadialGradient(x, y, 0, x, y, 105);
    glow.addColorStop(0, 'white');
    glow.addColorStop(0.08, '#fff4d7');
    glow.addColorStop(0.25, '#ffb86e88');
    glow.addColorStop(1, '#ff9e5700');
    c.globalAlpha = Math.max(0.08, Math.min(1, 0.93 + (v - 1) * 56));
    c.fillStyle = glow;
    c.fillRect(x - 109, y - 109, 218, 218);
  });
  c.globalAlpha = 1;
  line('TESS / NASA    ·    Brilho com contraste ampliado', 1100, 30, 480, '#c2d0e5');
  line('O teste da câmera', 1255, 54, 680, amber);
  line('Escolhi o ponto dourado. Ele mudou de', 1335, 44, 470);
  line('lugar junto com as estrelas. O rosa ficou', 1394, 44, 470);
  line('no mesmo ponto do sensor.', 1453, 44, 470);
  line('Basta perder luz para provar', 1588, 58, 700);
  line('que há um planeta ali?', 1657, 58, 700);
  line('cosmos.denerpereira.com.br', 1760, 33, 610, amber);
  line('Fundo · Órion / Webb · NASA, ESA, CSA, M. McCaughrean e S. Pearson', 1821, 23, 450, '#c0cde4');
  line('Recorte · CC BY-SA 3.0 IGO    /    Luz · WASP-18, setor 2, MAST', 1855, 23, 450, '#c0cde4');
  const blob = await new Promise<Blob | null>((resolve) => card.toBlob(resolve));
  if (!blob) throw Error('Sem imagem');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'Minha-investigacao.png';
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
