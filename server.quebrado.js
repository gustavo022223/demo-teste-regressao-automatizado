// Backend COM REGRESSAO (versao 2) - alguem alterou o tamanho minimo da senha de 8 para 80
// (unica diferenca em relacao ao server.js: TAMANHO_MINIMO)
const TAMANHO_MINIMO = 80; // <-- REGRESSAO: era 8

const app = require('./app')(TAMANHO_MINIMO);

// Porta propria (3001): permite deixar o servidor correto (3000) e o quebrado rodando juntos
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Servidor QUEBRADO em http://localhost:${PORT}`));
