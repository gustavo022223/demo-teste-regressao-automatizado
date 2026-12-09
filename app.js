// Rotas da API (login, cadastro, sessao), compartilhadas pelo server.js e pelo server.quebrado.js
const express = require('express');
const crypto = require('crypto');

// Usuario que ja existe quando o servidor sobe (os testes tambem usam este valor)
const USUARIO_INICIAL = { usuario: 'admin', senha: 'senha1234' };

const ehTexto = valor => typeof valor === 'string';
const vazio = valor => !ehTexto(valor) || valor.trim() === '';

// ---- Hash de senha (scrypt, nativo do Node): guarda "sal:hash", nunca a senha em texto puro ----
function hashSenha(senha) {
  const sal = crypto.randomBytes(16);
  const hash = crypto.scryptSync(senha, sal, 64);
  return `${sal.toString('hex')}:${hash.toString('hex')}`;
}

function verificarSenha(senha, armazenado) {
  const [salHex, hashHex] = armazenado.split(':');
  const esperado = Buffer.from(hashHex, 'hex');
  const calculado = crypto.scryptSync(senha, Buffer.from(salHex, 'hex'), esperado.length);
  return crypto.timingSafeEqual(calculado, esperado); // comparacao em tempo constante
}

// Usado quando o usuario nao existe, para o tempo de resposta nao revelar quais usuarios existem
const HASH_FALSO = hashSenha('senha-falsa-para-igualar-o-tempo');

/**
 * @param {number} TAMANHO_MINIMO  tamanho minimo da senha
 * @param {object} [opcoes]
 * @param {number} [opcoes.sessaoMs=1800000]   duracao da sessao (30 min)
 * @param {number} [opcoes.maxTentativas=5]    senhas erradas seguidas ate bloquear o login do usuario
 * @param {number} [opcoes.bloqueioMs=60000]   duracao do bloqueio (1 min)
 */
function criarApp(TAMANHO_MINIMO, opcoes = {}) {
  const {
    sessaoMs = 30 * 60 * 1000,
    maxTentativas = 5,
    bloqueioMs = 60 * 1000
  } = opcoes;

  const app = express();
  app.disable('x-powered-by'); // nao revela que o servidor e Express

  // "Banco de dados" em memoria (demo): reinicia junto com o servidor.
  const usuarios = new Map([[USUARIO_INICIAL.usuario, hashSenha(USUARIO_INICIAL.senha)]]);
  const sessoes = new Map();    // token -> { usuario, expiraEm }
  const tentativas = new Map(); // usuario -> { falhas, bloqueadoAte }

  const tokenDe = req => (req.headers.authorization || '').replace('Bearer ', '');

  // ---- limite de tentativas de login ----
  function segundosDeBloqueio(usuario) {
    const t = tentativas.get(usuario);
    if (!t || !t.bloqueadoAte) return 0;
    const restante = t.bloqueadoAte - Date.now();
    if (restante <= 0) { tentativas.delete(usuario); return 0; }
    return Math.ceil(restante / 1000);
  }

  function registrarFalha(usuario) {
    const t = tentativas.get(usuario) || { falhas: 0 };
    t.falhas += 1;
    if (t.falhas >= maxTentativas) t.bloqueadoAte = Date.now() + bloqueioMs;
    tentativas.set(usuario, t);
  }

  app.use(express.json());

  // /home.html -> /home, /cadastro.html -> /cadastro, /index.html -> /  (uma URL por pagina)
  app.get(/^\/([\w-]+)\.html$/, (req, res) => {
    const pagina = req.params[0];
    res.redirect(pagina === 'index' ? '/' : `/${pagina}`);
  });

  app.use(express.static('public', { extensions: ['html'] })); // "/" = login, "/cadastro" = cadastro
  app.use('/vendor', express.static('node_modules/bootstrap/dist'));

  // Regra de senha: tamanho minimo + letras e numeros
  function validarSenha(senha) {
    if (senha.length < TAMANHO_MINIMO) {
      return { erro: `A senha deve ter no mínimo ${TAMANHO_MINIMO} caracteres`, campo: 'senha' };
    }
    if (!/\p{L}/u.test(senha) || !/\d/.test(senha)) {
      return { erro: 'A senha deve conter letras e números', campo: 'senha' };
    }
    return null;
  }

  app.post('/login', (req, res) => {
    // req.body fica undefined quando a requisicao nao traz JSON
    const { usuario, senha } = req.body || {};

    if (vazio(usuario)) return res.status(400).json({ erro: 'Usuário obrigatório', campo: 'usuario' });
    if (!ehTexto(senha) || senha === '') return res.status(400).json({ erro: 'Senha obrigatória', campo: 'senha' });

    const erroSenha = validarSenha(senha);
    if (erroSenha) return res.status(400).json(erroSenha);

    const espera = segundosDeBloqueio(usuario);
    if (espera > 0) {
      res.set('Retry-After', String(espera));
      return res.status(429).json({
        erro: 'Muitas tentativas de login. Tente novamente em instantes.',
        campo: 'senha'
      });
    }

    const armazenado = usuarios.get(usuario);
    const senhaConfere = verificarSenha(senha, armazenado || HASH_FALSO);

    if (armazenado && senhaConfere) {
      tentativas.delete(usuario);
      const token = crypto.randomUUID();
      sessoes.set(token, { usuario, expiraEm: Date.now() + sessaoMs });
      return res.status(200).json({ token });
    }

    registrarFalha(usuario);
    res.status(401).json({ erro: 'Credenciais inválidas', campo: 'senha' });
  });

  app.post('/cadastro', (req, res) => {
    const { usuario, senha, confirmacao } = req.body || {};

    if (vazio(usuario)) return res.status(400).json({ erro: 'Usuário obrigatório', campo: 'usuario' });
    if (!ehTexto(senha) || senha === '') return res.status(400).json({ erro: 'Senha obrigatória', campo: 'senha' });

    const erroSenha = validarSenha(senha);
    if (erroSenha) return res.status(400).json(erroSenha);

    if (senha !== confirmacao) {
      return res.status(400).json({ erro: 'As senhas não coincidem', campo: 'confirmacao' });
    }
    if (usuarios.has(usuario)) {
      return res.status(409).json({ erro: 'Usuário já cadastrado', campo: 'usuario' });
    }

    usuarios.set(usuario, hashSenha(senha));
    res.status(201).json({ mensagem: 'Cadastro realizado com sucesso' });
  });

  // Pagina home (/home): o frontend chama /me para saber quem esta logado
  app.get('/me', (req, res) => {
    const token = tokenDe(req);
    const sessao = sessoes.get(token);
    if (!sessao) return res.status(401).json({ erro: 'Não autenticado' });
    if (Date.now() >= sessao.expiraEm) {
      sessoes.delete(token);
      return res.status(401).json({ erro: 'Sessão expirada' });
    }
    res.status(200).json({ usuario: sessao.usuario });
  });

  app.post('/logout', (req, res) => {
    sessoes.delete(tokenDe(req));
    res.status(200).json({ mensagem: 'Sessão encerrada' });
  });

  // Erros sempre em JSON (e sem expor o stack trace ao cliente)
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ erro: 'JSON inválido' });
    }
    console.error(err);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  });

  return app;
}

module.exports = criarApp;
module.exports.USUARIO_INICIAL = USUARIO_INICIAL;
module.exports.hashSenha = hashSenha;
module.exports.verificarSenha = verificarSenha;
