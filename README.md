# 🐧 Campanha do Agasalho

Site da **Campanha USP do Agasalho**, desenvolvido pelo **USPCodeLab Sanca** para divulgar a iniciativa e facilitar o acesso de quem deseja ajudar ou conhecer mais sobre o projeto.

## 🧪 Sobre o Projeto

O objetivo principal é apresentar a iniciativa, divulgar as ações realizadas e facilitar o acesso de pessoas interessadas em contribuir, seja doando agasalhos, participando da equipe ou conhecendo mais sobre o trabalho da campanha.

O projeto tem duas partes:

- **Site**: as páginas públicas, em português e inglês
- **Área administrativa** (`/admin`): onde a equipe edita o conteúdo do site, como pontos de coleta, entidades, produtos da lojinha e números do impacto

## ⚙️ Tecnologias Utilizadas

- [React](https://react.dev/) com [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [React Router](https://reactrouter.com/)
- [i18next](https://www.i18next.com/), para as traduções
- [Leaflet](https://leafletjs.com/), para o mapa dos pontos de coleta
- [Phosphor Icons](https://phosphoricons.com/)
- [ESLint](https://eslint.org/) e [Prettier](https://prettier.io/)

## 📝 Como Rodar

### Pré-requisitos

- [Node.js](https://nodejs.org/) 22 LTS (o Vite precisa da versão 20.19 ou mais nova)
- `npm`, que já vem junto com o Node.js

### Só o site

O site e a área administrativa funcionam sozinhos, com dados de exemplo. Só o login do admin precisa do backend.

```bash
# clone o projeto
git clone https://github.com/USPCodeLabSanca/Campanha-do-Agasalho.git

# acesse a pasta do projeto
cd Campanha-do-Agasalho

# crie o arquivo de variáveis de ambiente
cp .env.example .env

# instale as dependências
npm install

# inicie o servidor
npm run dev
```

Depois, abra o endereço que aparecer no terminal (normalmente `http://localhost:5173`).

| Endereço       | O que é                       |
| -------------- | ----------------------------- |
| `/`            | Página inicial do site        |
| `/admin/login` | Login da área administrativa  |
| `/admin`       | Painel da área administrativa |

> Os dados de exemplo ficam só na memória: tudo o que for alterado no admin volta ao normal quando a página é recarregada.

### Variáveis de ambiente

| Variável             | O que é                                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------------------- |
| `VITE_API_URL`       | Endereço do backend. O padrão é `http://localhost:3000`                                                       |
| `VITE_ADMIN_ENABLED` | Liga a área administrativa. Com `true`, o `/admin` funciona. Sem valor, ele mostra a página de não encontrada |

> Enquanto o admin não estiver ligado ao backend, o site publicado fica sem a `VITE_ADMIN_ENABLED`. Assim, ninguém de fora vê o admin inacabado.

### Com o backend

O backend fica na pasta [`Backend`](Backend) e tem o próprio [README](Backend/README.md), com o passo a passo para configurar e rodar.

Com o backend rodando, confira se a `VITE_API_URL` do `.env` aponta para ele. O valor padrão é `http://localhost:3000`, a mesma porta que o backend usa.

### Scripts

| Comando                | O que faz                                                    |
| ---------------------- | ------------------------------------------------------------ |
| `npm run dev`          | Inicia o servidor de desenvolvimento                         |
| `npm run build`        | Confere os tipos e gera a versão de produção na pasta `dist` |
| `npm run preview`      | Abre a versão de produção gerada pelo `build`                |
| `npm run typecheck`    | Confere os tipos do TypeScript                               |
| `npm run lint`         | Procura problemas no código com o ESLint                     |
| `npm run lint:fix`     | Corrige o que o ESLint conseguir sozinho                     |
| `npm run format`       | Formata todos os arquivos com o Prettier                     |
| `npm run format:check` | Confere se os arquivos estão formatados                      |

### Estrutura de pastas

```
src/
├── assets/       imagens e fontes
├── components/   componentes, separados por página (home, campaign, admin...)
├── constants/    listas e valores fixos, como as páginas do menu
├── hooks/        hooks reutilizáveis
├── i18n/         configuração das traduções e os textos em pt.json e en.json
├── layouts/      estrutura comum do site e da área administrativa
├── pages/        uma página por rota
├── services/     busca e salvamento dos dados
├── types/        tipos do TypeScript
└── utils/        funções de apoio, como formatação de datas e telefones
```

## 🤝 Como Contribuir

### Branches

- Toda tarefa começa a partir da `develop`, que é a branch principal
- Nunca faça commit direto na `develop`: crie uma branch para a sua tarefa
- Use `feature/` para funcionalidades novas e `fix/` para correções

```bash
git switch develop
git pull
git switch -c feature/nome-da-tarefa
```

### Commits

Usamos o padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/), com a mensagem em português:

| Prefixo     | Quando usar                                 | Exemplo                                    |
| ----------- | ------------------------------------------- | ------------------------------------------ |
| `feat:`     | funcionalidade nova                         | `feat: cria página de entidades`           |
| `fix:`      | correção de erro                            | `fix: corrige link do Instagram`           |
| `refactor:` | mudança no código sem mudar o comportamento | `refactor: separa o card em um componente` |
| `style:`    | mudança só visual                           | `style: ajusta espaçamento do rodapé`      |
| `docs:`     | documentação                                | `docs: atualiza o README`                  |

### Antes de abrir o PR

Rode os três comandos abaixo e corrija o que aparecer:

```bash
npm run lint
npm run format:check
npm run build
```

### Abrindo o PR

- Aponte o PR para a `develop`
- Coloque `Closes #número` com o número da issue, para ela fechar sozinha quando o PR for aceito
- Se possível, siga o modelo de descrição dos outros PRs:
  - **O que foi feito**: o resumo da mudança
  - **Decisões**: por que foi feito desse jeito
  - **Observações**: o que ficou de fora ou precisa de atenção
  - **Testes**: prints ou gravação de tela mostrando a mudança

### Combinados do código

- **Traduções**: todo texto que aparece no site fica em `src/i18n/locales/pt.json` e `en.json`, nunca escrito direto no componente
- **Acessibilidade**: imagens com `alt`, botões e links com texto claro, contraste de cores adequado e navegação funcionando pelo teclado

## 📄 Licença

Este projeto está sob a licença [MIT](LICENSE).
