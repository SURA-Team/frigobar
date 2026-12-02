/**
 * Versão para computador (FR-010a, research R15) sobre o conteúdo de tests/fixtures/content.
 * Roda só no projeto `computador-1280` do Playwright.
 */
import { expect, test, type Locator } from '@playwright/test';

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
