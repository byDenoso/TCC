# Cosmos

Escola de Física, Astronomia e Cosmologia. O domínio público é https://cosmos.denerpereira.com.br. A versão com API e sessões fica em https://cosmos-do-zero.vercel.app. As duas distribuições usam a mesma fonte Next.js. Os visitantes podem estudar e guardar um histórico neste navegador. Uma conta permite retomar o estudo em outros dispositivos.

## Executar

Use Node.js 24 e execute na pasta desta escola.

    npm ci
    npm run dev

O currículo fica em content/*.mdx. O cabeçalho JSON contém disciplina, nível, sequência, gráfico, exercício, gabarito, tolerância e fonte. O compilador MDX aplica remark-math e KaTeX durante a construção. Contribuições editoriais feitas no painel ficam versionadas em PostgreSQL. A aplicação renderiza esse texto como conteúdo, sem executá-lo como MDX.

O motor físico está em src/lib/model.ts. A projeção SVG, o gráfico D3 e a cena Three.js recebem a mesma simulação. A imagem no início usa vista ilustrativa de Saturno com shader progressivo. O explorador inclui fontes e escalas por destino.

## Contas e edição

Configure DATABASE_URL (ou POSTGRES_URL) no ambiente de servidor para um PostgreSQL persistente com TLS conforme o provedor. A aplicação cria apenas tabelas com prefixo cosmos_school_ e serializa a inicialização em uma transação. O usuário escolhe um pseudônimo e uma senha. As sessões usam cookies HttpOnly e Secure em HTTPS. A atividade de visitante pode ser importada explicitamente no ambiente de contas da mesma origem. O histórico do visitante no domínio Pages fica associado ao navegador e àquela origem.

Contas novas recebem o papel student. O papel editor é atribuído pelo operador a uma conta existente quando autorizado. A rota /gestao/ permite salvar rascunhos, submeter uma revisão científica e publicar seu conteúdo com fonte HTTPS. Conflitos de versão retornam 409. A página /trilhas/ inclui as publicações e cada atualização mantém o histórico.

COSMOS_CERTIFICATES=1 habilita a emissão. O servidor verifica todos os exercícios do nível e pelo menos 70% na avaliação, emite um identificador estável e permite a consulta pública pelo identificador. As questões do currículo também estão disponíveis para estudo individual.

## Validação e publicação

    npm run check
    npm test
    COSMOS_TEST_DATABASE_URL=postgresql://... npm run test:database
    npm run build:pages
    npm run build

Use uma base isolada para os testes PostgreSQL. O teste cria duas contas temporárias com identificadores aleatórios e remove seus dados ao terminar. A exportação Pages produz out/. O build de servidor produz .next/. Para os testes de navegador, instale o Chromium do Playwright, sirva uma dessas distribuições e execute os comandos abaixo.

    BASE_URL=http://127.0.0.1:4173 npm run test:browser
    BASE_URL=http://127.0.0.1:4173 node tests/explorer.mjs

O workflow de Pages constrói e testa a escola antes da implantação no domínio configurado no repositório. O projeto cosmos-do-zero na Vercel usa esta subpasta como raiz e o preset Next.js. O commit anterior e seu histórico preservam a implementação Astro e os dados originais das imagens.

## Navegação e identidade

O site tem quatro lugares, declarados em `src/components/lugares.ts`: Início, Aulas, Experimentos e Meu céu. O cabeçalho, a barra do celular, o rodapé e a busca leem dessa lista. Uma página nova informa a qual lugar pertence.

As cores, a letra, os raios e os espaços ficam em `styles/nexo.css`, nas variáveis `--nx-*`, com um conjunto claro e um escuro. As folhas antigas apontam para elas. O laranja fica reservado à luz e às estrelas dentro das cenas. O símbolo do NEXO vem de `public/marca.svg` e de `src/components/Marca.tsx`.

`tests/navegacao.mjs` confere a marca, os quatro lugares, a página atual e a busca em treze páginas.

## Viagem interativa

A página inicial leva ao percurso guiado ou ao mapa em /mapa/. As 36 rotas /viagem/[id]/ são geradas a partir de src/journey/book.ts. Cada estação declara pergunta, pista visual, previsão, experiência, explicação, analogia e seu limite, evidência, fonte, tipo de visualização e descoberta. Os controles ficam em instruments.ts, a física em physics.ts e o desenho em scene.ts. Stage.tsx coordena reprodução, gestos e comparação. A régua, o guia, o explorador, os laboratórios e o currículo MDX continuam acessíveis. As relações com o currículo ficam em bridges.ts.

Os marcos do calendário e os destinos estelares são aproximações. A lente usa uma massa pontual. Os raios no entorno do buraco negro seguem geodésicas de Schwarzschild no plano da órbita. O disco é uma ilustração. A expansão com passas é uma analogia geométrica e a oficina de universos usa crescimento linear idealizado. Nenhuma dessas cenas faz inferência de parâmetros a partir de catálogos. As cinco fotografias multibanda são do [acervo Chandra](https://chandra.harvard.edu/photo/2017/crab/more.html). Os créditos por banda estão na aula e nas fontes.

O teste de interface exercita as 36 estações, compara pixels antes e depois da manipulação, registra fotos e verifica a retomada. Os dois primeiros modos executam axe. Para medir o ritmo de desenho, execute o último comando isolado com o servidor em execução e sem outros testes concorrentes.

    export BASE_URL=http://127.0.0.1:4173
    node tests/journey-browser.mjs desktop
    node tests/journey-browser.mjs mobile
    node tests/journey-browser.mjs webkit
    node tests/journey-performance.mjs

## Migração e reversão

1. A distribuição anterior, no commit 362f91ec3bf5bc4f264ab375c1a642e2f4df5fc9, é a referência para as URLs e a estrutura de dados.
2. O gerador do banco produz, antes da verificação e dos builds, a lista permitida de IDs viagem-*. A nova trilha acrescenta eventos de descoberta. Eles são separados das respostas avaliadas. O caderno e os favoritos reutilizam os canais existentes. Os identificadores das aulas e as chaves antigas continuam válidos.
3. A posição dos controles é guardada localmente por origem, perfil e estação. Para testar contas, use o build do servidor com um PostgreSQL de teste. A navegação estática mantém os dados de visitante na mesma origem.
4. Para reverter, reverta o commit da viagem com git revert na branch cosmos-do-zero e execute as verificações acima antes de enviar. A Vercel também pode promover a implantação anterior. Preserve o banco e o armazenamento dos visitantes. Os dados novos ficam disponíveis quando a versão com a viagem for reativada.

## Como conferir a física das aulas

O comando `npm test` refaz os gabaritos e os pontos dos gráficos a partir das condições de cada exercício em `tests/curriculum-physics.test.mjs`. Ao alterar uma condição no MDX, confira também a fórmula de referência desse teste. A validação só cobre as hipóteses declaradas em cada modelo.

As durações da fusão central de hidrogênio seguem a [tabela 2 de Ekström et al.](https://arxiv.org/abs/1110.5049) para estrelas sem rotação, com fração inicial em massa de elementos além de H e He de 0,014. A interpolação usa logaritmos da massa e da duração entre 1 e 40 massas solares. Os destinos ilustrados representam exemplos. Os testes em `tests/observations.test.ts` incluem essa grade, o limite de captura da luz, a lente pontual, a área de trânsito, o crescimento linear e os resultados das amostras simuladas.

Cada previsão em `src/journey/experiments.ts` exige uma ou duas observações. A confirmação ocorre após o desenho da cena, inclusive para fotografias sob demanda. A posição dos controles e as observações feitas ficam separadas por estação e perfil no navegador. Com a distribuição servida em BASE_URL e Chromium e WebKit do Playwright instalados, confira as duas escolhas de todas as estações e a retomada da primeira previsão.

    node tests/predictions.mjs desktop
    node tests/predictions.mjs webkit
