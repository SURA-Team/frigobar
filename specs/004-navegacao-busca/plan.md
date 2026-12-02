# Plano de implementação: Navegação no computador e busca de itens

**Branch**: `004-navegacao-busca` | **Data**: 2026-12-02 | **Spec**: [spec.md](spec.md)

**Entrada**: especificação da feature em `specs/004-navegacao-busca/spec.md`

## Resumo

A barra fixa do topo passa a ser um componente `BarraTopo` com a busca e os atalhos de
categoria:
- **No celular**: uma lupa no início da barra troca os atalhos pelo campo de busca.
- **No computador**: o campo fica sempre aberto, na mesma linha dos atalhos.
- A troca entre os dois modos é só CSS, com a container query de 720 px que a 001 já usa, e
  continua fiel no preview do CMS.

Na barra de atalhos:
- Dois botões de seta aparecem só com mouse ou trackpad (`hover: hover` + `pointer: fine`) e só
  no lado com categorias escondidas.
- Um arrasto com Pointer Events rola a barra, com limite de 6 px para separar arrasto de clique.
  O clique que encerra um arrasto é cancelado.
- Um esmaecimento (faixas com gradiente da cor de fundo, ligadas por opacidade) marca a borda
  cortada em qualquer aparelho.
- O estado "há algo antes/depois" vem de um hook com `scroll` + `ResizeObserver`.

A busca é feita por funções puras em `src/content/busca.ts`:
- normaliza o texto (sem acento, minúsculas, pontuação vira espaço);
- indexa nome, descrição, rótulos das etiquetas e nome da categoria de cada item visível;
- mostra o item quando cada palavra digitada é trecho do texto dele.

O filtro roda a cada tecla, sem atraso. A contagem é anunciada a leitores de tela 700 ms depois
da última tecla. O termo vive só no estado do `App`: não vai para a URL nem para o histórico.

Não há dependência nova nem mudança de conteúdo, schema ou painel.

## Contexto técnico

**Linguagem/versão**: TypeScript 5.x, Node.js 24 LTS (build/CI). Sem mudança.

**Dependências principais**: React 19, Vite 7, lucide-react (ícones de seta, lupa, voltar e
limpar, já usado). **Nenhuma dependência nova.**

**Armazenamento**: nenhum. A busca é estado em memória, derivado do conteúdo já publicado.

**Testes**:
- Vitest: funções de busca, componentes `Busca`/`CategoryNav`/`App` com jsdom, medidas de
  rolagem simuladas.
- Playwright: celular 360 px com toque; computador 1280 px e 420 px sem toque; axe.

**Plataforma alvo**: a mesma da 001: Safari iOS 16+, Chrome Android e navegadores atuais de
computador. Pointer Events, `ResizeObserver` e container queries são suportados em
todos.

**Tipo de projeto**: aplicação web estática (página pública + painel Decap), projeto único.

**Metas de desempenho**:
- Resultado em até 0,2 s por tecla com 200 itens (SC-005). O filtro custa menos de 1 ms.
- LCP < 2,5 s em 4G e Lighthouse mobile ≥ 90 (SC-006).
- JS da página pública ≤ 100 KB gzip: hoje 85,1 KB, acréscimo estimado abaixo de 3 KB.

**Restrições**:
- custo zero;
- CSP sem mudança (nenhum estilo inline novo é necessário);
- sem rolagem horizontal da página a partir de 360 px;
- WCAG 2.1 AA;
- contratos de URL da 001 intactos;
- testes nunca leem `content/`.

**Escala/escopo**: catálogo atual com 8 categorias e cerca de 40 itens; projetado para até
200 itens.

## Verificação da constituição

*GATE: aprovado antes da Phase 0 e reavaliado após a Phase 1.*

| Princípio / restrição | Como o plano atende | Status |
|---|---|---|
| I. Spec antes de código | Spec esclarecida (posição da busca no celular), pesquisa, modelo e contrato antes de implementar | ✅ |
| II. Estático e custo zero | Busca 100% no navegador sobre o conteúdo já carregado; nenhum serviço | ✅ |
| III. Conteúdo separado do código | Itens, categorias e etiquetas continuam vindo do conteúdo validado. Os textos novos de interface ("Buscar itens", contagem, sem resultado, rótulos das setas) são **texto de sistema** pela exceção da v1.0.1: centralizados em `src/components/textos.ts` (R12) e registrados nas Premissas da spec. A mensagem de catálogo vazio da 001 vai para o mesmo módulo (T002). Cores das setas, do campo e do esmaecimento vêm dos tokens do tema | ✅ |
| IV. Edição sem programar | Nada a editar: a busca e as setas se adaptam sozinhas ao conteúdo | ✅ |
| V. Mobile-first, rápido, acessível | No celular, a lupa evita ocupar altura fixa; o deslizar nativo não muda; campo com 16 px (sem zoom no iOS); rótulos, `role="search"`, anúncio por `role="status"`, alvos ≥ 44 px, foco visível e respeito a movimento reduzido; JS dentro do orçamento | ✅ |
| VI. Simplicidade | Sem biblioteca de busca nem de carrossel (R5/R6); dois hooks pequenos e um módulo de funções puras | ✅ |
| Restrição: base path / QR code | Nenhuma URL nova nem alterada; o termo não entra na URL | ✅ |
| Restrição: idioma | Textos novos em português do Brasil | ✅ |
| Gates de CI | lint, typecheck, validate, test, build, e2e e size: sem gate novo | ✅ |
| Testes obrigatórios | Componentes que renderizam conteúdo dinâmico (`App` filtrado, `CategoryNav`, `Busca`) e a lógica de busca têm testes (ver [quickstart.md](quickstart.md)) | ✅ |

**Nota sobre o Princípio III**: a análise (C1) apontou que a 001 usava texto fixo de interface
sem exceção formal. A constituição foi emendada para a v1.0.1 (PATCH), que define "texto de
sistema", e essa emenda deve ir num PR próprio, como manda a governança. Se o hotel quiser
editar esses textos, eles viram campos novos no `site.json` numa feature própria, e o módulo
`textos.ts` é o único ponto a trocar.

**Reavaliação pós-design (Phase 1)**: ✅ sem violações. Nada para Complexity Tracking.

## Estrutura do projeto

### Documentação (esta feature)

```text
specs/004-navegacao-busca/
├── plan.md                      # Este arquivo
├── research.md                  # Phase 0 — decisões R1–R13
├── data-model.md                # Phase 1 — estado da busca, índice, resultado, estado da barra
├── quickstart.md                # Phase 1 — roteiro de validação
├── contracts/
│   └── interface-publica.md     # Nomes acessíveis, regras de busca com exemplos, teclado/gestos
├── checklists/
│   └── requirements.md          # Checklist de qualidade da spec
└── tasks.md                     # Phase 2 (/speckit-tasks — ainda não criado)
```

### Código-fonte (arquivos tocados)

```text
src/
├── content/
│   ├── derive.ts                # extrai semAcentos() (usado por slugificar e pela busca)
│   └── busca.ts                 # novo: normalizarParaBusca, termosDaBusca, criarIndiceBusca, filtrarCatalogo
├── components/
│   ├── textos.ts                # novo: textos fixos de interface da busca e das setas (R12)
│   ├── BarraTopo.tsx            # novo: topo fixo com Busca + CategoryNav; data-busca-aberta
│   ├── Busca.tsx                # novo: form role=search, lupa, voltar, limpar, Esc/Enter (R10)
│   ├── ResultadoBusca.tsx       # novo: contagem visível, anúncio atrasado (role=status), sem resultado
│   ├── CategoryNav.tsx          # setas, arrasto, esmaecimento, foco visível; recebe categorias filtradas
│   ├── useRolagemHorizontal.ts  # novo: { antes, depois } por scroll + ResizeObserver (R3)
│   └── useArrastarParaRolar.ts  # novo: arrasto com Pointer Events e cancelamento do clique (R5)
├── App.tsx                      # estado consulta/buscaAberta, índice e filtro (useMemo), rolagem ao buscar (R9)
└── styles/global.css            # .barra-topo, busca, setas, esmaecimento, modos estreito/largo

tests/
├── unit/
│   ├── busca.test.ts            # novo: tabela do contrato §2 e normalização
│   └── components/
│       └── navegacao-busca.test.tsx  # novo: Busca, App filtrado, CategoryNav (setas/arrasto)
└── e2e/
    ├── hospede.spec.ts          # lupa, busca, voltar, sem setas no toque, termo fora da URL
    ├── computador.spec.ts       # setas e arrasto em 420 px; nenhuma seta em 1280 px; busca
    └── acessibilidade.spec.ts   # axe com busca ativa e sem resultado

docs/guia-administrador.md       # nota curta: a busca usa nome, descrição, etiquetas e categoria
CLAUDE.md                        # decisões técnicas da 004
```

**Decisão de estrutura**: projeto único, como nas features anteriores.
- **Lógica de busca**: fica em `src/content/`, ao lado de `derive.ts`, porque é derivação pura
  do catálogo e é testável sem DOM.
- **Comportamentos da barra**: viram dois hooks separados (`useRolagemHorizontal`,
  `useArrastarParaRolar`), para o `CategoryNav` continuar legível e para testar cada um isolado.
- **Schema, config do CMS e contratos de conteúdo**: não mudam. O preview do CMS ganha a busca
  de graça, porque renderiza o mesmo `App`.

## Riscos e mitigações

| Risco | Impacto | Mitigação |
|---|---|---|
| Teclado do iPhone não abre ao tocar na lupa | Hóspede precisa tocar de novo no campo | `flushSync` + `focus()` síncrono no clique (R10); validação manual em iPhone real (quickstart §4.5) |
| Arrasto dispara a navegação do atalho | Categoria aberta por engano (SC-002) | Limite de 6 px, cancelamento do clique em fase de captura, `draggable={false}`, reset no próximo `pointerdown`; teste unitário e e2e |
| `scroll-behavior: smooth` herdado deixa o arrasto "atrasado" | Barra não acompanha o cursor | Lista sem `scroll-behavior` no CSS; suavidade só no `scrollBy` das setas (R5) |
| Android informa `pointer: fine` por acessório | Setas aparecem no celular | Media query do ponteiro **principal** (`pointer`, não `any-pointer`) (R2); e2e no projeto com toque |
| Resultados encolhem com a página rolada e o hóspede vê só o rodapé | Parece que a busca não achou nada | Rolagem até o início do catálogo quando ele está acima do topo fixo (R9) |
| Campo + atalhos numa linha só apertam a barra em 720–900 px | Menos categorias visíveis | É exatamente o caso que as setas resolvem; campo com largura fixa (~18 rem) |
| Topo fixo mais alto cobre o título da categoria ao usar o atalho | Título escondido sob a barra | Revisar o `scroll-margin-top` (hoje 72 px) para a altura do novo topo nos dois modos; e2e confere o título visível após clicar no atalho |
| Leitor de tela fala a cada tecla | Experiência ruim para quem usa leitor | Anúncio só 700 ms depois da última tecla, numa região `role="status"` separada da contagem visível (R7) |

## Complexity Tracking

Sem violações da constituição: nada a justificar.
