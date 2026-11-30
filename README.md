# Gestor Financeiro Pessoal

Aplicação para controle financeiro pessoal feita em Angular, consumindo uma API REST em Node.js com MongoDB.

## Tecnologias

- Angular
- Node.js + Express
- MongoDB Atlas + Mongoose

## Funcionalidades

- Cadastrar, editar e excluir receitas e despesas
- Lista com cor por categoria e filtro por categoria
- Total de entradas, total de saídas e saldo
- Gráfico de pizza das despesas por categoria

## Como rodar

Instalar as dependências:

```
npm install
cd api && npm install
cd ../web && npm install
```

Criar o arquivo `api/.env` (tem um exemplo em `api/.env.example`):

```
MONGODB_URI=string de conexão do MongoDB
PORT=3000
```

Na pasta raiz do projeto:

```
npm start
```

A API roda em http://localhost:3000 e o front em http://localhost:4200.

## Rotas da API

| Método | Rota | Descrição |
|---|---|---|
| GET | /movimentacoes | Lista as movimentações |
| GET | /movimentacoes/:id | Busca uma movimentação |
| POST | /movimentacoes | Cria uma movimentação |
| PUT | /movimentacoes/:id | Edita uma movimentação |
| DELETE | /movimentacoes/:id | Exclui uma movimentação |
