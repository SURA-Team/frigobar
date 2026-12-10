/**
 * Motor do Safari (WebKit, iPhone 13): problemas de layout que só aparecem no iPhone.
 */
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test('o texto de cada chip da barra fica dentro da borda', async ({ page }) => {
  const chips = page.getByRole('navigation', { name: 'Categorias' }).locator('.atalhos__link');
  await expect(chips.first()).toBeVisible();
  const folgas = await chips.evaluateAll((els) =>
    els.map((el) => {
      const caixa = el.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(el);
      const texto = range.getBoundingClientRect();
      return {
        nome: el.textContent?.trim(),
        esquerda: texto.left - caixa.left,
        direita: caixa.right - texto.right,
      };
    }),
  );
  expect(folgas.length).toBeGreaterThan(0);
  for (const folga of folgas) {
    // Padding de 12 px (esquerda) e 14 px (direita) + borda de 1 px; tolera arredondamento.
    expect(folga.esquerda, folga.nome).toBeGreaterThanOrEqual(10);
    expect(folga.direita, folga.nome).toBeGreaterThanOrEqual(10);
  }
});

test('sem rolagem horizontal da página', async ({ page }) => {
  const largura = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(largura).toBeLessThanOrEqual(page.viewportSize()!.width);
});
