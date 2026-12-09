# 🐧 Campanha do Agasalho - Backend

API backend do **Site da Campanha do Agasalho da USP**, desenvolvida para gerenciar os dados, rotas e a comunicação com o banco de dados da aplicação.

## ⚙️ Tecnologias Utilizadas

- [Node.js](https://nodejs.org/)
- [Express](https://expressjs.com/)
- [TypeScript](https://www.typescriptlang.org/)
- [MongoDB (Driver Nativo)](https://www.mongodb.com/)

## 📝 Como Rodar

### Pré-requisitos

- [Node.js](https://nodejs.org/) 22 LTS e o `npm`, que já vem junto
- Um banco MongoDB. Escolha uma das opções:
  - **No seu computador:** instale o [MongoDB Community](https://www.mongodb.com/try/download/community). O endereço do `.env.example` já funciona com ele
  - **Na nuvem:** crie um banco gratuito no [MongoDB Atlas](https://www.mongodb.com/atlas) e copie o endereço de conexão (botão **Connect**, opção **Drivers**) para a `MONGODB_URI`

Todos os comandos abaixo são rodados dentro da pasta `Backend`:

```bash
cd Backend
```

### 1. Configuração de Variáveis de Ambiente

Antes de iniciar o servidor, crie o arquivo `.env` na pasta `Backend` a partir do exemplo:

```bash
cp .env.example .env
```

Depois, preencha os valores do `.env`:

| Variável      | O que é                                                                                      |
| ------------- | -------------------------------------------------------------------------------------------- |
| `PORT`        | Porta do servidor. O padrão é `3000`, a mesma que o site usa na `VITE_API_URL`               |
| `MONGODB_URI` | Endereço de conexão com o MongoDB, local ou do MongoDB Atlas                                 |
| `JWT_SECRET`  | Texto secreto usado para assinar o login. Use um valor longo e aleatório, e nunca o publique |
| `NODE_ENV`    | Ambiente: `dev` para desenvolvimento ou `prod` para produção                                 |
| `UPLOAD_DIR` | Diretório onde os arquivos de imagem enviados são salvos (ex.: `./uploads` ou caminho na VM) |
| `DB_NAME` | Nome do banco de dados no MongoDB (ex.: `campanha_agasalho`) |

> O `.env` nunca deve ser enviado para o GitHub: ele já está no `.gitignore`. Senhas e chaves de verdade ficam só nele.

### 2. Instalação das dependências

```bash
npm install
```

### 3. Executando a Aplicação

#### Modo de Desenvolvimento

Utilize o script com tsx para executar o código TypeScript diretamente sem necessidade de compilação prévia:

```bash
npm run dev
```

#### Modo de Produção

Para compilar o código em TypeScript para JavaScript puro e executá-lo com o Node.js:

```bash
# Compila os arquivos .ts para JavaScript na pasta dist/
npm run build

# Executa o código compilado
npm start
```

## 🔌 Rotas

O servidor responde em `http://localhost:3000` (ou na porta definida em `PORT`). As rotas marcadas com 🔒 exigem login.

| Rota       | Métodos                                                           |
| ---------- | ----------------------------------------------------------------- |
| `/user`    | `POST /login`, `POST /register`                                   |
| `/year`    | `GET /`, `GET /:year`, `POST /`, `PUT /:id`, `DELETE /:id`        |
| `/entity`  | `GET /`, `GET /:id`, 🔒 `POST /`, 🔒 `PUT /:id`, 🔒 `DELETE /:id` |
| `/product` | `GET /`, `GET /:id`, 🔒 `POST /`, 🔒 `PUT /:id`, 🔒 `DELETE /:id` |
| `/collect` | `GET /`, `GET /:id`, 🔒 `POST /`, 🔒 `PUT /:id`, 🔒 `DELETE /:id` |
| `/upload` | 🔒 `POST /` (envia imagem; retorna { data: { url: "/uploads/..." } }) |
