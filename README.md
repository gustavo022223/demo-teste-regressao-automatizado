# Demo de Teste de Regressão Automatizado

Aplicação simples de login e cadastro (Express + HTML) usada para demonstrar **testes de regressão** e
**testes automatizados** com Playwright (interface) e Postman/Newman (API).

## Instalação

Pré-requisito: **Node.js 20.19 ou superior** (`node -v`).

```bash
npm install
npx playwright install chromium
```

## A aplicação

| Página   | URL         |
|----------|-------------|
| Login    | `/`         |
| Cadastro | `/cadastro` |
| Home     | `/home`     |

Usuário inicial: `admin` / `senha1234`. Os usuários ficam em memória.
A senha precisa ter **no mínimo 8 caracteres, com letras e números** (`TAMANHO_MINIMO` no `server.js`).

## Demo de regressão

O `server.js` vem com os valores corretos e, ao lado de cada um, a linha da regressão comentada:

```js
const TAMANHO_MINIMO = 8;
// const TAMANHO_MINIMO = 80; // regressão

const CAMPO_TOKEN = 'token';
//const CAMPO_TOKEN = 'tokenJwt'; // regressão
```

| Regressão | Alteração em `server.js` | Tipo |
|-----------|--------------------------|------|
| 1 | `TAMANHO_MINIMO` passa de `8` para `80` | regra de negócio alterada |
| 2 | `CAMPO_TOKEN` passa de `'token'` para `'tokenJwt'` | contrato da API alterado (o servidor responde 200, mas o frontend não acha o campo `token`) |

Roteiro (aplique **uma** regressão por vez):

1. **Versão estável:** `npm test` (os 27 testes passam). `npm run report` abre o relatório HTML.
2. **Alteração:** troque a linha do valor correto pela linha da regressão e rode os **mesmos testes** de novo com `npm test`.
   - Regressão 1: 18 testes falham (os que dependem da regra de senha).
   - Regressão 2: 5 testes falham (CT01, CT09, CC10, HM02 e HM03, que dependem do login).
3. **Correção:** volte ao valor original e `npm test` volta a ficar verde.

## Testes

| Tipo            | Ferramenta       | Comando                                         |
|-----------------|------------------|-------------------------------------------------|
| Interface (E2E) | Playwright       | `npm test`                                      |
| API             | Postman / Newman | `npm start` e, em outro terminal, `npm run api` |

A coleção está em `postman/api.postman_collection.json` e deve ser executada inteira e na ordem.
Para ver a regressão na API, altere o `server.js`, reinicie o `npm start` e rode `npm run api` de novo
(regressão 1: 20 asserções falham; regressão 2: 4 falham).

### Casos de teste de interface

**Login** (`tests/login.spec.js`)

| ID   | Cenário                          | Esperado                                  |
|------|----------------------------------|-------------------------------------------|
| CT01 | Login válido                     | Vai para `/home` com "Bem-vindo, admin!"  |
| CT02 | Senha incorreta                  | "Credenciais inválidas"                   |
| CT03 | Usuário vazio                    | "Usuário obrigatório"                     |
| CT04 | Senha vazia                      | "Senha obrigatória"                       |
| CT05 | Senha com menos de 8 caracteres  | "A senha deve ter no mínimo 8 caracteres" |
| CT06 | Senha só com letras              | "A senha deve conter letras e números"    |
| CT07 | Senha só com números             | "A senha deve conter letras e números"    |
| CT08 | Link "Criar uma conta"           | Abre o cadastro                           |
| CT09 | Enter no formulário              | Envia o login                             |
| CT10 | 5 senhas erradas seguidas        | Login bloqueado                           |

**Cadastro** (`tests/cadastro.spec.js`)

| ID   | Cenário                          | Esperado                                  |
|------|----------------------------------|-------------------------------------------|
| CC01 | Cadastro válido                  | "Cadastro realizado com sucesso"          |
| CC02 | Usuário vazio                    | "Usuário obrigatório"                     |
| CC03 | Senha vazia                      | "Senha obrigatória"                       |
| CC04 | Senha com menos de 8 caracteres  | "A senha deve ter no mínimo 8 caracteres" |
| CC05 | Senha sem números                | "A senha deve conter letras e números"    |
| CC06 | Confirmação diferente            | "As senhas não coincidem"                 |
| CC07 | Usuário já cadastrado            | "Usuário já cadastrado"                   |
| CC08 | Checklist da senha               | Itens marcados conforme a digitação       |
| CC09 | Link "Entrar"                    | Volta para o login                        |
| CC10 | Cadastro + login                 | O usuário novo consegue entrar            |
| CC11 | Senha só com números             | "A senha deve conter letras e números"    |
| CC12 | Enter no formulário              | Envia o cadastro                          |
| CC13 | Após cadastrar                   | Redireciona para o login                  |

**Home** (`tests/home.spec.js`)

| ID   | Cenário                          | Esperado                                  |
|------|----------------------------------|-------------------------------------------|
| HM01 | Acessar `/home` sem login        | Redireciona para o login                  |
| HM02 | Home após login                  | "Bem-vindo, <usuário>!"                   |
| HM03 | Sair                             | Volta ao login                            |
| HM04 | Token inválido                   | Redireciona para o login                  |

## Boas práticas aplicadas

- **Page Object** (`pages/`): os testes chamam ações como `entrar` e `cadastrar`; os seletores ficam centralizados.
- **`data-testid`**: os elementos são localizados por atributos estáveis, independentes do visual.
- **Faker** (`support/dados.js`): dados de teste gerados a cada execução. Para repetir uma execução:
  `FAKER_SEED=123 npm test` (PowerShell: `$env:FAKER_SEED=123; npm test`).

## Evidências (prints e vídeos)

O Playwright grava vídeo e screenshot dos testes que **falham**. Eles aparecem no relatório (`npm run report`)
e na pasta `test-results/`. Para a execução verde, use um print do relatório ou do terminal.

## GitHub Actions

O workflow `.github/workflows/testes.yml` executa, a cada `push` e `pull request`, o Playwright e o Newman, e anexa o relatório do Playwright
à execução (aba **Actions**).

## Estrutura

```
app.js, server.js                       backend
public/                                 páginas (login, cadastro, home)
pages/                                  Page Objects
support/dados.js                        dados de teste (Faker)
tests/                                  testes Playwright
postman/                                coleção Postman
playwright.config.js                    configuração do Playwright
.github/workflows/testes.yml            CI (GitHub Actions)
```
