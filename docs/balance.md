# Balanceamento do beta

Execute `npm ci` e `npm run balance`. A matriz do jogo livre cobre 2.308 partidas e 203.616 pregões simulados. Cada estratégia começa com R$ 5.000, compra no dia zero, mantém a posição e deixa vencimentos e proventos em caixa. As sementes vão de 1 até o número de partidas de cada linha e são compartilhadas entre estratégias. O grupo de 252 pregões reaproveita as primeiras 64 sementes do grupo de 63. Os resultados são pareados, sem independência entre as linhas.

## Retorno nominal acumulado

P5, P50 e P95 usam os elementos de índice inteiro inferior de p × N em ordem crescente, começando pelo índice zero. Com número par de trajetórias, P50 usa o valor central superior. Perda indica patrimônio final inferior aos R$ 5.000 iniciais. A comparação com CDI é estrita com tolerância de R$ 0,000001. A avaliação usa o patrimônio marcado na data, sem forçar venda ou descontar impostos futuros.

| Pregões | Carteira inicial | Partidas | P5 | P50 | P95 | Perdas | Acima do CDI |
|---:|---|---:|---:|---:|---:|---:|---:|
| 63 | Caixa | 512 | 0% | 0% | 0% | 0 | 0 |
| 63 | CDB100 | 512 | 2,41% | 2,43% | 2,55% | 0 | 0 |
| 63 | Metade CDB100 e metade BOVA11 | 512 | −1,38% | 5,59% | 12,02% | 46 | 398 |
| 63 | BOVA11 | 512 | −5,27% | 8,74% | 21,55% | 73 | 398 |
| 252 | Caixa | 64 | 0% | 0% | 0% | 0 | 0 |
| 252 | CDB100 | 64 | 7,86% | 8,92% | 10,21% | 0 | 0 |
| 252 | Metade CDB100 e metade BOVA11 | 64 | 1,96% | 38,33% | 78,82% | 2 | 50 |
| 252 | BOVA11 | 64 | −4,33% | 68,89% | 148,37% | 7 | 50 |

O ETF apresentou uma vantagem expressiva em um ano, com dispersão alta. A carteira mista reduziu as perdas e manteve a mesma frequência de superação do CDI, como esperado ao combinar o ETF com um ativo que segue o índice. O regime de crise ocupou 1.822 de 32.256 pregões no primeiro grupo e 914 de 16.128 no segundo, por estratégia.

A próxima investigação deve separar a contribuição do apetite por risco em `pricing.ts` e a realimentação de sentimento em `bubbles.ts`. O componente de apetite por risco permanece positivo mesmo quando o risco sobe. Os números justificam investigar esse viés antes de alterar as regras do jogo livre. A amostra cobre quatro estratégias passivas e não calibra o simulador com o mercado real. Os valores são do jogo e não representam retornos esperados de investimentos.

## Partidas longas

Cada estratégia também percorreu 2.520 pregões com a semente 1. O retorno acumulado foi 0% em caixa, 13,95% em CDB100, 165,66% na carteira mista e 317,37% no ETF. O CDB venceu e o saldo ficou em caixa. Uma semente serve como teste de estabilidade, sem estimar uma distribuição de longo prazo.

O teste confere avisos de invariantes e patrimônio finito a cada pregão. Serializa e restaura a partida pelo leitor de backup a cada 252 pregões e ao final. O maior arquivo observado nesses pontos tinha 303.770 bytes.

## Dificuldade dos desafios

A meta de 2020 permite uma estratégia defensiva. Na semente de 2022, investir tudo em CDB100 termina com R$ 5.363,81 no dia 126. A meta de R$ 5.400 exige uma decisão diferente. Nos testes com posição mantida até o fechamento, CDB110 chegou a R$ 5.401,61 e TPRE a R$ 5.408,18. Esses números dependem da semente e das regras desta versão.
