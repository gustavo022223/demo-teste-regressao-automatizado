// Backend CORRETO (versao 1 - estavel)
// Regra de senha: tamanho minimo (letras e numeros tambem sao exigidos, ver app.js)
const TAMANHO_MINIMO = 8;

const app = require('./app')(TAMANHO_MINIMO);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor em http://localhost:${PORT}`));
