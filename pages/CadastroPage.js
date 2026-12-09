// Page Object da pagina de cadastro ("/cadastro").
class CadastroPage {
  constructor(page) {
    this.page = page;
    this.usuario = page.getByTestId('campo-usuario');
    this.senha = page.getByTestId('campo-senha');
    this.confirmacao = page.getByTestId('campo-confirmacao');
    this.botaoCadastrar = page.getByTestId('botao-cadastrar');
    this.mensagem = page.getByTestId('mensagem');
    this.avisoRedirecionamento = page.getByTestId('aviso-redirecionamento');
    this.linkLogin = page.getByTestId('link-login');
    this.reqTamanho = page.getByTestId('req-tamanho');
    this.reqLetras = page.getByTestId('req-letras');
    this.reqNumeros = page.getByTestId('req-numeros');
  }

  async abrir() {
    await this.page.goto('/cadastro');
  }

  // Por padrao a confirmacao repete a senha
  async cadastrar(usuario, senha, confirmacao = senha) {
    if (usuario) await this.usuario.fill(usuario);
    if (senha) await this.senha.fill(senha);
    if (confirmacao) await this.confirmacao.fill(confirmacao);
    await this.botaoCadastrar.click();
  }
}

module.exports = { CadastroPage };
