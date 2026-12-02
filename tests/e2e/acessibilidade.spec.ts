import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// O conteúdo de teste tem selos (feature 002): as duas varreduras cobrem card e detalhe com selo.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

test('página inicial sem violações de acessibilidade', async ({ page }) => {
  await page.goto('./');
  const resultado = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(resultado.violations).toEqual([]);
});

test('detalhe do item aberto sem violações de acessibilidade', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: /Cerveja long neck/ }).click();
  await expect(page.locator('dialog.detalhe')).toBeVisible();
  const resultado = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(resultado.violations).toEqual([]);
});

/** No celular o campo fica atrás da lupa; no computador, sempre aberto. */
async function buscar(page: Page, termo: string) {
  const lupa = page.getByRole('button', { name: 'Buscar itens' });
  if (await lupa.isVisible()) await lupa.click();
  await page.getByRole('searchbox', { name: 'Buscar itens' }).fill(termo);
}

test('busca com resultados sem violações de acessibilidade (feature 004)', async ({ page }) => {
  await page.goto('./');
  await buscar(page, 'agua');
  await expect(page.getByText('2 itens encontrados')).toBeVisible();
  const resultado = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(resultado.violations).toEqual([]);
});

test('busca sem resultado sem violações de acessibilidade (feature 004)', async ({ page }) => {
  await page.goto('./');
  await buscar(page, 'xyz');
  await expect(page.getByRole('button', { name: 'Ver todas as categorias' })).toBeVisible();
  const resultado = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(resultado.violations).toEqual([]);
});
