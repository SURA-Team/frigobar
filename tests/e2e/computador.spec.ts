/**
 * Versão para computador (FR-010a, research R15) sobre o conteúdo de tests/fixtures/content.
 * Roda só no projeto `computador-1280` do Playwright.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';

const caixa = async (locator: Locator) => (await locator.boundingBox())!;

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test('itens em grade de 3 colunas, com cards da mesma linha alinhados', async ({ page }) => {
  const cards = page.locator('[id="cat/bebidas"] .card');
  // 5 itens visíveis no fixture (feature 002): confere a primeira linha da grade.
  await expect(cards).toHaveCount(5);
  const [a, b, c] = await Promise.all([0, 1, 2].map((i) => caixa(cards.nth(i))));
  expect(b!.y).toBe(a!.y);
  expect(c!.y).toBe(a!.y);
  expect(b!.x).toBeGreaterThan(a!.x + a!.width);
  expect(b!.height).toBe(a!.height);
  // 3 colunas: o 4º card começa a linha seguinte.
  expect((await caixa(cards.nth(3))).y).toBeGreaterThan(a!.y + a!.height);
});

test('conteúdo com largura máxima e sem rolagem horizontal', async ({ page }) => {
  const largura = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(largura).toBeLessThanOrEqual(1280);
  const catalogo = await caixa(page.locator('main'));
  expect(catalogo.width).toBeLessThanOrEqual(1200);
});

test('informações gerais ao lado dos contatos', async ({ page }) => {
  const info = await caixa(page.locator('.info'));
  const contatos = await caixa(page.locator('.contatos'));
  expect(contatos.y).toBe(info.y);
  expect(contatos.x).toBeGreaterThan(info.x + info.width);
});

test('detalhe do item com a foto ao lado do texto', async ({ page }) => {
  await page.getByRole('button', { name: /Cerveja long neck/ }).click();
  const dialogo = page.locator('dialog.detalhe');
  await expect(dialogo).toBeVisible();
  const foto = await caixa(dialogo.locator('img.detalhe__foto'));
  const titulo = await caixa(dialogo.getByRole('heading', { name: 'Cerveja long neck' }));
  expect(titulo.x).toBeGreaterThan(foto.x + foto.width);
  expect(titulo.y).toBeLessThan(foto.y + foto.height);
  await page.keyboard.press('Escape');
  await expect(dialogo).toBeHidden();
});

test.describe('barra de categorias com mouse (feature 004, história 1)', () => {
  const barra = (page: Page) => page.getByRole('navigation', { name: 'Categorias' });
  const lista = (page: Page) => barra(page).locator('ul');
  const anterior = (page: Page) => page.getByRole('button', { name: 'Categorias anteriores' });
  const proxima = (page: Page) => page.getByRole('button', { name: 'Próximas categorias' });

  test('em 1280px tudo cabe: sem setas nem esmaecimento', async ({ page }) => {
    await expect(barra(page)).toHaveAttribute('data-antes', 'false');
    await expect(barra(page)).toHaveAttribute('data-depois', 'false');
    await expect(anterior(page)).toBeHidden();
    await expect(proxima(page)).toBeHidden();
  });

  test.describe('janela estreita, sem toque', () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto('./');
    });

    test('setas só no lado com categorias escondidas; a da direita leva ao fim', async ({
      page,
    }) => {
      await expect(proxima(page)).toBeVisible();
      await expect(anterior(page)).toBeHidden();
      await proxima(page).click();
      await expect(barra(page)).toHaveAttribute('data-depois', 'false');
      await expect(anterior(page)).toBeVisible();
      await expect(proxima(page)).toBeHidden();
      await barra(page).getByRole('link', { name: 'Chocolates' }).click();
      await expect(page).toHaveURL(/#cat\/chocolates$/);
    });

    test('arrastar rola a barra sem abrir a categoria', async ({ page }) => {
      const snacks = await caixa(barra(page).getByRole('link', { name: 'Snacks' }));
      const x = snacks.x + snacks.width / 2;
      const y = snacks.y + snacks.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x - 120, y, { steps: 10 });
      await page.mouse.up();
      expect(await lista(page).evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
      await expect(page).not.toHaveURL(/#cat\/snacks$/);
    });
  });
});

test.describe('busca no computador (feature 004, histórias 2 e 3)', () => {
  const campo = (page: Page) => page.getByRole('searchbox', { name: 'Buscar itens' });
  const barra = (page: Page) => page.getByRole('navigation', { name: 'Categorias' });

  test('campo sempre aberto, na linha da barra de categorias', async ({ page }) => {
    await expect(campo(page)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Buscar itens' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Fechar busca' })).toBeHidden();
    const c = await caixa(campo(page));
    const b = await caixa(barra(page));
    expect(Math.abs(c.y + c.height / 2 - (b.y + b.height / 2))).toBeLessThan(4);
    await campo(page).fill('agua');
    await expect(page.locator('main .card')).toHaveCount(2);
  });

  test('abrir ou fechar a busca em tela estreita não esconde nada ao alargar (análise F1)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.getByRole('button', { name: 'Buscar itens' }).click();
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(campo(page)).toBeVisible();
    await expect(barra(page)).toBeVisible();
    await page.setViewportSize({ width: 360, height: 800 });
    await page.getByRole('button', { name: 'Fechar busca' }).click();
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(campo(page)).toBeVisible();
    await expect(barra(page)).toBeVisible();
  });

  test('busca por categoria: barra só com as categorias que têm resultado', async ({ page }) => {
    await campo(page).fill('castanha');
    await expect(page.locator('main .card')).toHaveCount(2);
    await expect(barra(page).getByRole('link')).toHaveText(['Snacks', 'Chocolates']);
    await barra(page).getByRole('link', { name: 'Chocolates' }).click();
    await expect(page.locator('[id="cat/chocolates"]')).toBeInViewport();
    await expect(campo(page)).toHaveValue('castanha');
  });
});
