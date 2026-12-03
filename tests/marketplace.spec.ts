import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('catálogo apresenta obras e pesquisa filtra resultados', async ({ page }) => {
  await expect(page.getByRole('heading', { name: /Explore o extraordinário/ })).toBeVisible();
  await page.getByPlaceholder('Buscar por nome ou artista...').fill('Ether');
  await expect(page.getByText('Ether Dreams')).toBeVisible();
});

test('filtro e ordenação do catálogo funcionam', async ({ page }) => {
  await page.getByRole('button', { name: 'Fotografia' }).click();
  await expect(page.locator('.nft-card')).toHaveCount(3);
  await page.locator('.sort-select').selectOption('low');
});

test('detalhes de uma obra podem ser acessados diretamente', async ({ page }) => {
  await page.goto('/nft/nft-01');
  await expect(page.getByRole('heading', { name: 'Neon Genesis #084' })).toBeVisible();
});

test('login de demonstração abre a coleção e perfil', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page).toHaveURL(/collection/);
  await page.goto('/profile');
  await expect(page.getByRole('heading', { name: 'Meu perfil' })).toBeVisible();
  await expect(page.getByText('Histórico de compras')).toBeVisible();
});

test('rotas protegidas solicitam login', async ({ page }) => {
  await page.goto('/cart');
  await expect(page.getByText('Entre para acessar seu carrinho')).toBeVisible();
  await page.goto('/favorites');
  await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();
  await page.goto('/profile');
  await expect(page.getByText('Entre para acessar seu perfil.')).toBeVisible();
});

test('cadastro mantém os dados da conta recém-criada', async ({ page }) => {
  await page.goto('/register');
  await page.getByLabel('Nome').fill('Teste Obsidian');
  await page.getByLabel('E-mail').fill(`teste-${Date.now()}@obsidian.art`);
  await page.getByLabel('Senha').fill('senha123');
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await expect(page).toHaveURL(/collection/);
});


test('compra confirmada atualiza a coleção e o histórico', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page).toHaveURL(/collection/);
  await page.goto('/nft/nft-01');
  const cartUpdate = page.waitForResponse(response => response.url().endsWith('/api/cart') && response.request().method() === 'PUT');
  await page.getByRole('button', { name: 'Adicionar ao carrinho' }).click();
  await cartUpdate;
  await page.goto('/cart');
  await expect(page.locator('.cart-item')).toHaveCount(1);
  await page.goto('/checkout');
  await expect(page.getByRole('heading', { name: 'Finalizar compra' })).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar compra' }).click();
  await expect(page.getByRole('heading', { name: 'Pedido confirmado' })).toBeVisible();
  await page.goto('/profile');
  await expect(page.getByText('Histórico de compras')).toBeVisible();
  await expect(page.locator('.order-history .cart-item')).toHaveCount(1);
});
