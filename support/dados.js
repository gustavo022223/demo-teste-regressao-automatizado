// Geracao de dados de teste com Faker.
// A credencial fixa e o usuario inicial do servidor (definido em app.js). O resto e gerado a cada execucao.
const { fakerPT_BR: faker } = require('@faker-js/faker');
const { USUARIO_INICIAL } = require('../app');

// Para reproduzir uma execucao que falhou:  FAKER_SEED=123 npm test
if (process.env.FAKER_SEED) faker.seed(Number(process.env.FAKER_SEED));

const ADMIN = USUARIO_INICIAL;

// Usuario novo e unico (o servidor guarda os cadastros em memoria)
function usuarioNovo() {
  const base = faker.internet.username().normalize('NFD').replace(/[^a-zA-Z0-9]/g, '');
  return base + faker.string.numeric(4);
}

// Senha valida: >= 8 caracteres, com letras e numeros
function senhaValida() {
  return faker.string.alpha({ length: 6 }) + faker.string.numeric(4);
}

// Senha curta (6 caracteres), mas com letras e numeros: so a regra de tamanho falha
function senhaCurta() {
  return faker.string.alpha({ length: 3 }) + faker.string.numeric(3);
}

// Senha longa o bastante, mas sem numeros / sem letras: so a regra de composicao falha
function senhaSoLetras() {
  return faker.string.alpha({ length: 12 });
}

function senhaSoNumeros() {
  return faker.string.numeric({ length: 12 });
}

// Senha com formato valido, mas diferente da senha do admin
function senhaIncorreta() {
  let senha;
  do { senha = senhaValida(); } while (senha === ADMIN.senha);
  return senha;
}

module.exports = {
  ADMIN, usuarioNovo, senhaValida, senhaCurta, senhaSoLetras, senhaSoNumeros, senhaIncorreta
};
