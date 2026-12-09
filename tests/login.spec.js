const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { HomePage } = require('../pages/HomePage');
const { ADMIN, usuarioNovo, senhaValida, senhaCurta, senhaSoLetras, senhaSoNumeros, senhaIncorreta } = require('../support/dados');

let login;

test.beforeEach(async ({ page }) => {
  login = new LoginPage(page);
  await login.abrir();
});

test('CT01 - login com credenciais válidas leva para a home', async ({ page }) => {
  await login.entrar(ADMIN.usuario, ADMIN.senha);
  await expect(page).toHaveURL(/\/home$/);
  await expect(new HomePage(page).boasVindas).toHaveText(`Bem-vindo, ${ADMIN.usuario}!`);
});

test('CT02 - senha incorreta (formato válido) mostra erro', async ({ page }) => {
  await login.entrar(ADMIN.usuario, senhaIncorreta());
  await expect(login.mensagem).toHaveText('Credenciais inválidas');
  await expect(login.senha).toHaveClass(/is-invalid/);
  await expect(login.mensagem).toHaveAttribute('role', 'alert'); // anunciado por leitores de tela
  await expect(page).toHaveURL(/\/$/); // permanece no login
});

test('CT03 - usuário vazio mostra campo obrigatório', async () => {
  await login.entrar('', senhaValida());
  await expect(login.mensagem).toHaveText('Usuário obrigatório');
  await expect(login.usuario).toHaveClass(/is-invalid/);
});

test('CT04 - senha vazia mostra campo obrigatório', async () => {
  await login.entrar(ADMIN.usuario, '');
  await expect(login.mensagem).toHaveText('Senha obrigatória');
  await expect(login.senha).toHaveClass(/is-invalid/);
});

test('CT05 - senha com menos de 8 caracteres é rejeitada', async () => {
  await login.entrar(ADMIN.usuario, senhaCurta());
  await expect(login.mensagem).toHaveText('A senha deve ter no mínimo 8 caracteres');
  await expect(login.senha).toHaveClass(/is-invalid/);
});

test('CT06 - senha só com letras é rejeitada', async () => {
  await login.entrar(ADMIN.usuario, senhaSoLetras());
  await expect(login.mensagem).toHaveText('A senha deve conter letras e números');
});

test('CT07 - senha só com números é rejeitada', async () => {
  await login.entrar(ADMIN.usuario, senhaSoNumeros());
  await expect(login.mensagem).toHaveText('A senha deve conter letras e números');
});

test('CT08 - link "Criar uma conta" leva para a página de cadastro', async ({ page }) => {
  await login.linkCadastro.click();
  await expect(page).toHaveURL(/\/cadastro$/);
  await expect(page.getByTestId('botao-cadastrar')).toBeVisible();
});

test('CT09 - apertar Enter envia o formulário de login', async ({ page }) => {
  await login.usuario.fill(ADMIN.usuario);
  await login.senha.fill(ADMIN.senha);
  await login.senha.press('Enter');
  await expect(page).toHaveURL(/\/home$/);
});

test('CT10 - após 5 tentativas erradas o login é bloqueado, mesmo com a senha certa', async ({ request }) => {
  // Prepara pela API: cria um usuario e erra a senha 5 vezes
  const usuario = usuarioNovo();
  const senha = senhaValida();
  await request.post('/cadastro', { data: { usuario, senha, confirmacao: senha } });
  for (let i = 0; i < 5; i++) {
    const resp = await request.post('/login', { data: { usuario, senha: senhaIncorreta() } });
    expect(resp.status()).toBe(401);
  }

  // Na tela: mesmo com a senha correta, a conta esta bloqueada
  await login.entrar(usuario, senha);
  await expect(login.mensagem).toHaveText('Muitas tentativas de login. Tente novamente em instantes.');
  await expect(login.senha).toHaveClass(/is-invalid/);
});
