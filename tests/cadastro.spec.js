const { test, expect } = require('@playwright/test');
const { CadastroPage } = require('../pages/CadastroPage');
const { LoginPage } = require('../pages/LoginPage');
const { HomePage } = require('../pages/HomePage');
const { ADMIN, usuarioNovo, senhaValida, senhaCurta, senhaSoLetras, senhaSoNumeros } = require('../support/dados');

let cadastro;

test.beforeEach(async ({ page }) => {
  cadastro = new CadastroPage(page);
  await cadastro.abrir();
});

test('CC01 - cadastro com dados válidos', async () => {
  await cadastro.cadastrar(usuarioNovo(), senhaValida());
  await expect(cadastro.mensagem).toHaveText('Cadastro realizado com sucesso');
  await expect(cadastro.usuario).toHaveClass(/is-valid/);
});

test('CC02 - usuário vazio mostra campo obrigatório', async () => {
  await cadastro.cadastrar('', senhaValida());
  await expect(cadastro.mensagem).toHaveText('Usuário obrigatório');
  await expect(cadastro.usuario).toHaveClass(/is-invalid/);
});

test('CC03 - senha vazia mostra campo obrigatório', async () => {
  await cadastro.cadastrar(usuarioNovo(), '');
  await expect(cadastro.mensagem).toHaveText('Senha obrigatória');
  await expect(cadastro.senha).toHaveClass(/is-invalid/);
});

test('CC04 - senha com menos de 8 caracteres é rejeitada', async () => {
  await cadastro.cadastrar(usuarioNovo(), senhaCurta());
  await expect(cadastro.mensagem).toHaveText('A senha deve ter no mínimo 8 caracteres');
  await expect(cadastro.senha).toHaveClass(/is-invalid/);
});

test('CC05 - senha sem números é rejeitada', async () => {
  await cadastro.cadastrar(usuarioNovo(), senhaSoLetras());
  await expect(cadastro.mensagem).toHaveText('A senha deve conter letras e números');
});

test('CC06 - confirmação diferente da senha é rejeitada', async () => {
  await cadastro.cadastrar(usuarioNovo(), senhaValida(), senhaValida());
  await expect(cadastro.mensagem).toHaveText('As senhas não coincidem');
  await expect(cadastro.confirmacao).toHaveClass(/is-invalid/);
});

test('CC07 - usuário já cadastrado é rejeitado', async () => {
  await cadastro.cadastrar(ADMIN.usuario, senhaValida());
  await expect(cadastro.mensagem).toHaveText('Usuário já cadastrado');
  await expect(cadastro.usuario).toHaveClass(/is-invalid/);
});

test('CC08 - checklist de requisitos da senha atualiza ao digitar', async () => {
  await cadastro.senha.fill(senhaCurta());
  await expect(cadastro.reqLetras).toHaveClass(/ok/);
  await expect(cadastro.reqNumeros).toHaveClass(/ok/);
  await expect(cadastro.reqTamanho).not.toHaveClass(/ok/);

  await cadastro.senha.fill(senhaValida());
  await expect(cadastro.reqTamanho).toHaveClass(/ok/);
});

test('CC09 - link "Entrar" volta para a página de login', async ({ page }) => {
  await cadastro.linkLogin.click();
  await expect(page).toHaveURL(/\/$/);
  await expect(new LoginPage(page).botaoEntrar).toBeVisible();
});

// Integração: cadastro + login (o usuário criado na tela de cadastro consegue entrar)
test('CC10 - usuário cadastrado consegue fazer login', async ({ page }) => {
  const usuario = usuarioNovo();
  const senha = senhaValida();
  await cadastro.cadastrar(usuario, senha);
  await expect(cadastro.mensagem).toHaveText('Cadastro realizado com sucesso');

  await expect(page).toHaveURL(/\/$/, { timeout: 5000 }); // redirecionamento automatico ao login
  const login = new LoginPage(page);
  await login.entrar(usuario, senha);
  await expect(new HomePage(page).boasVindas).toHaveText(`Bem-vindo, ${usuario}!`);
});

test('CC11 - senha sem letras (só números) é rejeitada', async () => {
  await cadastro.cadastrar(usuarioNovo(), senhaSoNumeros());
  await expect(cadastro.mensagem).toHaveText('A senha deve conter letras e números');
});

test('CC12 - apertar Enter envia o formulário de cadastro', async () => {
  const senha = senhaValida();
  await cadastro.usuario.fill(usuarioNovo());
  await cadastro.senha.fill(senha);
  await cadastro.confirmacao.fill(senha);
  await cadastro.confirmacao.press('Enter');
  await expect(cadastro.mensagem).toHaveText('Cadastro realizado com sucesso');
});

test('CC13 - após o cadastro, redireciona automaticamente para o login', async ({ page }) => {
  await cadastro.cadastrar(usuarioNovo(), senhaValida());
  await expect(cadastro.mensagem).toHaveText('Cadastro realizado com sucesso');
  await expect(cadastro.avisoRedirecionamento).toBeVisible();

  await expect(page).toHaveURL(/\/$/, { timeout: 5000 });
  await expect(new LoginPage(page).botaoEntrar).toBeVisible();
});
