import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// O conteúdo de teste tem seções (feature 005): faixa em grade, bloco em lista e o detalhe com
// pílula e aviso da seção.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/** O axe mede as cores na hora: espera a subida do detalhe terminar. */
async function esperarAnimacao(page: Page) {
  await page
    .locator('dialog.detalhe')
    .evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
}

test('página inicial sem violações de acessibilidade', async ({ page }) => {
  await page.goto('./');
  const resultado = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(resultado.violations).toEqual([]);
});

test('detalhe do item aberto sem violações de acessibilidade', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: /Cerveja long neck/ }).click();
  await expect(page.locator('dialog.detalhe')).toBeVisible();
  await esperarAnimacao(page);
  const resultado = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(resultado.violations).toEqual([]);
});

/** Campo de busca sempre à vista (feature 005). */
async function buscar(page: Page, termo: string) {
  await page.getByRole('searchbox', { name: 'Buscar itens' }).fill(termo);
}

test('busca com resultados sem violações de acessibilidade (feature 004)', async ({ page }) => {
  await page.goto('./');
  await buscar(page, 'agua');
  await expect(page.locator('.busca-contagem')).toHaveText('2 itens encontrados');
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

test('detalhe com selo e disponibilidade sem violações de acessibilidade (feature 005)', async ({
  page,
}) => {
  await page.goto('./');
  await page.getByRole('button', { name: /Mix de castanhas/ }).click();
  await expect(page.locator('dialog.detalhe')).toBeVisible();
  await esperarAnimacao(page);
  const resultado = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(resultado.violations).toEqual([]);
});
