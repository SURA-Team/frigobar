/**
 * Jornada do hóspede (US1, cenários 1–8) sobre o conteúdo de tests/fixtures/content.
 */
import { expect, test, type Page } from '@playwright/test';

const secao = (page: Page, slug: string) => page.locator(`[id="cat/${slug}"]`);
const dialogo = (page: Page) => page.locator('dialog.detalhe');

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test('abre sem login e mostra as categorias na ordem do catálogo (cenário 1)', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1, name: 'Andrade Hotéis' })).toBeVisible();
  // Feature 005: a faixa da seção com título vira h2 e as categorias dela, h3.
  const titulos = page.locator('main section h2');
  await expect(titulos).toHaveText(['Conveniência parceira', 'Snacks', 'Chocolates']);
  await expect(page.locator('main h3')).toHaveText(['Bebidas']);
});

test('formata preços em reais e preço zero como Cortesia (cenário 2)', async ({ page }) => {
  const cerveja = page.getByRole('button', { name: /Cerveja long neck/ });
  await expect(cerveja).toContainText('R$ 14,50');
  await expect(page.getByRole('button', { name: /Bombom de boas-vindas/ })).toContainText(
    'Cortesia',
  );
  const semPreco = page.getByRole('button', { name: /Mix de castanhas/ });
  await expect(semPreco).not.toContainText('R$');
  await expect(semPreco).not.toContainText('Cortesia');
});

test('atalho de categoria leva até ela (cenário 3)', async ({ page }) => {
  await page
    .getByRole('navigation', { name: 'Categorias' })
    .getByRole('link', { name: 'Chocolates' })
    .click();
  await expect(secao(page, 'chocolates')).toBeInViewport();
  await expect(page).toHaveURL(/#cat\/chocolates$/);
});

test('não exibe item oculto (cenário 4)', async ({ page }) => {
  await expect(page.getByText('Suco de uva integral')).toHaveCount(0);
});

test('item sem foto mostra o ícone da categoria (cenário 5)', async ({ page }) => {
  const refrigerante = page.getByRole('button', { name: /Refrigerante lata/ });
  await expect(refrigerante.getByTestId('sem-foto')).toBeVisible();
  await expect(refrigerante.locator('img')).toHaveCount(0);
});

test('aviso de álcool uma vez na categoria e também no detalhe (cenário 6)', async ({ page }) => {
  const aviso = 'Venda proibida para menores de 18 anos. Beba com moderação.';
  await expect(secao(page, 'bebidas').getByRole('note')).toHaveCount(1);
  await expect(page.locator('main').getByText(aviso)).toHaveCount(1);
  // Categoria mista: o aviso deixa claro que só alguns itens são alcoólicos.
  await expect(secao(page, 'bebidas').getByRole('note')).toHaveText(
    `Alguns itens são alcoólicos. ${aviso}`,
  );
  await expect(secao(page, 'snacks').getByRole('note')).toHaveCount(0);

  await page.getByRole('button', { name: /Cerveja long neck/ }).click();
  await expect(dialogo(page)).toBeVisible();
  await expect(dialogo(page).getByRole('note')).toHaveText(aviso);
  await expect(dialogo(page).getByText('Alcoólico')).toBeVisible();
});

test('detalhe abre ao tocar e "voltar" retorna à mesma posição (cenário 7)', async ({ page }) => {
  const item = page.getByRole('button', { name: /Chocolate 70% cacau/ });
  await item.scrollIntoViewIfNeeded();
  const posicao = await page.evaluate(() => window.scrollY);
  expect(posicao).toBeGreaterThan(0);

  await item.click();
  await expect(dialogo(page)).toBeVisible();
  await expect(page).toHaveURL(/#item\/chocolate-70-cacau-80-g$/);
  await expect(dialogo(page)).toContainText('Conservar em local fresco e seco.');

  await page.goBack();
  await expect(dialogo(page)).toBeHidden();
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - posicao)).toBeLessThanOrEqual(2);
  await expect(item).toBeFocused();
});

test('botão Fechar e Esc fecham o detalhe', async ({ page }) => {
  await page.getByRole('button', { name: /Batata chips/ }).click();
  await expect(dialogo(page)).toBeVisible();
  await dialogo(page).getByRole('button', { name: 'Fechar' }).click();
  await expect(dialogo(page)).toBeHidden();

  await page.getByRole('button', { name: /Batata chips/ }).click();
  await expect(dialogo(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialogo(page)).toBeHidden();
  await expect(page).not.toHaveURL(/#item\//);
});

test('só os contatos preenchidos aparecem (cenário 8)', async ({ page }) => {
  const contatos = page.getByRole('region', { name: 'Fale com a recepção' });
  await expect(contatos.getByRole('link', { name: 'Conversar no WhatsApp' })).toHaveAttribute(
    'href',
    'https://wa.me/5551999998888',
  );
  await expect(contatos.locator('a[href^="tel:"]')).toHaveCount(0);
  await expect(contatos.locator('a[href^="mailto:"]')).toHaveCount(0);
  await expect(contatos).toContainText('disque o ramal 9');
  await expect(contatos.getByText('9', { exact: true })).not.toHaveAttribute('href');
});

test('sem rolagem horizontal em 360px', async ({ page }) => {
  const largura = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(largura).toBeLessThanOrEqual(360);
  await page.getByRole('button', { name: /Chocolate 70% cacau/ }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test('link direto para um item abre o detalhe e "voltar" permanece no site', async ({ page }) => {
  await page.goto('./#item/cerveja-long-neck');
  await expect(dialogo(page)).toBeVisible();
  await expect(dialogo(page).getByRole('heading', { name: 'Cerveja long neck' })).toBeVisible();

  await page.goBack();
  await expect(dialogo(page)).toBeHidden();
  expect(new URL(page.url()).pathname).toBe('/frigobar/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('link para item inexistente mostra a página normal', async ({ page }) => {
  await page.goto('./#item/nao-existe');
  await expect(dialogo(page)).toBeHidden();
  await expect(page.locator('main section h2')).toHaveCount(3);
});

// ---------- Selos (feature 002; desde a 005, só no detalhe) ----------

test('cards não mostram selo (feature 005, FR-012)', async ({ page }) => {
  await expect(page.locator('main .card .selo')).toHaveCount(0);
});

test('detalhe: selo diferente do da seção aparece, à direita da etiqueta, com 24px', async ({
  page,
}) => {
  await page.getByRole('button', { name: /Mix de castanhas/ }).click();
  const detalhe = dialogo(page);
  await expect(detalhe).toBeVisible();
  const selo = detalhe.getByRole('img', { name: 'Parceiro Dois' });
  await expect(selo).toBeVisible();
  const caixaSelo = (await selo.boundingBox())!;
  expect(Math.round(caixaSelo.height)).toBe(24);
  expect(caixaSelo.width).toBeLessThanOrEqual(96);
  const etiqueta = (await detalhe.getByText('Vegano').boundingBox())!;
  expect(caixaSelo.x).toBeGreaterThan(etiqueta.x + etiqueta.width);
});

test('detalhe: o selo da marca da seção não se repete (feature 005, FR-013)', async ({ page }) => {
  await page.getByRole('button', { name: /Cerveja long neck/ }).click();
  const detalhe = dialogo(page);
  await expect(detalhe).toBeVisible();
  await expect(detalhe.locator('.pilula--secao')).toHaveText('Loja Parceira');
  await expect(detalhe.getByRole('img', { name: 'mix24' })).toHaveCount(0);
  await expect(detalhe.getByRole('note')).toBeVisible();
});

// ---------- Etiquetas novas (feature 002, história 3) ----------

test('etiquetas novas no card e no detalhe, sem aviso legal extra', async ({ page }) => {
  const refrigerante = page.getByRole('button', { name: /Refrigerante lata/ });
  await expect(refrigerante).toContainText('Zero açúcar');
  await expect(refrigerante).toContainText('Contém cafeína');
  await expect(page.getByRole('button', { name: /Água com gás/ })).toContainText('Com gás');
  const whey = page.getByRole('button', { name: /Bebida Whey/ });
  await expect(whey).toContainText('Proteico');
  await expect(whey).toContainText('Algumas unidades');

  // Bebidas continua com um único aviso legal (só pela cerveja).
  await expect(secao(page, 'bebidas').getByRole('note')).toHaveCount(1);

  await refrigerante.click();
  const detalhe = dialogo(page);
  await expect(detalhe).toBeVisible();
  await expect(detalhe.getByText('Zero açúcar')).toBeVisible();
  await expect(detalhe.getByText('Contém cafeína')).toBeVisible();
  await expect(detalhe.getByRole('note')).toHaveCount(0);
});

test('Novo e Festivo na cor principal; demais etiquetas no destaque (FR-010a)', async ({
  page,
}) => {
  const fundo = (texto: string, item: RegExp) =>
    page
      .getByRole('button', { name: item })
      .locator('.etiqueta', { hasText: texto })
      .evaluate((el) => getComputedStyle(el).backgroundColor);
  // Cores do tema de teste: principal #1F3A5F, destaque #C8A96A.
  expect(await fundo('Festivo', /Chocolate ao leite/)).toBe('rgb(31, 58, 95)');
  expect(await fundo('Novo', /Bombom/)).toBe('rgb(31, 58, 95)');
  expect(await fundo('Zero açúcar', /Refrigerante lata/)).toBe('rgb(200, 169, 106)');
});

test('declara o ícone da página em PNG para aba, Android e iPhone (feature 003, US1)', async ({
  page,
}) => {
  for (const seletor of [
    'link[rel="icon"][sizes="32x32"]',
    'link[rel="icon"][sizes="192x192"]',
    'link[rel="apple-touch-icon"]',
  ]) {
    const href = await page.locator(seletor).getAttribute('href');
    expect(href, seletor).toMatch(/^\/frigobar\/_img\/.+\.png$/);
    const resposta = await page.request.get(href!);
    expect(resposta.status(), seletor).toBe(200);
    expect(resposta.headers()['content-type'], seletor).toContain('image/png');
  }
});

test('mostra o título da página definido no painel (feature 003, US3)', async ({ page }) => {
  await expect(page).toHaveTitle('Menu · Andrade Hotéis');
});

test('barra sem setas, com esmaecimento na borda cortada (feature 005, como no Figma)', async ({
  page,
}) => {
  const barra = page.getByRole('navigation', { name: 'Categorias' });
  await expect(barra.getByRole('button')).toHaveCount(0);
  await expect(barra).toHaveAttribute('data-depois', 'true');
  await barra.locator('ul').evaluate((el) => {
    el.scrollLeft = el.scrollWidth;
  });
  await expect(barra).toHaveAttribute('data-antes', 'true');
  await expect(barra).toHaveAttribute('data-depois', 'false');
});

test.describe('busca (feature 004, história 2; campo sempre à vista desde a 005)', () => {
  const campo = (page: Page) => page.getByRole('searchbox', { name: 'Buscar itens' });
  const cards = (page: Page) => page.locator('main .card');

  test('campo à vista; busca, detalhe e limpar; termo fora da URL', async ({ page }) => {
    await expect(campo(page)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Buscar itens' })).toHaveCount(0);
    await expect(page.getByRole('navigation', { name: 'Categorias' })).toBeVisible();

    await campo(page).fill('agua');
    await expect(cards(page)).toHaveCount(2);
    await expect(page.locator('.busca-contagem')).toHaveText('2 itens encontrados');
    // Na busca, a faixa da seção some.
    await expect(page.locator('.secao__faixa')).toHaveCount(0);

    await page.getByRole('button', { name: /Água com gás 500 ml/ }).click();
    await expect(dialogo(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialogo(page)).toBeHidden();
    await expect(cards(page)).toHaveCount(2);
    await expect(campo(page)).toHaveValue('agua');
    expect(page.url()).not.toContain('agua');

    await page.getByRole('button', { name: 'Limpar busca' }).click();
    await expect(page.locator('main section h2')).toHaveText([
      'Conveniência parceira',
      'Snacks',
      'Chocolates',
    ]);
    expect(page.url()).not.toContain('agua');
  });

  test('buscar com a página rolada leva aos resultados (research R9)', async ({ page }) => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await campo(page).fill('castanha');
    await expect(cards(page)).toHaveCount(2);
    await expect(cards(page).first()).toBeInViewport();
  });
});

// ---------- Feature 005: seções, chip ativo e detalhe ----------

test('faixa da seção com logotipo, título e descrição; pílula no bloco em lista', async ({
  page,
}) => {
  const faixa = page.locator('[data-secao="loja"] .secao__faixa');
  await expect(faixa.getByRole('heading', { level: 2 })).toHaveText('Conveniência parceira');
  await expect(faixa.getByRole('img', { name: 'Loja Parceira' })).toBeVisible();
  await expect(page.locator('[data-secao="quarto"] .pilula')).toHaveText('No seu quarto');
  // A grade tem duas colunas no celular.
  const cards = secao(page, 'bebidas').locator('.card');
  const [a, b] = await Promise.all([0, 1].map(async (i) => (await cards.nth(i).boundingBox())!));
  expect(b!.y).toBe(a!.y);
  expect(b!.x).toBeGreaterThan(a!.x + a!.width);
});

test('o chip ativo acompanha a rolagem e usa a cor da seção', async ({ page }) => {
  const barra = page.getByRole('navigation', { name: 'Categorias' });
  await expect(barra.getByRole('link', { name: 'Bebidas' })).toHaveAttribute(
    'aria-current',
    'true',
  );
  await secao(page, 'chocolates').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const chocolates = barra.getByRole('link', { name: 'Chocolates' });
  await expect(chocolates).toHaveAttribute('aria-current', 'true');
  await expect(barra.getByRole('link', { name: 'Bebidas' })).not.toHaveAttribute('aria-current');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  const bebidas = barra.getByRole('link', { name: 'Bebidas' });
  await expect(bebidas).toHaveAttribute('aria-current', 'true');
  // Cor da seção de teste "loja": #E62429.
  expect(await bebidas.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
    'rgb(230, 36, 41)',
  );
});

test('detalhe em painel na base: disponibilidade, aviso da seção e toque no fundo fecha', async ({
  page,
}) => {
  await page.getByRole('button', { name: /Bebida Whey/ }).click();
  const detalhe = dialogo(page);
  await expect(detalhe).toBeVisible();
  await expect(detalhe.getByText('Disponibilidade', { exact: true })).toBeVisible();
  await expect(detalhe.getByText('Apenas nas unidades do Rio de Janeiro')).toBeVisible();
  await expect(detalhe.locator('.detalhe__aviso-secao')).toBeVisible();
  // Espera a subida do painel terminar antes de medir.
  await detalhe.evaluate((el) =>
    Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)),
  );
  // Painel encostado na base da tela.
  const painel = (await detalhe.boundingBox())!;
  const altura = page.viewportSize()!.height;
  expect(Math.abs(painel.y + painel.height - altura)).toBeLessThanOrEqual(2);
  // Toque no fundo escurecido, acima do painel.
  await page.mouse.click(10, 10);
  await expect(detalhe).toBeHidden();
});

test('aviso de pagamento: o do item vence o da seção, com título (feature 007, US3)', async ({
  page,
}) => {
  const aviso = () => dialogo(page).locator('.detalhe__aviso-secao');
  const abrirEFechar = async (nome: RegExp, esperado: string, titulo?: string) => {
    await page.getByRole('button', { name: nome }).first().click();
    const caixa = aviso();
    await expect(caixa).toContainText(esperado);
    if (titulo) await expect(caixa.locator('.detalhe__rotulo')).toHaveText(titulo);
    else await expect(caixa.locator('.detalhe__rotulo')).toHaveCount(0);
    await dialogo(page).getByRole('button', { name: 'Fechar' }).click();
    await expect(dialogo(page)).toBeHidden();
  };
  // Aviso da seção (aviso-padrão sem título).
  await abrirEFechar(/Água mineral sem gás/, 'Valores e disponibilidade: consulte a recepção.');
  // Texto próprio do item, com título, no lugar do aviso da seção.
  await abrirEFechar(
    /Refrigerante lata/,
    'Pago na hora, no balcão do café da manhã.',
    'Como pagar',
  );
  // Aviso-padrão escolhido no item, numa seção sem aviso.
  await abrirEFechar(/Mix de castanhas/, 'Autoatendimento com pagamento antecipado', 'Pagamento');
  // Sem aviso no item nem na seção: sem caixa.
  await page
    .getByRole('button', { name: /Batata chips/ })
    .first()
    .click();
  await expect(dialogo(page)).toBeVisible();
  await expect(aviso()).toHaveCount(0);
});
