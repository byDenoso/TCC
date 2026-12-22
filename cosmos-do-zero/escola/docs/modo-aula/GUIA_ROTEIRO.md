# Modo aula: como roteirizar uma aula

Cada aula do Cosmos do Zero pode ganhar um roteiro em `content/roteiros/<slug>.json`. O site gera sozinho a página `/assistir/<slug>/` e um botão "Assistir como aula narrada" na aula escrita. O modelo para copiar está em `MODELO_ROTEIRO.json`. O piloto completo é `content/roteiros/dois-eventos-um-relogio.json`.

## Estrutura

- **cenas**: a aula é uma sequência de cenas. Cada cena tem um `visual`, falas e, se quiser, uma `pausa` interativa.
- **falas**: uma fala é uma legenda. No máximo 32 palavras. Trechos entre `*asteriscos*` recebem o sublinhado laranja, que avança enquanto a frase é dita. A duração sai do número de palavras (2,45 por segundo) ou, quando houver, da duração do áudio gravado.
- **acao**: muda o que o visual da cena mostra a partir daquela fala. Vale até outra fala trocar.
- **pausa**: a aula para e o aluno escolhe uma opção (2 ou 3, exatamente uma correta). Cada opção tem as próprias falas de retorno. `depois` traz falas comuns a todas as respostas. Com `"exercicio": true` e um `valor` em cada opção, a escolha vira uma tentativa do exercício da aula no Meu espaço.
- **capitulo**: cenas seguidas com o mesmo nome formam um capítulo da barra de progresso.
- **ids**: únicos no roteiro inteiro. Cada id é também o nome do arquivo de áudio (`<id>.mp3`).

## Visuais disponíveis e suas ações

| tipo | params | ações |
|---|---|---|
| `titulo` | titulo, subtitulo | entrar |
| `cartao` | icone (`satelite`, `pulso`, `dois-onibus`, `sofa-na-terra`, `navio`, `elevador`, `banco`, `cachorro`, `distancia`, `montanha`, `dobradura`), titulo, texto | entrar |
| `numero` | de, para, legenda | pergunta (mostra "?"), revelar |
| `dois-relogios` | v (fração de c) | iguais, um-atrasa, lado-a-lado |
| `trem-relampagos` | — | trem, raios, luz-plataforma, luz-trem |
| `onibus-bola` | — | dentro, fora, rastro |
| `relogio-de-luz` | v | parado, movendo, rastro, triangulo |
| `esteira` | — | na-esteira, no-chao, passos, lados, soma, duelo, empate |
| `trilho` | — | passa, marcas, travessia, contar, sinal, medir, medido |
| `rolo-de-papel` | — | riscar, parado, rapido, cruza, vai-e-volta |
| `frenagem` | — | dois, quatro-vezes, correndo, freando, metades, susto, reacao, fatias, media, conta, total, dobro |
| `torre` | — | misterio, olhar, duas, rampas-do-olhar, magico, um-metro, outros-angulos, olhos, conta, resposta |
| `fecho` | — | entrar |

Repetir a mesma ação numa fala seguinte recomeça a animação; sem `acao`, ela continua de onde estava. Uma aula nova que precise de outro desenho pede um visual novo em `src/aula/Cenas.tsx` (Hedron faz). No roteiro, descreva o que o visual deve mostrar no campo `papel` ou numa fala com `acao` nova, e a validação aponta o que falta.

## Fórmula editorial (padrão dos Reels do NEXO)

1. **Conflito** nos 2 primeiros segundos: a intuição do aluno tem de parecer errada.
2. **Identificação**: onde isso aparece na vida dele.
3. **Analogia cotidiana** com pausa: ele arrisca antes de saber.
4. **Segundo gancho antes da metade** da duração.
5. **Ponte científica** e **disputa** (quem está certo?).
6. **Fator WOW**: um número só, uma vez, em destaque (de preferência o exercício da aula, com `exercicio: true`).
7. **Resolução**: responder a pergunta do título por inteiro.
8. **Aplicação pessoal** e **humor** leve.
9. **Fecho** curto.

Linguagem de amigo inteligente: 2ª pessoa, frases curtas que soam bem faladas, só números com sentido intuitivo, nenhum jargão sem tradução. Quando algo for interpretação, diga que é.

## Narração

Enquanto não houver áudio gravado, o player usa a voz do navegador (provisória) ou só legendas. Para usar a voz Leda, gere um `.mp3` por fala com o nome `<id>.mp3`, coloque em `public/aulas/<slug>/audio/` e acrescente ao roteiro `"audio_base": "/aulas/<slug>/audio/"`. Depois rode `node scripts/voz.mjs <slug>` (precisa do ffmpeg): ele escreve `voz.json` com a duração e o volume de cada fala, que montam a linha do tempo e fazem a estrela da Leda brilhar junto com a voz. O arquivo `FALAS_<slug>.tsv` lista id e texto limpo de cada fala para o gerador de voz. `TOMADAS_capitulo-1.json` traz as quatro aulas do primeiro capítulo em tomadas longas, com a direção de voz de cada uma.

## Conferência

`npm test` valida todos os roteiros (ids, ações, pausas, tamanho das falas, slug da aula, coerência da pausa-exercício com o gabarito do .mdx). Um roteiro inválido também derruba o build com a lista de erros.
