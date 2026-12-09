// Page Object da pagina inicial ("/home"), exibida apos o login.
class HomePage {
  constructor(page) {
    this.page = page;
    this.boasVindas = page.getByTestId('boas-vindas');
    this.botaoSair = page.getByTestId('botao-sair');
  }

  async abrir() {
    await this.page.goto('/home');
  }

  async sair() {
    await this.botaoSair.click();
  }
}

module.exports = { HomePage };
