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
  const titulos = page.locator('main section h2');
  await expect(titulos).toHaveText(['Bebidas', 'Snacks', 'Chocolates']);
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

// ---------- Selos (feature 002, história 1) ----------

test('cada item mostra só o seu selo no card; selo removido não aparece', async ({ page }) => {
  const agua = page.getByRole('button', { name: /Água mineral sem gás/ });
  await expect(agua.getByRole('img', { name: 'mix24' })).toBeVisible();

  const castanhas = page.getByRole('button', { name: /Mix de castanhas/ });
  await expect(castanhas.getByRole('img', { name: 'Parceiro Dois' })).toBeVisible();
  await expect(castanhas.getByRole('img', { name: 'mix24' })).toHaveCount(0);

  const batata = page.getByRole('button', { name: /Batata chips/ });
  await expect(batata.locator('.selo')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Bombom/ }).locator('.selo')).toHaveCount(0);
});

test('selos com a mesma altura e sem rolagem horizontal em 360px (FR-007, SC-003)', async ({
  page,
}) => {
  const selos = page.locator('main .selo');
  await expect(selos.first()).toBeVisible();
  const alturas = await selos.evaluateAll((els) =>
    els.map((el) => Math.round(el.getBoundingClientRect().height)),
  );
  expect(alturas.length).toBeGreaterThanOrEqual(3);
  expect(new Set(alturas)).toEqual(new Set([24]));
  const larguras = await selos.evaluateAll((els) => els.map((el) => el.clientWidth));
  expect(Math.max(...larguras)).toBeLessThanOrEqual(96);
  const larguraPagina = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(larguraPagina).toBeLessThanOrEqual(360);
});

test('o selo não muda a posição do preço no card (história 1, cenário 1)', async ({ page }) => {
  const agua = page.getByRole('button', { name: /Água mineral sem gás/ });
  const nome = (await agua.locator('.card__nome').boundingBox())!;
  const preco = (await agua.locator('.preco').boundingBox())!;
  const selo = (await agua.getByRole('img', { name: 'mix24' }).boundingBox())!;
  // Preço na primeira linha do nome, à direita dele, e acima do selo.
  expect(preco.y).toBeLessThan(nome.y + 30);
  expect(preco.x).toBeGreaterThan(nome.x);
  expect(preco.y + preco.height).toBeLessThanOrEqual(selo.y + 1);
});

test('detalhe: etiqueta à esquerda, selo à direita e aviso legal (FR-006)', async ({ page }) => {
  await page.getByRole('button', { name: /Cerveja long neck/ }).click();
  const detalhe = dialogo(page);
  await expect(detalhe).toBeVisible();
  const etiqueta = (await detalhe.getByText('Alcoólico').boundingBox())!;
  const selo = (await detalhe.getByRole('img', { name: 'mix24' }).boundingBox())!;
  expect(selo.x).toBeGreaterThan(etiqueta.x + etiqueta.width);
  const corpo = (await detalhe.locator('.detalhe__corpo').boundingBox())!;
  // Encostado à direita do corpo (padding de 16px).
  expect(corpo.x + corpo.width - (selo.x + selo.width)).toBeLessThanOrEqual(17);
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
  await expect(whey).toContainText('Só em algumas unidades');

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
  expect(await fundo('Vegano', /Mix de castanhas/)).toBe('rgb(200, 169, 106)');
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

test('no toque não há setas na barra, mesmo com categorias escondidas (feature 004, SC-007)', async ({
  page,
}) => {
  const barra = page.getByRole('navigation', { name: 'Categorias' });
  // getByRole ignora elementos com display: none; as setas existem no DOM, mas ocultas.
  const setas = barra.locator('.atalhos__seta');
  await expect(setas).toHaveCount(2);
  await expect(setas.first()).toBeHidden();
  await expect(setas.last()).toBeHidden();
  await barra.locator('ul').evaluate((el) => {
    el.scrollLeft = el.scrollWidth;
  });
  await expect(barra).toHaveAttribute('data-antes', 'true');
  await expect(setas.first()).toBeHidden();
  await expect(setas.last()).toBeHidden();
});

test.describe('busca (feature 004, história 2)', () => {
  const campo = (page: Page) => page.getByRole('searchbox', { name: 'Buscar itens' });
  const lupa = (page: Page) => page.getByRole('button', { name: 'Buscar itens' });
  const cards = (page: Page) => page.locator('main .card');

  test('lupa abre o campo; busca, detalhe e voltar; termo fora da URL', async ({ page }) => {
    await expect(campo(page)).toBeHidden();
    await lupa(page).click();
    await expect(campo(page)).toBeVisible();
    await expect(campo(page)).toBeFocused();
    await expect(page.getByRole('navigation', { name: 'Categorias' })).toBeHidden();

    await campo(page).fill('agua');
    await expect(cards(page)).toHaveCount(2);
    await expect(page.getByText('2 itens encontrados')).toBeVisible();

    await page.getByRole('button', { name: /Água com gás 500 ml/ }).click();
    await expect(dialogo(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialogo(page)).toBeHidden();
    await expect(cards(page)).toHaveCount(2);
    await expect(campo(page)).toHaveValue('agua');
    expect(page.url()).not.toContain('agua');

    await page.getByRole('button', { name: 'Fechar busca' }).click();
    await expect(page.getByRole('navigation', { name: 'Categorias' })).toBeVisible();
    await expect(page.locator('main section h2')).toHaveText(['Bebidas', 'Snacks', 'Chocolates']);
    expect(page.url()).not.toContain('agua');
  });

  test('buscar com a página rolada leva aos resultados (research R9)', async ({ page }) => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await lupa(page).click();
    await campo(page).fill('castanha');
    await expect(cards(page)).toHaveCount(2);
    await expect(cards(page).first()).toBeInViewport();
  });
});
