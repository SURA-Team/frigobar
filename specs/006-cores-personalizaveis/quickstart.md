# Quickstart: validar a feature 006

## Pré-requisitos

`npm ci`. No Windows, rode o Vitest a partir de `C:\...` (drive em maiúscula).

## Verificações automáticas

```powershell
npm run lint; npm run typecheck; npm test; npm run build; npm run size; npm run test:e2e
```

Esperado: tudo passa. O build do conteúdo real pode listar avisos de contraste no log (ex.: MIX 24)
sem falhar.

## Cenários manuais (painel local)

Painel: `npm run cms:local` (com a 8081 ocupada: `$env:PORT='8082'; $env:VITE_CMS_PORTA_LOCAL='8082'`).

1. **Sem mudança visual (FR-009)**: abrir Identidade visual sem mexer nos campos novos; a
   pré-visualização fica igual à página publicada.
2. **Aviso em vez de bloqueio (US1)**: texto `#999999` sobre fundo branco → aviso amarelo com
   "Texto sobre o fundo", 2,85:1 e mínimo 4,50:1; Salvar funciona.
3. **Botões (US2)**: "Texto dos botões" = Escolher cor `#FFFFFF`, "Cor dos botões" = `#E82429`;
   chip ativo do Frigobar e botão "Ver todas as categorias" (busca sem resultado) mudam; aparece
   aviso de 4,45:1.
4. **Etiquetas (US2)**: mudar fundo e texto das etiquetas comuns e especiais; conferir "Com gás"
   e "Novo" no card e no detalhe.
5. **Cabeçalho (US3)**: véu `#000000`, intensidade 40, texto `#FFFFFF`; foto mais visível.
6. **Formato inválido (US1, cenário 4)**: digitar `vermelho` numa cor; o painel não deixa salvar.
