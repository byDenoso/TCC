// Diagramas do percurso. Rode depois de scripts/maps.mjs. Os arquivos finais acompanham o patch.
import sharp from 'sharp';
import { readFileSync as read } from 'node:fs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
const out = 'public/observatorio/',
  blue = '#75c7ff',
  hot = '#ffab51',
  white = '#f3f9ff',
  grey = '#7791b1',
  dark = '#07132c';
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const group = (s, x, y, a = 0, k = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${s}</g>`;
const c = (x, y, r, f = white, o = 1) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`;
const e = (x, y, w, h, f = blue, l = 2, o = 0.8) =>
  `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="none" stroke="${f}" stroke-width="${l}" opacity="${o}"/>`;
const r = (x, y, w, h, f = blue, a = 4, o = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${a}" fill="${f}" opacity="${o}"/>`;
const p = (d, f = white, w = 3, fill = 'none', o = 1) =>
  `<path d="M${d}" fill="${fill}" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const l = (x, y, X, Y, f = blue, w = 3, o = 1) => p(x + ' ' + y + 'L' + X + ' ' + Y, f, w, 'none', o);
const arrow = (x, y, X, Y, f = hot) =>
  l(x, y, X, Y, f, 6) +
  group(p('-19 -12L0 0 -19 12', f, 6), X, Y, (Math.atan2(Y - y, X - x) * 180) / Math.PI);
const disk = (x, y, s, f = blue) => c(x, y, s, f) + c(x, y, s, 'url(#shade)');
const glow = (x, y, s, f = hot) =>
  rep(14, (i) => c(x, y, s * (1 + i * i * 0.014), f, 0.055)) + c(x, y, s, f) + c(x, y, s, 'url(#shine)');
const ring = (x, y, s, f = blue, w = 3) => e(x, y, s, s, f, w);
const grain = (x, y, w, h, n, f = white, s = 2) =>
  rep(n, () => c(x + (rnd() - 0.5) * w, y + (rnd() - 0.5) * h, rnd() * s + 0.55, f, rnd() * 0.7 + 0.28));
const cloud = (x, y, w, h, n, f = blue, s = 3) =>
  rep(n, () => {
    let a = rnd() * 6.283,
      t = rnd() ** 0.8;
    return c(x + Math.cos(a) * t * w, y + Math.sin(a) * t * h, rnd() * s + 0.5, f, 0.35 + rnd() * 0.65);
  });
const bg = grain(480, 270, 960, 540, 660, white, 1.05);
const defs = `<defs><radialGradient id="shade" cx=".29" cy=".22" r=".83"><stop stop-color="white" stop-opacity=".65"/><stop offset=".53" stop-color="#07255b" stop-opacity=".1"/><stop offset="1" stop-color="#010616" stop-opacity=".97"/></radialGradient><radialGradient id="shine"><stop stop-color="white"/><stop offset=".6" stop-color="white" stop-opacity=".35"/><stop offset="1" stop-color="#ff6020" stop-opacity="0"/></radialGradient><linearGradient id="s">${['#735bf7', '#4f9cff', '#41e3d9', '#95ed75', '#ffdb64', '#ff7843', '#ff4343'].map((f, i) => '<stop offset="' + i / 6 + '" stop-color="' + f + '"/>')}</linearGradient><radialGradient id="bg"><stop stop-color="#122e50"/><stop offset="1" stop-color="#050d1d"/></radialGradient></defs>`;
const svg = (s, b = true) =>
  Buffer.from(
    '<svg width="960" height="540" xmlns="http://www.w3.org/2000/svg">' +
      defs +
      r(0, 0, 960, 540, 'url(#bg)', 0) +
      (b ? bg : '') +
      s +
      '</svg>',
  );
const pictures = {};
const data = (src) => pictures[src];
for (const src of [
  'atlas/terra',
  'atlas/jupiter',
  'atlas/orion-visivel',
  'atlas/orion-infravermelho',
  'museu/fotografias/estrelas',
  'imagens/m51',
  'museu/fotografias/planck-cmb-mapa',
  'viagem/teia-cosmica-1200',
  'atlas/m31',
  'museu/fotografias/galaxias',
  'atlas/virgo',
])
  pictures[src] =
    'data:image/png;base64,' +
    (
      await sharp('public/' + src + '.webp')
        .resize({ width: src === 'atlas/terra' ? 512 : 960 })
        .png()
        .toBuffer()
    ).toString('base64');
const im = (src, x, y, w, h = w) =>
  `<image x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="${data(src)}"/>`;
const earth = (x, y, s) => im('atlas/terra', x, y, s);
const ball = (x, y, s) => disk(x, y, s, '#dddde5');
const orbit = (x, y, w, h, t, f = hot, s = 14) =>
  e(x, y, w, h, grey) + glow(x + w * Math.cos(t), y + h * Math.sin(t), s, f);
const satellite = (x, y, k = 1) =>
  group(
    r(-92, -4, 184, 8, white) +
      [-97, 34]
        .map(
          (z) =>
            r(z, -23, 63, 46, '#1357bd') +
            rep(4, (i) => l(z + i * 16, -23, z + i * 16, 23, blue, 1)) +
            l(z, 0, z + 63, 0, blue, 1),
        )
        .join('') +
      r(-22, -33, 44, 66, hot) +
      r(-21, -20, 42, 28, white) +
      p('-32 42Q0 18 32 42Z', white, 2, white) +
      l(0, 39, 0, 58, white) +
      c(0, 58, 4, hot),
    x,
    y,
    -24,
    k,
  );
const pulse = (x, y, s, f = hot) => rep(3, (i) => ring(x, y, s + i * 14, f, 3 - i * 0.6));
const frame = async (n, s, b = true) =>
  sharp(svg(s, b))
    .webp({ quality: 90 })
    .toFile(out + n + '.webp');
const movie = async (n, fn) => {
  const ff = spawn(
    'ffmpeg',
    [
      '-loglevel',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-framerate',
      '30',
      '-vcodec',
      'mjpeg',
      '-i',
      '-',
      '-an',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      '-crf',
      '18',
      out + n + '.mp4',
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  );
  for (let i = 0; i < 180; i++) {
    let s = fn(i / 180);
    if (i === 69) await frame(n, s);
    let img = await sharp(svg(s)).jpeg({ quality: 94 }).toBuffer();
    if (!ff.stdin.write(img)) await once(ff.stdin, 'drain');
  }
  ff.stdin.end();
  if ((await once(ff, 'exit'))[0]) throw Error('ffmpeg');
};
if (process.argv.includes('--filmes')) {
  await movie(
    11,
    (t) =>
      earth(150, 285, 274) +
      satellite(795, 216, 1.25) +
      l(262, 273, 745, 225, grey, 2) +
      glow(
        262 + 483 * (1 - Math.abs(2 * t - 1)),
        273 - 48 * (1 - Math.abs(2 * t - 1)),
        10,
        t < 0.5 ? hot : blue,
      ) +
      pulse(t < 0.5 ? 260 : 745, t < 0.5 ? 273 : 225, (t % 0.5) * 100),
  );
  await movie(26, (t) => {
    let a = t * 2 * Math.PI;
    return (
      e(480, 270, 338, 205, grey) +
      (t > 0.5 ? satellite(480 + 338 * Math.cos(a), 270 + 205 * Math.sin(a), 0.75) : '') +
      earth(480, 270, 350) +
      (t <= 0.5 ? satellite(480 + 338 * Math.cos(a), 270 + 205 * Math.sin(a), 0.75) : '')
    );
  });
  await movie(32, (t) => {
    let a = 2 * Math.PI * t;
    for (let i = 0; i < 15; i++) a = 2 * Math.PI * t + 0.8 * Math.sin(a);
    let x = 480 + 340 * Math.cos(a),
      y = 270 + 204 * Math.sin(a);
    return (
      e(480, 270, 340, 204, grey) +
      glow(752, 270, 30) +
      rep(22, (i) =>
        l(x, y, x + (x - 752) * 0.42, y + (y - 270) * 0.42 + 16 * Math.sin(i * 42), blue, 2, 0.12),
      ) +
      glow(x, y, 10, blue)
    );
  });
  process.exit();
}
const plates = {};
const set = (i, s) => (plates[i] = s);
const pair = (fn) => [245, 715].map((x, i) => fn(x, i)).join('') + l(480, 64, 480, 476, grey, 1, 0.55);
const car = (x, y, f = hot) =>
  group(
    r(-55, -26, 110, 36, f, 9) +
      p('-36 -25L-21 -48H20L39 -25Z', f, 3, blue) +
      [-32, 32].map((u) => c(u, 12, 13, dark) + ring(u, 12, 10, white, 4)).join(''),
    x,
    y,
  );
const town = rep(24, (i) => {
  let h = rnd() * 150 + 30;
  return (
    r(40 * i, 426 - h, 39, h, '#16345b') +
    rep(8, (j) =>
      r(
        i * 40 + 6 + (j % 2) * 16,
        435 - h + Math.floor(j / 2) * 18,
        7,
        9,
        rnd() < 0.5 ? hot : blue,
        0,
        0.7,
      ),
    )
  );
});
const block = (x, y, w = 98) =>
  r(x - w / 2, y - w, w, w, '#205b9f', 6) +
  p([x - w / 2, y - w].join(' ') + 'l' + w + ' ' + w + 'm0 -' + w + 'l-' + w + ' ' + w, blue, 5);
const spiral = (x, y, k = 1, a = 0) =>
  group(
    rep(2000, (i) => {
      let t = rnd() ** 0.65 * 6,
        b = t + (i % 2) * Math.PI + rnd() * 0.55;
      return c(
        t * 31 * Math.cos(b) + (rnd() - 0.5) * 24,
        t * 19 * Math.sin(b) + (rnd() - 0.5) * 18,
        rnd() * 2 + 0.4,
        i % 4 ? white : blue,
        0.69,
      );
    }) + glow(0, 0, 14),
    x,
    y,
    a,
    k,
  );
const beam = (x, y, X, Y, w, f = hot) =>
  p(x + ' ' + y + 'L' + X + ' ' + (Y - w) + 'V' + (Y + w) + 'Z', f, 2, f, 0.26);
const slit = (y, f) => r(121, y, 718, 94, 'url(#s)') + f.map((x) => r(x, y, 10, 94, dark, 0)).join('');
const vibrate = (x, y, w, h, n, f = blue) =>
  p(
    rep(
      130,
      (i) => (i ? 'L' : '') + (x + (w * i) / 129) + ' ' + (y + h * Math.sin((i / 129) * n * Math.PI)),
    ),
    f,
    6,
  );
const sphere = (x, y, s, f = blue) =>
  disk(x, y, s, f) + e(x, y, s, s * 0.27, white, 2) + e(x, y, s * 0.5, s, white, 2);
const hour = (x, y, s) =>
  ring(x, y, s, white, 5) +
  rep(12, (i) => group(l(0, -s * 0.86, 0, -s * 0.72, grey, 4), x, y, i * 30)) +
  l(x, y, x, y - s * 0.56, white, 6) +
  l(x, y, x + s * 0.5, y + s * 0.23, hot, 6);
const gas = (x, y, w, h, n, f = blue) =>
  r(x - w / 2, y - h / 2, w, h, '#19529b', 9, 0.43) + grain(x, y, w - 16, h - 12, n, f, 6);
const starField = (x, s) => cloud(x, 270, s, s, 620, blue, 3) + cloud(x, 270, s * 0.56, s * 0.56, 245, hot);
const sun = (x = 480, y = 270, s = 73) => glow(x, y, s);
const watch = (x, y) =>
  c(x, y - 57, 14, white) +
  r(x - 13, y - 41, 26, 46, blue) +
  l(x - 7, y, x - 13, y + 38, white, 8) +
  l(x + 7, y, x + 13, y + 38, white, 8);
set(
  1,
  earth(340, 296, 460) +
    l(387, 254, 678, 139, white) +
    ring(387, 254, 12, hot, 5) +
    ring(735, 139, 57, white) +
    c(735, 139, 48, blue) +
    p('698 140l37 -33 37 33h-9v27h-56v-27Z', white, 3, dark),
);
set(
  2,
  town +
    r(66, 97, 828, 322, '#345068', 28) +
    rep(5, (i) => r(94 + 158 * i, 125, 141, 186, dark, 10) + watch(165 + 158 * i, 245)) +
    r(65, 338, 830, 16, hot) +
    l(0, 448, 960, 448, white, 6) +
    arrow(356, 60, 605, 60),
);
set(
  3,
  rep(
    2,
    (i) =>
      l(54, 200 + i * 204, 910, 200 + i * 204, grey) +
      rep(4, (j) => car(125 + j * (144 + i * 91), 176 + i * 204, i ? hot : blue)),
  ),
);
set(
  4,
  [0, 1]
    .map(
      (i) =>
        car(118, 195 + i * 204) +
        l(185, 193 + i * 204, 185 + 168 * (i ? 4 : 1), 193 + i * 204, grey, 14) +
        r(185 + 168 * (i ? 4 : 1), 137 + i * 204, 9, 91, hot),
    )
    .join(''),
);
set(
  5,
  rep(7, (i) => {
    let x = 104 + i * 125;
    let v = [-1, -0.6, 0, 0.6, 1, 0.6, 0][i];
    return (
      c(x, 270, 57, '#192942') +
      group(
        rep(114, (j) => {
          let w = Math.sqrt(57 ** 2 - (j - 57) ** 2);
          return l(-v * w, j - 57, w, j - 57, i === 0 ? '#192942' : white, 1.7);
        }),
        x,
        270,
        i > 4 ? 180 : 0,
      )
    );
  }),
);
const tower = (x, h) =>
  group(
    p('0 0L-30 65H30Z', white, 3, hot) +
      r(-24, 66, 48, h - 66, blue, 1) +
      rep(6, (i) => r(-10, 80 + (i * (h - 92)) / 6, 20, 13, dark, 1)) +
      l(0, 0, 0, -20, white, 4) +
      c(0, -21, 5, hot),
    x,
    435 - h,
  );
set(
  6,
  town +
    tower(758, 360) +
    r(0, 435, 960, 105, '#071328') +
    watch(176, 397) +
    l(176, 340, 758, 75, hot, 5) +
    l(176, 340, 735, 340, white, 2) +
    p('289 340A113 113 0 0 0 279 293', hot, 5),
);
set(7, im('atlas/jupiter', 480, 270, 498) + rep(11, (i) => earth(280 + 40 * i, 270, 40)));
set(
  8,
  pair(
    (x, i) =>
      sun(x - 154, 270, 20) +
      beam(x - 125, 270, x + 24 + 142 * i, 270, 74 + 76 * i) +
      r(x + 24 + 142 * i, 225, 14, 90, blue),
  ),
);
set(9, sun(57, 270, 156) + rep(7, (i) => glow(240 + i * 65, 270, 7)) + earth(807, 270, 233));
set(
  10,
  earth(67, 270, 330) + ball(843, 270, 63) + arrow(228, 237, 776, 237) + arrow(776, 300, 228, 300, blue),
);
set(
  12,
  rep(7, (i) =>
    r(
      73 + i * 118,
      120,
      98,
      300,
      ['#5d2017', '#ad2318', '#ef4c1d', '#ff7628', '#ffad41', '#ffe491', white][i],
      40,
    ),
  ),
);
set(13, glow(247, 270, 99, '#ff613d') + glow(713, 270, 99, '#72bcff'));
set(14, glow(208, 270, 67, hot) + glow(668, 270, 165, hot));
set(
  15,
  slit(127, [232, 315, 486, 501, 611, 688, 716]) +
    r(121, 316, 718, 94, '#030812') +
    r(486, 316, 10, 94, '#ffd859') +
    r(501, 316, 10, 94, '#ffd859') +
    l(490, 233, 490, 304, white, 2),
);
set(16, vibrate(80, 167, 800, 74, 8) + vibrate(80, 167, 800, -74, 8, hot) + l(80, 371, 880, 371, white, 6));
set(
  17,
  p('257 36V217M257 241V299M257 323V502', white, 12) +
    rep(7, (i) => p('' + (110 - i * 26) + ' 60V480', blue, 2)) +
    rep(11, (i) =>
      [229, 311]
        .map((y) =>
          p(
            '257 ' +
              (y - 42 - i * 49) +
              'a' +
              (42 + i * 49) +
              ' ' +
              (42 + i * 49) +
              ' 0 0 1 0 ' +
              (84 + i * 98),
            blue,
            2,
          ),
        )
        .join(''),
    ) +
    rep(9, (i) => r(842, 55 + 49 * i, 28, 23, white, 7, 1 - Math.abs(i - 4) * 0.17)),
);
set(
  18,
  rep(
    3,
    (i) =>
      vibrate(173, 119 + i * 151, 614, 55, i + 1) +
      vibrate(173, 119 + i * 151, 614, -55, i + 1, hot) +
      c(173, 119 + i * 151, 10) +
      c(787, 119 + i * 151, 10),
  ),
);
set(
  19,
  rep(7, (i) => ring(611 - i * 46, 270, 35 + 65 * i, i < 3 ? blue : hot)) +
    glow(611, 270, 17) +
    arrow(653, 270, 823, 270),
);
set(
  20,
  satellite(246, 270, 1.42) + arrow(128, 121, 344, 121) + beam(366, 225, 903, 225, 65) + glow(364, 225, 12),
);
set(
  21,
  hour(218, 270, 116) +
    p('354 270Q560 -100 814 247Q580 628 354 270', blue) +
    satellite(676, 158, 0.79) +
    arrow(654, 408, 553, 414),
);
set(22, im('atlas/orion-visivel', 239, 270, 478, 540) + im('atlas/orion-infravermelho', 721, 270, 478, 540));
set(
  23,
  pair(
    (x, i) =>
      r(x - 192, 351, 384, 58, grey) +
      rep(i ? 1 : 5, (j) => vibrate(x - 189, 92 + j * 51, 228, 16, i ? 16 : 6, i ? '#bfa0ff' : '#ff674d')) +
      (i ? arrow(x + 47, 349, x + 142, 140) + disk(x + 156, 113, 16) : c(x + 45, 351, 12)),
  ),
);
set(
  24,
  r(151, 80, 26, 380, hot) +
    r(786, 80, 26, 380, blue) +
    rep(6, (i) => arrow(206, 110 + 64 * i, 758, 110 + 64 * i, white)) +
    disk(423, 238, 23, hot),
);
set(
  25,
  rep(9, (i) =>
    rep(5, (j) => ring(124 + i * 88, 93 + j * 88, 7, grey, 1) + c(124 + i * 88, 93 + j * 88, 2, grey)),
  ) +
    p('58 435H468A171 171 0 0 0 639 264', hot, 6) +
    arrow(639, 264, 639, 135) +
    disk(639, 99, 22, hot),
);
set(
  27,
  town +
    car(368, 388) +
    hour(690, 171, 107) +
    l(0, 427, 960, 427, grey, 5) +
    rep(8, (i) => r(75 + i * 118, 460, 60, 7, white)),
);
set(
  28,
  rep(2, (i) => {
    let x = 252 + 456 * i,
      h = 174 + 149 * i;
    return (
      l(x - 100, 77, x + 100, 77, white, 9) +
      l(x, 77, x + h * 0.33, 77 + h, white, 3) +
      p(x - h * 0.33 + ' ' + (77 + h) + 'q' + h * 0.33 + ' ' + h * 0.21 + ' ' + h * 0.66 + ' 0', grey) +
      disk(x + h * 0.33, 77 + h, 34, hot)
    );
  }),
);
set(
  29,
  earth(187, 270, 334) +
    arrow(455, 270, 320, 270) +
    arrow(775, 270, 730, 270) +
    disk(480, 270, 20) +
    disk(800, 270, 20),
);
set(
  30,
  earth(310, 346, 263) +
    p('94 477 C27 119 524 17 613 407', grey) +
    p('94 477Q37 106 836 75', hot, 5) +
    satellite(807, 77, 0.75),
);
set(
  31,
  sun() +
    e(480, 270, 128, 103) +
    e(480, 270, 370, 208) +
    rep(
      6,
      (i) =>
        c(480 + 128 * Math.cos(i * 0.73), 270 + 103 * Math.sin(i * 0.73), 10, hot, 0.33 + i * 0.13) +
        c(480 + 370 * Math.cos(i * 0.15), 270 + 208 * Math.sin(i * 0.15), 9, white, 0.33 + i * 0.13),
    ),
);
set(
  33,
  e(421, 270, 243, 135, blue, 12) +
    earth(421, 270, 273) +
    ball(849, 270, 48) +
    arrow(224, 270, 94, 270) +
    arrow(618, 270, 748, 270),
);
set(
  34,
  l(480, 30, 480, 270, white) +
    l(230, 352, 730, 188, white, 9) +
    disk(230, 352, 27) +
    disk(730, 188, 27) +
    disk(190, 180, 90, hot) +
    disk(770, 360, 90, hot) +
    arrow(230, 312, 203, 276) +
    arrow(730, 222, 751, 261),
);
set(35, sphere(480, 270, 213) + p('290 240Q479 9 670 240', hot, 8) + c(290, 240, 10) + c(670, 240, 10));
set(
  36,
  r(317, 119, 326, 302, '#1e4070') +
    p('320 191L635 319 323 409 502 121 636 223 322 283', hot, 5) +
    glow(501, 126, 14) +
    rep(6, (i) => e(480, 275, 233 + i * 39, 169 + i * 18, blue, 2, 0.6 - i * 0.07)),
);
set(
  37,
  spiral(480, 270, 1, 27) +
    rep(4, (i) => group(p('165 -64Q191 0 165 64', blue, 12), 480, 270, 90 * i + 24)),
);
set(
  38,
  pair(
    (x, i) =>
      sphere(x, 270, 175) + l(x - (i ? 52 : 87), i ? 130 : 270, x + (i ? 52 : 87), i ? 130 : 270, hot, 10),
  ),
);
set(39, sphere(480, 270, 206) + p('335 300Q340 127 480 64Q620 127 625 300', hot, 7) + c(480, 64, 9));
set(
  40,
  im('museu/fotografias/estrelas', 480, 270, 492) + ring(480, 270, 78, white, 3) + glow(480, 270, 56),
);
set(41, block(480, 330, 120) + arrow(150, 270, 398, 270) + arrow(810, 270, 562, 270, blue));
set(
  42,
  block(467, 367, 172) +
    l(63, 370, 907, 370, white, 6) +
    arrow(565, 243, 840, 243) +
    arrow(367, 352, 92, 352, blue) +
    rep(42, (i) => l(72 + i * 20, 389, 57 + i * 20, 410, grey)),
);
set(
  43,
  car(237, 270) +
    car(754, 270) +
    arrow(317, 256, 653, 256) +
    rep(5, (i) => l(665 - i * 12, 302 + i * 12, 768, 302 + i * 12, grey, 2)),
);
set(
  44,
  pair(
    (x, i) =>
      gas(x, 270 + i * 80, 291, 350 - i * 160, 106) +
      r(x - 155, 77 + i * 160, 310, 18, white) +
      r(x - 14, 16, 28, 61 + i * 160, grey),
  ),
);
set(
  45,
  pair(
    (x, i) =>
      gas(x, 270 + i * 82, 235, 340 - i * 164, 104, i ? hot : blue) +
      r(x - 121, 82 + i * 164, 242, 22, grey) +
      (i ? arrow(x, 64, x, 221) : ''),
  ),
);
set(
  46,
  disk(172, 239, 45) +
    disk(172, 341, 45, hot) +
    arrow(262, 284, 422, 284) +
    disk(557, 286, 45) +
    disk(618, 284, 45, hot) +
    vibrate(659, 180, 214, 24, 8, hot),
);
set(
  48,
  glow(244, 270, 125, blue) + glow(717, 270, 49, '#ff724d') + hour(376, 403, 53) + hour(809, 394, 81),
);
set(
  49,
  pair(
    (x, i) => disk(x, 270, 144 - i * 57, white) + cloud(x, 270, 125 - i * 54, 125 - i * 54, 151, blue, 4),
  ),
);
set(
  51,
  earth(280, 451, 528) +
    satellite(747, 146) +
    hour(421, 178, 54) +
    hour(816, 320, 66) +
    l(719, 207, 506, 349, hot, 3),
);
set(
  52,
  c(480, 270, 96, '#000') +
    ring(480, 270, 100, hot, 9) +
    e(480, 270, 311, 214) +
    p('192 350C382 628 891 243 560 170L520 205', hot, 5) +
    disk(260, 120, 15, white),
);
const shell = (x, y, w, h, n, f) =>
  rep(n, () => {
    let a = rnd() * 6.283,
      b = 0.89 + rnd() * 0.2;
    return c(x + Math.cos(a) * w * b, y + Math.sin(a) * h * b, rnd() * 2.8 + 0.5, f, 0.88);
  });
const target = (x, y) => rep(4, (i) => c(x, y, 153 - 37 * i, i % 2 ? '#124b87' : white)) + c(x, y, 20, hot);
const grid = (x, y, gap, n = 4) =>
  rep(n, (i) =>
    rep(n, (j) => glow(x + (i - (n - 1) / 2) * gap, y + (j - (n - 1) / 2) * gap, 6, i + j ? blue : hot)),
  );
const light = (x, y, s) => l(x, y, x, 443, grey, 5) + glow(x, y, s);
const lens = (x, y, s) =>
  e(x, y, s, s * 0.29, white, 6) +
  p([x - s, y].join(' ') + 'q' + s + ' ' + 2 * s + ' ' + 2 * s + ' 0', blue, 4, '#15539b');
const cosmic = (x, y, s, f = hot) =>
  rep(6, (i) => glow(x + s * Math.cos(i * 1.047), y + s * Math.sin(i * 1.047), 6, f)) +
  glow(x, y, 8, white);
const rank = (gaps, y) => {
  let x = 100;
  return gaps.map((d, i) => glow((x += d), y, 11, i === gaps.length - 1 ? hot : blue)).join('');
};
const scale = (x, y, a) =>
  r(x - 148, y, 296, 38, grey) +
  r(x - 100, y + 40, 201, 48, blue) +
  r(x - 76, y + 55, 152, 11, white) +
  r(x - 97, y - 99, 194, 99, '#b26538') +
  p(x - 41 + ' ' + (y - 98) + 'v-21h82v21', hot, 6) +
  (a ? r(x - 99, y - 153, 194, 46, white) + r(x - 99, y - 153, 194, 8, blue) : '');
const candle = (x, y, s) =>
  glow(x, y, s, white) +
  l(x - s * 2.4, y, x + s * 2.4, y, white, 2) +
  l(x, y - s * 2.4, x, y + s * 2.4, white, 2);
set(54, spiral(480, 270, 1.95) + e(480, 270, 116, 71, hot, 15) + e(480, 270, 315, 193, hot, 15));
set(
  55,
  im('imagens/m51', 480, 270, 960, 540) + e(447, 285, 306, 197, white, 3) + arrow(724, 207, 764, 284),
);
set(56, spiral(346, 221, 1.35, -26) + spiral(620, 312, 1.23, 36) + cloud(483, 258, 68, 130, 600, hot));
set(
  57,
  car(104, 258) +
    arrow(174, 242, 286, 242) +
    car(372, 258, blue) +
    l(480, 76, 480, 465, grey) +
    car(630, 258) +
    car(742, 258, blue) +
    arrow(805, 242, 861, 242),
);
set(58, im('viagem/teia-cosmica-1200', 480, 270, 960, 540));
set(
  59,
  pair(
    (x, i) =>
      grain(x, 270, 341, 341, i ? 770 : 90, blue, 4) +
      cloud(x, 270, 70, 70, 37, hot, 5) +
      ring(x, 270, 86, white, 2),
  ),
);
set(
  60,
  pair((x, i) =>
    rep(i ? 3 : 22, (j) =>
      cloud(
        x + Math.cos(j * 7) * 128,
        270 + Math.sin(j * 7) * 137,
        i ? 82 : 25,
        i ? 82 : 25,
        i ? 509 : 67,
        blue,
      ),
    ),
  ),
);
set(
  61,
  pair(
    (x, i) =>
      rep(9, (j) => {
        let X = x + (j % 3) * 110 - 110,
          Y = 270 + Math.floor(j / 3) * 110 - 110;
        return i ? rep(25, (k) => c(X, Y, 12 + 2 * k, blue, 0.032)) : cloud(X, Y, 39, 39, 123);
      }) + ring(x, 270, i ? 165 : 47, hot, 4),
  ),
);
set(
  62,
  rep(12, (i) =>
    group(
      r(-39, -208, 78, 68, i === 11 ? hot : '#25579d', 7) +
        rep(4, (j) => l(-30 + j * 20, -197, -30 + j * 20, -183, white, 3)),
      480,
      270,
      30 * i,
    ),
  ) +
    earth(480, 270, 247) +
    glow(415, 137, 7),
);
set(
  63,
  rank([0, 225, 167, 130, 105, 84, 66], 270) +
    rep(7, (i) => hour([100, 325, 492, 622, 727, 811, 877][i], 176, 22)),
);
set(
  64,
  p('67 398C220 413 212 71 460 151S736 452 898 190', blue, 6) +
    [111, 350, 620, 830].map((x, i) => hour(x, [385, 151, 237, 262][i], 43)).join(''),
);
set(
  65,
  pair(
    (x, i) =>
      c(x, 270, 118 + i * 80, '#c68951') +
      cloud(x, 270, 111 + 75 * i, 111 + 75 * i, 917, '#ffe2a2', 2) +
      rep(7, (j) =>
        disk(
          x + Math.cos(j) * (0.75 * (118 + i * 80)),
          270 + Math.sin(j) * (0.75 * (118 + i * 80)),
          11,
          '#502821',
        ),
      ) +
      disk(x, 270, 11, dark),
  ),
);
set(
  66,
  pair((x, i) => grid(x, 270, 65 + i * 50) + ring(x - 32.5 - i * 25, 237.5 - i * 25, 21, hot, 4)),
);
set(
  67,
  slit(113, [226, 300, 412, 488, 653]) + slit(326, [270, 361, 497, 590, 790]) + arrow(489, 220, 582, 307),
);
set(
  68,
  grain(480, 270, 895, 438, 175, blue, 7) +
    p('0 142L212 213 155 370 396 244 568 434 779 134 688 95 912 382', hot, 6) +
    glow(912, 382, 16),
);
set(
  69,
  pair(
    (x, i) =>
      gas(x, 270, 343 - i * 124, 344 - i * 125, 81) +
      rep(4, (j) =>
        vibrate(x - 153 + i * 59, 170 + i * 39 + j * (64 - i * 26), 305 - i * 117, 13, 6 + i * 10, hot),
      ),
  ),
);
set(70, disk(480, 270, 194, grey) + disk(480, 188, 79, hot) + disk(403, 328, 54) + disk(557, 328, 54));
set(
  71,
  disk(190, 270, 62, grey) +
    rep(3, (i) => arrow(279, 270, [735, 624, 803][i], [104, 270, 444][i], [hot, white, blue][i])) +
    disk(770, 91, 35, hot) +
    disk(704, 270, 53) +
    pulse(845, 454, 7, blue),
);
set(
  72,
  earth(480, 1030, 1574) +
    rep(5, (i) => e(480, 1016, 826 + i * 38, 718 + i * 38, blue, 2, 0.4)) +
    l(292, 39, 548, 378, hot, 5) +
    glow(535, 360, 9) +
    hour(721, 137, 61),
);
set(
  73,
  rep(10, (i) => vibrate(45, 84 + 41 * i, 323, 12, 7, blue) + vibrate(580, 84 + 41 * i, 323, 12, 14, hot)) +
    rep(5, (i) => glow(476, 119 + i * 75, 10, i % 2 ? hot : blue)),
);
set(
  74,
  pair(
    (x, i) =>
      grain(x, 270, 347, 392, i ? 32 : 480, blue, 4) +
      p(i ? '550 270H887' : '72 301L178 134 212 381 316 177 402 265', hot, 5),
  ),
);
set(75, beam(75, 270, 806, 270, 166, white) + sun(786, 270, 157) + ball(385, 270, 68) + c(75, 270, 12));
set(
  76,
  vibrate(59, 270, 300, 61, 18, hot) + vibrate(360, 270, 531, 61, 4, '#fe785a') + arrow(434, 410, 848, 410),
);
set(77, im('museu/fotografias/planck-cmb-mapa', 480, 270, 960, 540));
set(
  78,
  pair(
    (x, i) =>
      gas(x, 334 - i * 65, 213, 209 + i * 130, 86, i ? blue : hot) +
      r(x - 124, 213 - i * 130, 248, 21, white) +
      block(x, 213 - i * 130, 64),
  ),
);
set(
  79,
  cloud(480, 270, 410, 244, 4350, blue) + spiral(480, 270, 1.14, -14) + orbit(480, 270, 383, 191, 0.52),
);
set(
  80,
  rep(3, (i) => shell(480, 270, 112 + i * 60, 112 + i * 60, 547, i ? grey : hot)) +
    glow(480, 270, 28) +
    orbit(480, 270, 146, 146, 0.68, white),
);
set(81, im('atlas/virgo', 480, 270, 960, 540) + candle(311, 187, 17) + candle(716, 322, 7));
set(
  82,
  rep(
    3,
    (i) =>
      gas(194 + i * 286, 270, 236, 236, 120 - i * 32, [hot, blue, white][i]) +
      rep(5, (j) => vibrate(103 + i * 286, 190 + j * 41, 180, 9, 12 - 4 * i, [hot, blue, white][i])),
  ),
);
set(83, rank([0, 55, 90, 139, 198, 267], 168) + rank([0, 267, 198, 139, 90, 55], 389));
set(
  84,
  rep(
    3,
    (i) =>
      r(60 + i * 302, 147, 231, 239, '#134795') +
      grain(176 + i * 302, 266, 215, 216, [210, 75, 21][i], white, 6),
  ),
);
set(
  85,
  rep(3, (i) => starField(176 + i * 307, 138 - i * 42)),
);
set(
  86,
  pair(
    (x, i) =>
      grain(x, 270, 394, 425, i ? 62 : 640, white, 3) + cloud(x, 270, 77 + i * 55, 77 + i * 55, 224, hot),
  ),
);
set(
  87,
  pair(
    (x, i) =>
      starField(x, 93) + rep(6, (j) => group(arrow(0, i ? 112 : 194, 0, i ? 194 : 112), x, 270, 60 * j)),
  ),
);
set(
  88,
  rep(
    3,
    (i) =>
      grid(181 + i * 297, 270, 54 + i * 19, 3) +
      cloud(181 + i * 297, 270, 49 - i * 15, 49 - i * 15, 105, hot, 3),
  ),
);
const rain = (x, w, n) =>
  rep(n, () => {
    let a = x + w * (rnd() - 0.5),
      b = 42 + rnd() * 211;
    return l(a, b, a, b + 15, blue, 2);
  });
set(
  89,
  pair((x, i) => rain(x, 160 + i * 194, 52 + i * 64) + lens(x, 297, 79 + i * 96)),
);
set(
  90,
  pair(
    (x, i) =>
      c(x, 270, 88 + i * 88, '#1e4a8d') +
      ring(x, 270, 88 + i * 88, white, 4) +
      cloud(x, 270, 80 + i * 80, 80 + i * 80, i ? 200 : 50, white, 4),
  ),
);
set(
  91,
  pair((x, i) => rep(5, (j) => l(x - 157 + 78 * j, 79, x - 157 + 78 * j, 453, grey, 18))) +
    r(138, 173, 72, 309, '#efae85', 36) +
    r(747, 173, 72, 309, '#efae85', 36),
);
set(
  92,
  sun(480, 404, 36) +
    e(480, 404, 309, 78) +
    earth(171, 404, 76) +
    earth(789, 404, 76) +
    p('171 374L480 91 789 374', blue, 4) +
    candle(480, 91, 15),
);
set(
  93,
  pair(
    (x, i) =>
      p(x - 132 + ' 427L' + x + ' ' + (265 - i * 177) + ' ' + (x + 132) + ' 427', blue) +
      candle(x, 265 - i * 177, 12) +
      earth(x - 132, 427, 65) +
      earth(x + 132, 427, 65),
  ),
);
set(94, town + rep(5, (i) => light(107 + i * 180, 128 + 52 * i, 44 - i * 9)));
set(95, rep(5, (i) => glow(99 + i * i * 46, 270, 30 - i * 5, hot)) + arrow(98, 391, 870, 391));
set(96, cloud(480, 270, 400, 236, 740, white) + shell(480, 270, 183, 183, 340, blue) + glow(480, 270, 14));
set(
  97,
  rep(5, (i) => ring(480, 270, 39 + i * 43, blue, 2 + i)) +
    shell(480, 270, 219, 219, 351, hot) +
    hour(480, 270, 52),
);
set(
  98,
  earth(480, 437, 96) +
    p('218 132L480 437 742 132', grey) +
    l(218, 132, 742, 132, hot, 6) +
    l(480, 65, 480, 337, blue, 6) +
    [
      [218, 132],
      [742, 132],
      [480, 65],
      [480, 337],
    ]
      .map(([x, y]) => spiral(x, y, 0.26))
      .join(''),
);
set(
  99,
  rep(
    3,
    (i) =>
      r(163, 111 + i * 125, 666, 78, hot) +
      rep(19, (j) => r(217 + j * 32, 111 + i * 125, 4, j % 4 ? 19 : 37, dark)),
  ) +
    l(217, 59, 217, 485, white, 6) +
    l(125, 59, 125, 485, blue, 6),
);
set(
  100,
  pair(
    (x, i) =>
      target(x, 270) + cloud(x + 85 - i * 85, 226 + i * 44, i ? 119 : 24, i ? 119 : 24, 13, dark, 9),
  ),
);
set(
  101,
  rep(
    3,
    (i) =>
      r(95 + i * 271, 224, 212, 185, dark) +
      grain(201 + i * 271, 315, 198, 166, 22 + 158 * i, white, 4) +
      glow(201 + i * 271, 132, 6 + i * 17),
  ),
);
set(
  102,
  pair(
    (x, i) =>
      r(x - 168, 99, 336, 342, dark) + grain(x, 270, 324, 330, 113, white) + (i ? candle(x, 270, 37) : ''),
  ),
);
set(
  103,
  candle(480, 270, 16) +
    l(212, 198, 435, 270, grey) +
    l(530, 270, 769, 357, grey) +
    glow(187, 194, 48, hot) +
    spiral(772, 351, 0.76, 35) +
    candle(818, 306, 23),
);
set(
  104,
  rep(5, (i) => glow(145 + 168 * i, 270, 12 + i * 14, white) + ring(145 + i * 168, 270, 68, blue, 1)),
);
set(
  105,
  pair((x, i) => scale(x, 293, !!i)),
);
set(
  106,
  im('museu/fotografias/planck-cmb-mapa', 239, 270, 478, 540) +
    im('imagens/m51', 721, 270, 478, 540) +
    candle(766, 224, 19),
);
set(
  107,
  glow(480, 270, 21) +
    rep(8, (i) =>
      group(
        glow(0, 70 + (i % 2) * 72, 8, white) + arrow(0, 88 + (i % 2) * 72, 0, 133 + (i % 2) * 110),
        480,
        270,
        45 * i,
      ),
    ),
);
set(108, im('atlas/m31', 480, 270, 960, 540));
set(
  109,
  beam(96, 270, 824, 270, 195, blue) +
    l(402, 187, 402, 353, hot, 10) +
    l(824, 75, 824, 465, white, 10) +
    c(96, 270, 10),
);
set(
  110,
  cloud(253, 247, 158, 185, 830, blue) +
    cloud(709, 270, 168, 203, 790, blue) +
    cloud(481, 270, 138, 214, 1610, '#ff9766') +
    arrow(262, 274, 83, 274) +
    arrow(690, 274, 887, 274),
);
set(
  111,
  cloud(480, 270, 197, 184, 734, blue) +
    rep(13, (i) => group(e(0, 203, 33, 7, white, 4), 480, 270, (i * 360) / 13)),
);
set(
  112,
  rep(
    3,
    (i) =>
      p('96 270Q594 270 880 ' + (83 + i * 187), [blue, white, hot][i], 3) + spiral(837, 86 + i * 181, 0.39),
  ) + spiral(96, 270, 0.49),
);
set(
  113,
  pair(
    (x, i) =>
      gas(x, 270, 350, 335, 102, i ? hot : blue) +
      rep(4, (j) => group(arrow(0, i ? 204 : 94, 0, i ? 94 : 204), x, 270, j * 90)),
  ),
);
set(
  114,
  p('104 271Q351 -23 504 170T875 267', hot, 6) +
    p('104 271Q351 563 504 370T875 273', blue, 6) +
    hour(875, 270, 56),
);
const hole = (x, y, s) => c(x, y, s + 6, hot) + e(x, y, s * 1.7, s * 0.28, white, 6) + c(x, y, s, 'black');
set(
  115,
  rep(4, (i) => hole(142 + i * 213, 167, 12 + i * 10) + hole(142 + i * 213, 377, 23 + i * 16)),
);
set(
  116,
  rep(6, (i) => ring(480, 270, 48 + i * 38, blue, 2)) +
    glow(480, 270, 9) +
    earth(693, 270, 70) +
    candle(863, 270, 15),
);
set(
  117,
  rep(3, (i) => glow(179 + i * 301, 270, 119) + c(179 + i * 301 + (i - 1) * 107, 259, 28, dark)),
);
set(
  118,
  pair(
    (x, i) =>
      grain(x, 270, 410, 425, i ? 670 : 144, white, 1.9) +
      cloud(x, 270, 27, 27, i ? 142 : 9, white, 2.4) +
      ring(x, 270, 52, hot, 3),
  ),
);
for (const [n, s] of Object.entries(plates)) await frame(n, s);
await sharp('public/atlas/orion-visivel.webp')
  .resize(1280, 850)
  .webp({ quality: 79 })
  .toFile(out + 'ceu.webp');
