// Page Object da pagina de login ("/").
// Concentra COMO encontrar os elementos (data-testid) e as acoes da pagina.
// As verificacoes (expect) ficam nos testes.
class LoginPage {
  constructor(page) {
    this.page = page;
    this.usuario = page.getByTestId('campo-usuario');
    this.senha = page.getByTestId('campo-senha');
    this.botaoEntrar = page.getByTestId('botao-entrar');
    this.mensagem = page.getByTestId('mensagem');
    this.linkCadastro = page.getByTestId('link-cadastro');
  }

  async abrir() {
    await this.page.goto('/');
  }

  // Campos vazios ('') nao sao preenchidos, para testar a validacao de obrigatorios
  async entrar(usuario, senha) {
    if (usuario) await this.usuario.fill(usuario);
    if (senha) await this.senha.fill(senha);
    await this.botaoEntrar.click();
  }

}

module.exports = { LoginPage };
