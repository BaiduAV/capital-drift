# Capital Drift

Simulador de investimentos com ações, fundos imobiliários, criptoativos e renda fixa, evolução do cenário econômico e gestão de carteira. A aplicação usa React, TypeScript, Vite, Tailwind CSS e shadcn/ui, com suporte a PWA.

## Desenvolvimento local

Use Node.js 22, como no CI, e npm. O `package-lock.json` é o único lock de dependências do projeto.

```sh
git clone https://github.com/BaiduAV/capital-drift.git
cd capital-drift
npm ci
npm run dev
```

O servidor de desenvolvimento usa a porta 8080. O estado do jogo é salvo no `localStorage` do navegador.

## Validação

```sh
npm run typecheck
npm run lint
npm run test:coverage
npm run build
```

O TypeScript verifica a aplicação e as configurações de Vite, Vitest e Tailwind. O lint exige zero avisos. O CI executa esses mesmos comandos em pull requests e em pushes para `main` e `release`.

Para executar os testes sem cobertura, use `npm test`; para acompanhar alterações, `npm run test:watch`. Veja [Testes e cobertura](docs/testing.md) para ambientes, fixtures e limites de cobertura.

## Build e publicação

`npm run build` gera a aplicação estática em `dist/`, incluindo o manifesto PWA e o service worker. Use `npm run preview` para inspecionar o build localmente. A hospedagem deve servir `dist/` e encaminhar as rotas da aplicação para `index.html`.

## Configurações

- `vite.config.ts`: servidor, aliases, plugins e PWA.
- `vitest.config.ts`: ambientes Node/jsdom e limites de cobertura.
- `tsconfig.json`: referências dos projetos TypeScript e alias usado pelas ferramentas; as opções de compilação ficam em `tsconfig.app.json` e `tsconfig.node.json`.
- `tailwind.config.ts` e `postcss.config.js`: tema, busca de classes e processamento CSS.
- `components.json`: configuração para adicionar componentes pelo CLI do shadcn/ui.
- `eslint.config.js` e `.github/workflows/ci.yml`: regras de qualidade e validação automatizada.

A integração `lovable-tagger` permanece disponível no modo de desenvolvimento para edição no Lovable. Sua retirada deve acompanhar a descontinuação desse fluxo de edição.

## Beta e desafios

Em **Configurações**, use **Exportar partida** para baixar um arquivo JSON. Para migrar entre dispositivos, selecione o arquivo em **Importar partida**, confira a semente, o pregão e o patrimônio e confirme a substituição. A cópia contém a partida, inclusive metas e desafios. Preferências do dispositivo e notícias da sessão ficam de fora. O limite de importação é 4 MiB no formato v4. Saves antigos no navegador continuam passando pela migração local ao abrir o jogo. Exporte antes de limpar o navegador ou trocar de partida.

No painel, abra **Metas e desafios**. O patrimônio no fechamento a partir dos pregões 21, 126 e 756 libera níveis ao atingir R$ 5.025, R$ 5.250 e R$ 6.500, respectivamente. Um nível conquistado permanece mesmo com perdas posteriores.

Os desafios iniciam uma nova partida após confirmação. Os parâmetros são didáticos e usam o calendário do simulador. Não reproduzem cotações históricas. O resultado usa o fechamento exato, inclusive quando o avanço rápido pula a data.

| Cenário | Condição inicial | Objetivo |
|---|---|---|
| Março de 2020 | Selic de 4%, dez pregões de crise e dez de recuperação | R$ 5.025 no pregão 63 |
| Brasil em 2022 | Selic de 13,75%, inflação de 10% e 21 pregões de baixa | R$ 5.400 no pregão 126 |

Em **Histórico → Eventos**, abra a explicação de cada notícia para entender seus possíveis efeitos na carteira.

Consulte o [relatório de balanceamento](docs/balance.md), o [roteiro de testes com jogadores](docs/playtest.md) e as [verificações de lançamento](docs/testing.md).
