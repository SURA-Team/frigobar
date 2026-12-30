/**
 * Versão para computador (FR-010a, research R15) sobre o conteúdo de tests/fixtures/content.
 * Roda só no projeto `computador-1280` do Playwright.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';

const caixa = async (locator: Locator) => (await locator.boundingBox())!;

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test('itens em grade de várias colunas, com cards da mesma linha alinhados', async ({ page }) => {
  const cards = page.locator('[id="cat/bebidas"] .card');
  // 5 itens visíveis no fixture (feature 002): confere a primeira linha da grade.
  await expect(cards).toHaveCount(5);
  const [a, b, c] = await Promise.all([0, 1, 2].map((i) => caixa(cards.nth(i))));
  expect(b!.y).toBe(a!.y);
  expect(c!.y).toBe(a!.y);
  expect(b!.x).toBeGreaterThan(a!.x + a!.width);
  expect(b!.height).toBe(a!.height);
});

test('colunas da grade dividem os 6 itens iniciais sem sobra; lista em 2 colunas', async ({
  page,
}) => {
  const colunas = (seletor: string) =>
    page
      .locator(seletor)
      .first()
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  const grade = '.categoria--grade .categoria__itens';
  expect(await colunas(grade)).toBe(6);
  expect(await colunas('.categoria--lista .categoria__itens')).toBe(2);
  await page.setViewportSize({ width: 900, height: 800 });
  expect(await colunas(grade)).toBe(3);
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

test('detalhe do item em janela centralizada de até 560px (feature 005)', async ({ page }) => {
  await page.getByRole('button', { name: /Cerveja long neck/ }).click();
  const dialogo = page.locator('dialog.detalhe');
  await expect(dialogo).toBeVisible();
  // Espera a animação de abertura terminar antes de medir.
  await dialogo.evaluate((el) =>
    Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)),
  );
  const janela = await caixa(dialogo);
  expect(janela.width).toBeLessThanOrEqual(560);
  expect(Math.abs(janela.x + janela.width / 2 - 640)).toBeLessThanOrEqual(2);
  const foto = await caixa(dialogo.locator('img.detalhe__foto'));
  const titulo = await caixa(dialogo.getByRole('heading', { name: 'Cerveja long neck' }));
  expect(titulo.y).toBeGreaterThanOrEqual(foto.y + foto.height);
  await page.keyboard.press('Escape');
  await expect(dialogo).toBeHidden();
});

test('clicar num chip já o marca como ativo, sem rolar mais (feature 005)', async ({ page }) => {
  const barra = page.getByRole('navigation', { name: 'Categorias' });
  for (const nome of ['Snacks', 'Bebidas']) {
    const chip = barra.getByRole('link', { name: nome });
    await chip.click();
    await expect(chip).toHaveAttribute('aria-current', 'true');
  }
});

test.describe('barra de categorias com mouse (feature 004; sem setas desde a 005)', () => {
  const barra = (page: Page) => page.getByRole('navigation', { name: 'Categorias' });
  const lista = (page: Page) => barra(page).locator('ul');

  test('em 1280px tudo cabe: sem setas nem esmaecimento', async ({ page }) => {
    await expect(barra(page)).toHaveAttribute('data-antes', 'false');
    await expect(barra(page)).toHaveAttribute('data-depois', 'false');
    await expect(barra(page).getByRole('button')).toHaveCount(0);
  });

  test('campo de busca centrado na mesma linha dos chips (feature 005)', async ({ page }) => {
    const campo = await caixa(page.getByRole('searchbox', { name: 'Buscar itens' }));
    const chip = await caixa(barra(page).getByRole('link', { name: 'Bebidas' }));
    expect(Math.abs(campo.y + campo.height / 2 - (chip.y + chip.height / 2))).toBeLessThanOrEqual(
      1,
    );
  });

  test.describe('janela estreita, sem toque', () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto('./');
    });

    test('a roda do mouse sobre a barra rola as categorias; no fim, a página volta a rolar', async ({
      page,
    }) => {
      await expect(barra(page).getByRole('button')).toHaveCount(0);
      const caixaBarra = await caixa(lista(page));
      await page.mouse.move(
        caixaBarra.x + caixaBarra.width / 2,
        caixaBarra.y + caixaBarra.height / 2,
      );
      const antes = await page.evaluate(() => window.scrollY);
      await page.mouse.wheel(0, 2000);
      await expect(barra(page)).toHaveAttribute('data-depois', 'false');
      await expect(barra(page)).toHaveAttribute('data-antes', 'true');
      expect(await page.evaluate(() => window.scrollY)).toBe(antes);
      await page.mouse.wheel(0, 300);
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(antes);
      await barra(page).getByRole('link', { name: 'Chocolates' }).click();
      await expect(page).toHaveURL(/#cat\/chocolates$/);
    });

    test('arrastar rola a barra sem abrir a categoria', async ({ page }) => {
      // Bebidas: primeiro chip, longe da seta da direita (feature 005: rótulos e divisores).
      const bebidas = await caixa(barra(page).getByRole('link', { name: 'Bebidas' }));
      const x = bebidas.x + bebidas.width / 2;
      const y = bebidas.y + bebidas.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x - 120, y, { steps: 10 });
      await page.mouse.up();
      expect(await lista(page).evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
      await expect(page).not.toHaveURL(/#cat\/bebidas$/);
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

  test('em tela estreita o campo também fica à vista, acima dos chips (feature 005)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await expect(campo(page)).toBeVisible();
    await expect(barra(page)).toBeVisible();
    const c = await caixa(campo(page));
    const b = await caixa(barra(page));
    expect(b.y).toBeGreaterThanOrEqual(c.y + c.height);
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
