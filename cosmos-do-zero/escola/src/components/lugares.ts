// Quatro lugares bastam para o site inteiro. O cabeçalho, a barra do celular,
// o rodapé e a busca leem esta mesma lista.
export const places = [
  { href: '/', pt: 'Início', en: 'Home', icon: 'M4 11.5 12 4.5l8 7M6 10v9.5h4.5V14h3v5.5H18V10' },
  {
    href: '/mapa/',
    pt: 'Aulas',
    en: 'Lessons (PT)',
    icon: 'M12 6.5C9.8 5 7 4.6 3.5 5v13c3.5-.4 6.3 0 8.5 1.5 2.2-1.5 5-1.9 8.5-1.5V5C17 4.6 14.2 5 12 6.5Zm0 0v13',
  },
  {
    href: '/laboratorios/',
    pt: 'Experimentos',
    en: 'Experiments (PT)',
    icon: 'M4 7.5h8.5m4.5 0h3M4 16.5h3m4.5 0H20M14.75 5.25a2.25 2.25 0 1 1 0 4.5 2.25 2.25 0 0 1 0-4.5Zm-5.5 9a2.25 2.25 0 1 1 0 4.5 2.25 2.25 0 0 1 0-4.5Z',
  },
  {
    href: '/painel/',
    pt: 'Meu céu',
    en: 'My sky (PT)',
    icon: 'M11 3.5q.9 7.6 8.5 8.5-7.6.9-8.5 8.5-.9-7.6-8.5-8.5 7.6-.9 8.5-8.5ZM19 3v4m-2-2h4',
  },
] as const;

const under: [RegExp, string][] = [
  [/^\/(mapa|trilhas|programa|niveis|aulas|avaliacao|assistir|viagem|leitura)\//, '/mapa/'],
  [/^\/(laboratorios|escala|universo|explorador|guia)\//, '/laboratorios/'],
  [/^\/(painel|certificado)\//, '/painel/'],
];
export const section = (path: string) =>
  path === '/' ? '/' : (under.find(([test]) => test.test(path))?.[1] ?? '');

// O que não é aula também precisa aparecer para quem busca.
export const rooms: { href: string; title: string; about: string; also: string }[] = [
  {
    href: '/#filme',
    title: 'O Último Raio',
    about: 'O filme em que você apaga o Sol',
    also: 'filme sol apagar apaga cinema ultimo raio interativo',
  },
  {
    href: '/escala/',
    title: 'Régua do Universo',
    about: 'Do próton ao horizonte, em uma régua só',
    also: 'tamanho escala regua proton atomo celula maior menor zoom universo',
  },
  {
    href: '/universo/',
    title: 'História do Universo',
    about: 'Do começo até hoje, em ordem de tempo',
    also: 'historia tempo big bang comeco origem idade linha universo',
  },
  {
    href: '/explorador/',
    title: 'Explorador',
    about: 'Planetas, Órion e galáxias para mover com o dedo',
    also: 'planetas sistema solar trappist andromeda explorar atlas',
  },
  {
    href: '/guia/',
    title: 'Guia de Saturno',
    about: 'Uma visita guiada, em português e inglês',
    also: 'saturno aneis ingles english guia planeta',
  },
  {
    href: '/laboratorios/',
    title: 'Experimentos',
    about: 'Todas as cenas para mexer',
    also: 'laboratorio experimento simulador simulacao mexer',
  },
  {
    href: '/trilhas/',
    title: 'Aulas por matéria',
    about: 'Física, matemática, astronomia e cosmologia',
    also: 'trilha materia disciplina curso matematica fisica estudar prova exercicio',
  },
  {
    href: '/programa/',
    title: 'Aulas por tamanho',
    about: 'Da pessoa ao Universo inteiro',
    also: 'escola programa tamanho estacao',
  },
  {
    href: '/painel/',
    title: 'Meu céu',
    about: 'Suas estrelas, seu diário e onde você parou',
    also: 'conta progresso diario perfil salvas espaco painel ceu',
  },
  {
    href: '/certificado/',
    title: 'Certificado',
    about: 'Registre o que você já estudou',
    also: 'certificado diploma concluir',
  },
  {
    href: '/fontes/',
    title: 'Fontes e créditos',
    about: 'De onde vêm os dados e as imagens',
    also: 'fonte credito referencia imagem licenca nexo quem fez autor',
  },
];
