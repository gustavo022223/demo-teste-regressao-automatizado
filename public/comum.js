// Funcoes compartilhadas entre as paginas de login e cadastro

function limparEstados(campos, msg) {
  campos.forEach(el => el.classList.remove('is-invalid', 'is-valid'));
  msg.className = 'mt-3 mb-0';
  msg.textContent = '';
}

function mostrarMensagem(msg, texto, tipo) {
  msg.textContent = texto;
  msg.className = 'mt-3 mb-0 ' + tipo; // 'erro' ou 'sucesso'
}

// Destaca o campo com problema (campo = nome devolvido pelo servidor)
function destacarCampo(campos, nome) {
  if (campos[nome]) {
    campos[nome].classList.add('is-invalid');
    campos[nome].focus();
  }
}

// Checklist ao vivo dos requisitos da senha (usado no cadastro).
// ATENCAO (intencional na demo): o minimo "8" esta fixo aqui e no HTML, separado do TAMANHO_MINIMO do
// servidor. Se o servidor mudar (ex.: TAMANHO_MINIMO = 80 no server.js), o checklist continua marcando 8 --
// uma regressao que so o backend revela.
function atualizarRequisitos(valor) {
  document.getElementById('req-tamanho').classList.toggle('ok', valor.length >= 8);
  document.getElementById('req-letras').classList.toggle('ok', /\p{L}/u.test(valor));
  document.getElementById('req-numeros').classList.toggle('ok', /\d/.test(valor));
}

// Envia JSON por POST. Nunca lanca erro: falhas de rede ou respostas que nao sao JSON
// viram uma mensagem amigavel (ok: false), para a tela sempre mostrar algo.
async function enviar(url, corpo) {
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo)
    });
    let dados;
    try {
      dados = await resp.json();
    } catch {
      dados = { erro: 'Resposta inesperada do servidor. Tente novamente.' };
    }
    return { ok: resp.ok, status: resp.status, dados };
  } catch {
    return { ok: false, status: 0, dados: { erro: 'Não foi possível conectar ao servidor. Tente novamente.' } };
  }
}
