import { book, chapters } from '../journey/book.ts';
import { directory, thread } from '../journey/thread.ts';
import { firstLook } from '../lib/firstLook.ts';
import { isDiscreteLessonGraph, type Lesson } from '../lib/school.ts';
import type { LessonVisualSlug } from '../lib/lessonVisual';
import { diagramKind, type Cut } from './cut.ts';
const prologues = [
  'Aproxime-se da janela. Você sente o chão parado. O que veria alguém que pudesse observar sua casa do espaço?',
  'De longe, até um planeta gigante parece um ponto. Vamos aproximar dois mundos e usar a Terra como régua.',
  'A luz do Sol atravessa o espaço até a sua pele. Nessa viagem ela traz notícias da estrela que a emitiu.',
  'A Terra ocupa quase todo o horizonte de quem está em órbita. Por que os astronautas parecem flutuar tão perto dela?',
  'Dentro desta nuvem, a gravidade reúne gás. Quando o centro esquenta o suficiente, uma estrela começa a brilhar.',
  'Entre as estrelas há tanto espaço que duas galáxias podem atravessar uma à outra. Até onde vai a influência de cada uma?',
  'Quanto mais longe olhamos, mais jovem vemos o Universo. Para voltar ao começo da história, vamos mudar o relógio.',
  'Observe as espirais. É possível seguir o movimento das estrelas e perguntar quanta matéria seria necessária para mantê-las nessas trajetórias.',
  'Este campo parece cheio de estrelas. Muitos dos pontos são galáxias inteiras. Como transformar a luz que chega até nós em uma medida de distância?',
  'Ao comparar observações diferentes, às vezes encontramos respostas que ainda não conseguimos conciliar. É aí que começa uma nova investigação.',
];
export function filmScript(lessons: Lesson[]) {
  const cuts: Cut[] = [];
  for (const d of directory) {
    const s = book.find((a) => a.id === d.group)!;
    const cut: Cut = {
      id: d.key,
      n: d.number,
      ch: d.chapter,
      group: d.group,
      title: d.question,
      kind: s.kind,
      href: d.href,
      lead: s.observe,
      outcome: s.reason,
      bridge: thread(d.key).transition,
      options: [],
      answer: 0,
    };
    if (cuts.at(-1)?.ch !== d.chapter) {
      cuts.push({
        ...cut,
        n: 0,
        outcome: '',
        bridge: '',
        href: '',
        id: 'capitulo-' + d.chapter,
        title: chapters[d.chapter - 1],
        lead: prologues[d.chapter - 1],
      });
    }
    if (d.station) {
      cut.lead += ' ' + s.predict;
      cut.options = [s.yes, s.no];
    } else {
      const g = firstLook[d.key as LessonVisualSlug],
        lesson = lessons.find((l) => l.slug === d.key)!;
      const { points } = lesson.graph;
      cut.source = [lesson.reference.name, lesson.reference.url];
      const from = points.findIndex(([x]) => x === g.start),
        to = points.findIndex(([x]) => x === g.end);
      Object.assign(cut, {
        lead: g.imagine,
        outcome: g.why,
        kind: diagramKind,
        options: [g.answer, g.other],
      });
      cut.series = { caption: lesson.graph.caption, labels: [g.x, g.y], points, from, to, discrete: isDiscreteLessonGraph(d.key) };
    }
    if ((d.number * 17) % 11 < 5) {
      cut.answer = 1;
      cut.options.reverse();
    }
    cuts.push(cut);
  }
  return cuts;
}
