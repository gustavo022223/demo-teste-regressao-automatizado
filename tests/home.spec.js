const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { HomePage } = require('../pages/HomePage');
const { ADMIN } = require('../support/dados');

test('HM01 - acessar a home sem login redireciona para o login', async ({ page }) => {
  await new HomePage(page).abrir();
  await expect(page).toHaveURL(/\/$/);
  await expect(new LoginPage(page).botaoEntrar).toBeVisible();
});

test('HM02 - home exibe o nome do usuário logado', async ({ page }) => {
  const login = new LoginPage(page);
  await login.abrir();
  await login.entrar(ADMIN.usuario, ADMIN.senha);
  await expect(new HomePage(page).boasVindas).toHaveText(`Bem-vindo, ${ADMIN.usuario}!`);
});

test('HM03 - sair encerra a sessão e a home deixa de ser acessível', async ({ page }) => {
  const login = new LoginPage(page);
  const home = new HomePage(page);
  await login.abrir();
  await login.entrar(ADMIN.usuario, ADMIN.senha);
  await expect(home.boasVindas).toBeVisible();

  await home.sair();
  await expect(page).toHaveURL(/\/$/);
  await expect(login.botaoEntrar).toBeVisible();

  await home.abrir(); // sessao encerrada: volta para o login
  await expect(page).toHaveURL(/\/$/);
});

test('HM04 - token inválido na sessão redireciona para o login', async ({ page }) => {
  await page.goto('/'); // mesma origem, para poder gravar no sessionStorage
  await page.evaluate(() => sessionStorage.setItem('token', 'token-adulterado'));

  await new HomePage(page).abrir();
  await expect(page).toHaveURL(/\/$/);
  await expect(new LoginPage(page).botaoEntrar).toBeVisible();
});
