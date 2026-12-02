# Validação da feature 004

Registro das validações de [quickstart.md](quickstart.md) e dos critérios de sucesso da
[spec](spec.md). Atualize este arquivo a cada rodada de validação.

## Rodada 1 — 2026-12-02 (implementação, ambiente local)

### Gates automatizados (T029)

| Gate | Resultado |
|------|-----------|
| `npm run lint` | ✅ sem erros (ESLint + Prettier) |
| `npm run typecheck` | ✅ sem erros |
| `npm run validate` (`content/` real) | ✅ conteúdo válido, sem edição (a feature não muda o formato) |
| `npm test` | ✅ 239 testes em 18 arquivos, duas execuções seguidas. Arquivos novos: `busca.test.ts` (tabela inteira do contrato §2 + desempenho com 200 itens) e `components/navegacao-busca.test.tsx` (setas, arrasto, busca, Esc, anúncio). Ver a observação sobre o `PagePreview` |
| `npm run test:e2e` (360 com toque, 1280 e 360 sem toque, axe) | ✅ 47 testes. Novos: setas e arrasto em janela estreita sem toque; nenhuma seta em 1280 nem no toque; lupa, busca, detalhe e voltar no celular; busca com a página rolada (R9); campo na linha da barra; regressão F1 (alargar depois de abrir/fechar a busca); barra filtrada; axe com busca ativa e sem resultado, no celular e no computador |
| `npm run size` (build com o `content/` real) | ✅ **87,5 KB** gzip. `main` medido na mesma máquina: 85,2 KB. Acréscimo: **+2,3 KB** |

Observações:
- **`PagePreview` (teste do painel) intermitente**. O primeiro teste do arquivo renderiza a
  página inteira dentro do preview: leva de 1 a 3 s sozinho, tanto no `main` (1,9–2,7 s) quanto
  na 004 (1,0–2,1 s). Com a suíte completa em paralelo, que ficou mais pesada com os dois
  arquivos novos, ele passou dos 5 s padrão em 3 de 4 rodadas. Ganhou um limite próprio de
  15 s, com o motivo comentado no teste. Não é regressão de desempenho da página.
- Durante a implementação, o teste do anúncio pegou um defeito real: a espera de 700 ms só
  reiniciava quando a contagem mudava, e não a cada tecla ("ag", "agu" e "agua" dão a mesma
  contagem). Corrigido em `ResultadoBusca.tsx`.

### Desempenho (SC-005, SC-006)

**Busca por tecla** (celular 360, CPU 4× mais lenta, conteúdo real, do evento até a pintura):
25–90 ms por tecla (máximo 90 ms), abaixo dos 200 ms do SC-005. No teste unitário, 200 itens
sintéticos filtrados em menos de 20 ms por consulta.

**Lighthouse mobile** (`npm run lighthouse`, 4G simulado, conteúdo real). Comparação A/B
alternando builds na mesma máquina, 6 rodadas cada:

| Build | Desempenho | Mediana | LCP | Acessibilidade |
|-------|------------|---------|-----|----------------|
| `main` | 0,67 / 0,72 / 0,83 / 0,83 / 0,86 / 0,86 | ~0,83 | 2,65–2,77 s | 100 |
| 004 | 0,77 / 0,79 / 0,79 / 0,86 / 0,90 / 0,92 | ~0,83–0,86 | 2,57–2,71 s | 100 |

- A 004 fica na mesma faixa do `main`. A variação vem do TBT da máquina local, como já
  registrado nas features 001 e 002.
- **Pré-existente, fora desta feature:** com o conteúdo real, o LCP passa de 2,5 s e a
  Performance fica abaixo de 90 também no `main`. O elemento de LCP é a foto de capa. A
  recomendação da 001 continua valendo: pré-renderizar o HTML no build, numa spec própria.
- **Ajustes feitos por causa da medição** (research R3):
  - **Medição dentro do callback do `ResizeObserver`.** A primeira versão media as setas na
    montagem e num `requestAnimationFrame` posterior. Isso forçava um layout síncrono de ~76 ms
    (com CPU 4× mais lenta) durante o carregamento, visto no perfil de CPU. A medição foi para
    dentro do callback do `ResizeObserver`.
  - **`document.fonts.ready` retirado.** Ele resolvia em ~40 ms, antes de a fonte chegar
    (~1 s). O observer nos `<li>` já cobre a troca de fonte.
  - **Esmaecimento por opacidade.** O esmaecimento por `mask-image` foi trocado por faixas com
    gradiente que só mudam de opacidade, para não repintar a lista na rolagem.
  - **Resultado:** antes desses ajustes, a mediana do Lighthouse na 004 era ~0,82–0,83 contra
    ~0,86 do `main`. Depois, ficou na mesma faixa.

### Computador (manual, T030) — automatizado com Playwright sobre o build do conteúdo real

| Verificação | Resultado |
|---|---|
| SC-001, janela de 1024 px | ✅ 8 categorias. Na abertura, seta só à direita (`data-depois=true`); **1 clique** leva ao fim; "Diversos" fica inteira visível e o clique leva a `#cat/diversos` |
| SC-001, janela de 1280 px | ✅ mesmo resultado (o campo de busca ocupa parte da linha, então a barra não cabe inteira) |
| SC-002, 10 arrastos começando sobre um atalho | ✅ 0 categorias abertas por engano |
| SC-002, 10 cliques simples | ✅ 10 de 10 abriram a categoria |
| Teclado: Tab do campo até o último atalho | ✅ cada atalho focado fica inteiro na barra; as setas nunca recebem foco |
| Sem rolagem horizontal da página em 360 px | ✅ |

### Celular (manual)

Exemplos da spec com o conteúdo real (emulação 360 com toque):

| Busca | Resultado |
|---|---|
| "agua" | ✅ 4 itens em "Frigobar" e "Bebidas não Alcoólicas" |
| "acucar" | ✅ 1 item (etiqueta "Zero açúcar") |
| "higi" | ✅ os 8 itens de "Higiene" |
| "cerveija" (erro de digitação) | ✅ mensagem sem resultado (tolerância a erro está fora do escopo) |
| "coca zero" | ⚠️ sem resultado, **por causa do conteúdo**: o item está cadastrado como "**Cola**-Cola zero 350ml". Corrigir o nome pelo painel ("Coca-Cola zero 350ml") faz a busca encontrá-lo. |

### Teste com pessoas (SC-003)

Não realizado nesta rodada (ver Pendências).

## Pendências

- [ ] **iPhone real**: tocar na lupa abre o teclado na hora (R10, `flushSync` + `focus()`), sem
      zoom ao focar, e Enter ("Buscar") fecha o teclado. Não dá para provar em emulação.
- [ ] **Android real**: deslizar a barra com o dedo e nenhuma seta (SC-007), mais a lupa e a
      busca.
- [ ] **Movimento reduzido** num computador real: a seta move a barra sem animação. O código
      segue o mesmo `preferirMovimentoReduzido()` da 001, já testado.
- [ ] **Preview do CMS** (`npm run cms:local`): a lupa e a busca na moldura de celular. O teste
      de componente do `PagePreview` já confirma que a mesma página, com a busca, é renderizada
      lá.
- [ ] **SC-003**: 5 pessoas encontrando um item pedido pela busca em menos de 10 s.
- [ ] **Conteúdo**: corrigir "Cola-Cola zero 350ml" para "Coca-Cola zero 350ml" pelo painel.
      Tarefa do hotel; o repositório não edita `content/`.
- [ ] Lighthouse na página publicada (GitHub Pages) depois do merge.
