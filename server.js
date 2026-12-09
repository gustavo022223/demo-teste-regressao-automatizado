//   REGRESSAO 1 (regra de negocio): TAMANHO_MINIMO = 80
//   REGRESSAO 2 (contrato da API):  CAMPO_TOKEN = 'tokenJwt'
import criarApp from './app.js';

const TAMANHO_MINIMO = 8;
// const TAMANHO_MINIMO = 80; // regressão

const CAMPO_TOKEN = 'token';
//const CAMPO_TOKEN = 'tokenJwt'; // regressão

const app = criarApp(TAMANHO_MINIMO, { campoToken: CAMPO_TOKEN });

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor em http://localhost:${PORT}`));
