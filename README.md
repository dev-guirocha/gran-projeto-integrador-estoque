FACULDADE GRAN (https://faculdade.grancursosonline.com.br/)
Projeto Disciplina Projeto Integrador

# Controle de Estoque — fullstack (Node.js + Express + SQLite + React)

Sistema de cadastro de **produtos**, **fornecedores** e da **associação** entre eles (relação N:N).

```
/
├── README.md
├── .gitignore
├── backend/    API REST — Express + SQLite (porta 3001) e o "Olá, Mundo!" da Etapa 1 (porta 3000)
└── frontend/   Interface React — Vite + react-router-dom (porta 5173)
```

## Pré-requisitos

- Node.js LTS (testado com Node 24) e npm
- Git

## Como rodar

### Backend

```bash
cd backend
npm install
npm start          # API em http://localhost:3001
```

O banco `backend/estoque.sqlite` é criado automaticamente na primeira execução, com as tabelas
`fornecedores`, `produtos` e `produto_fornecedor`. Para começar do zero, pare a API e apague esse arquivo.

Servidor da Etapa 1 (HTTP puro, sem Express):

```bash
cd backend
npm run hello      # http://localhost:3000 responde "Olá, Mundo!"
```

### Frontend

Com a API rodando, em outro terminal:

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
npm run build      # gera a versão de produção em frontend/dist
```

A URL da API fica em `frontend/src/api.js` (`http://localhost:3001`).

> **Por que Vite e não `create-react-app`?** O `create-react-app` foi descontinuado pela equipe do
> React em fevereiro de 2025 e não recebe mais atualizações. O projeto foi criado com
> `npm create vite@latest frontend -- --template react`, uma das alternativas indicadas na própria
> documentação do React. A estrutura do código (componentes em `src/`, `npm run build`) é a mesma.

### Publicação na nuvem (Render)

A API publicada roda no Render, configurado pelo `render.yaml` da raiz: instala as dependências
da pasta `backend/`, cria os dados de exemplo (`npm run seed`, só quando o banco está vazio) e sobe
o servidor na porta que o Render define. As 3 chamadas de teste entregues estão em
`chamadas-insomnia.txt`. No plano gratuito a API "dorme" sem uso: a primeira chamada pode levar
até um minuto, e o banco volta aos dados de exemplo quando o serviço reinicia.

O projeto também abre no StackBlitz
(https://stackblitz.com/github/dev-guirocha/gran-projeto-integrador-estoque), pelo `.stackblitzrc`
e pelo `package.json` da raiz. Lá a API só responde dentro do navegador que está com o projeto
aberto; clientes externos, como o Insomnia, não alcançam a URL de preview. Por isso a entrega usa
o Render.

O banco usa o [sql.js](https://github.com/sql-js/sql.js), que é o próprio SQLite compilado para
WebAssembly. O StackBlitz roda o Node dentro do navegador (WebContainers) e não carrega drivers
nativos em C++ como o `better-sqlite3`; com o sql.js, o mesmo código roda localmente e lá. O banco
continua sendo o arquivo `backend/estoque.sqlite`, gravado a cada alteração.

## Rotas da API

Base: `http://localhost:3001` · todas recebem e devolvem JSON.

### Fornecedores

| Método | Rota | Descrição |
|---|---|---|
| GET | `/fornecedores` | Lista todos os fornecedores |
| GET | `/fornecedores/:id` | Busca um fornecedor (404 se não existir) |
| POST | `/fornecedores` | Cadastra — 201 `"Fornecedor cadastrado com sucesso!"` |
| PUT | `/fornecedores/:id` | Atualiza |
| DELETE | `/fornecedores/:id` | Exclui (remove também as associações) |
| GET | `/fornecedores/:id/produtos` | Produtos associados ao fornecedor |

Campos obrigatórios: `nome_empresa`, `cnpj` (formato `00.000.000/0000-00`, único), `endereco`,
`telefone` (`(00) 0000-0000` ou `(00) 00000-0000`), `email`, `contato_principal`.

- CNPJ repetido → **409** `{"erro": "Fornecedor com esse CNPJ já está cadastrado!"}`
- Campo vazio ou inválido → **400** `{"erro": "Dados inválidos.", "erros": {"campo": "mensagem"}}`

### Produtos

| Método | Rota | Descrição |
|---|---|---|
| GET | `/produtos` | Lista todos os produtos |
| GET | `/produtos/:id` | Busca um produto (404 se não existir) |
| POST | `/produtos` | Cadastra — 201 `"Produto cadastrado com sucesso!"` |
| PUT | `/produtos/:id` | Atualiza |
| DELETE | `/produtos/:id` | Exclui (remove também as associações) |

Campos obrigatórios: `nome`, `descricao`, `categoria`. Opcionais: `codigo_barras` (8 a 14 dígitos,
único), `quantidade` (inteiro ≥ 0, padrão 0), `data_validade` (`AAAA-MM-DD`), `imagem` (URL ou
base64; o formulário aceita até 2 MB), `preco`.

- Código de barras repetido → **409** `{"erro": "Produto com este código de barras já está cadastrado!"}`
- Campo vazio ou inválido → **400** com `erros` por campo

### Associação produto ↔ fornecedor

| Método | Rota | Descrição |
|---|---|---|
| GET | `/produtos/:id/fornecedores` | Fornecedores associados ao produto |
| POST | `/produtos/:id/fornecedores` | Corpo `{"fornecedor_id": 1}` — 201 `"Fornecedor associado com sucesso ao produto!"` |
| DELETE | `/produtos/:id/fornecedores/:fornecedorId` | 200 `"Fornecedor desassociado com sucesso!"` |

- Associação repetida → **409** `{"erro": "Fornecedor já está associado a este produto!"}`
- Produto ou fornecedor inexistente → **404**

### Testando com o Insomnia

Importe `backend/insomnia.json` (Insomnia → *Import* → arquivo). A coleção tem uma requisição para
cada rota, em três pastas, e a variável `base_url` já aponta para `http://localhost:3001`.

## Telas do frontend

1. **Produtos** — formulário "Cadastro de Produto" (categoria Eletrônicos/Alimentos/Vestuário/Outro,
   com campo livre para "Outro"; upload de imagem com prévia), listagem com miniatura, editar e excluir.
2. **Fornecedores** — formulário "Cadastro de Fornecedor" com máscara de CNPJ e telefone, listagem,
   editar e excluir.
3. **Associação** — escolhe um produto, mostra nome, código de barras, descrição e miniatura;
   associa fornecedores pelo dropdown e lista os associados (Nome, CNPJ) com o botão "Desassociar".

As mensagens de sucesso e erro exibidas são exatamente as devolvidas pela API, e os erros de
validação aparecem ao lado de cada campo.

## Estrutura do backend

```
backend/
├── app.js                       Etapa 1 — "Olá, Mundo!" com o módulo http
├── insomnia.json                coleção de requisições
└── src/
    ├── server.js                Express, CORS, rotas, tratamento de erros
    ├── db/database.js           conexão SQLite e criação das tabelas
    ├── routes/                  fornecedores.js, produtos.js
    └── controllers/             fornecedor, produto, associação e validação
```
