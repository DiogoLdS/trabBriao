# Delivery - Cardapio Digital

Projetao da disciplina (prof. Eduardo W. Briao) - IFRS Campus Rio Grande.

## Descricao

Aplicativo mobile de delivery de um restaurante. O cliente se cadastra, ve o cardapio separado por categorias,
monta o pedido, escolhe o endereco de entrega e acompanha o status do pedido. Enquanto o pedido esta
PENDENTE o cliente ainda pode mudar os itens, a observacao ou cancelar (excluir).

O problema que ele resolve: tirar os pedidos do telefone/WhatsApp e deixar tudo organizado num lugar so,
com o preco calculado pelo sistema e o restaurante (admin) controlando o andamento de cada pedido.

O administrador (usuario com `isAdmin = true`) tem uma aba "Admin" no app com CRUD de todas as tabelas:
usuarios (inclusive tornar/tirar admin), categorias, produtos, enderecos e pedidos (status, itens e exclusao).
Para criar um pedido para um cliente, o admin monta o pedido no Cardapio e escolhe o endereco desse cliente.

## Tecnologias (Opcao A)

**Backend**
- Node.js + Express
- Prisma (ORM) com PostgreSQL no Neon
- JWT (jsonwebtoken) para autenticacao e bcryptjs para guardar as senhas
- Middlewares `verificarToken` (rota privada) e `somenteAdmin` (rota de admin)

**Mobile**
- React Native com Expo
- React Navigation (stack + abas)
- axios para consumir a API
- Context API (`AuthContext`) para guardar o usuario logado
- AsyncStorage para manter o token salvo no aparelho

## Modelo das tabelas (DER)

O arquivo do PlantUML esta em [docs/der.puml](docs/der.puml) (da pra colar em planttext.com para ver o diagrama).

```mermaid
erDiagram
    USUARIO ||--o{ ENDERECO : possui
    USUARIO ||--o{ PEDIDO : faz
    ENDERECO ||--o{ PEDIDO : "entregue em"
    CATEGORIA ||--o{ PRODUTO : tem
    PEDIDO ||--|{ ITEM_PEDIDO : contem
    PRODUTO ||--o{ ITEM_PEDIDO : aparece

    USUARIO {
        int id PK
        string nome
        string email
        string senha
        boolean isAdmin
    }
    CATEGORIA {
        int id PK
        string nome
        string descricao
    }
    PRODUTO {
        int id PK
        int categoriaId FK
        string nome
        string descricao
        float preco
        boolean disponivel
    }
    ENDERECO {
        int id PK
        int usuarioId FK
        string rua
        string numero
        string bairro
        string complemento
    }
    PEDIDO {
        int id PK
        int usuarioId FK
        int enderecoId FK
        string status
        float total
        string observacao
        datetime createdAt
    }
    ITEM_PEDIDO {
        int pedidoId PK, FK
        int produtoId PK, FK
        int quantidade
        float precoUnitario
    }
```

Tabelas: usuario + 5 tabelas (categoria, produto, endereco, pedido e itemPedido, que e a tabela associativa).

**Relacionamentos 1:N**
- Categoria 1:N Produto (uma categoria tem varios produtos)
- Usuario 1:N Endereco (um usuario tem varios enderecos)
- Usuario 1:N Pedido (um usuario faz varios pedidos)
- Endereco 1:N Pedido (um endereco pode ser usado em varios pedidos)

**Relacionamento N:N**
- Pedido N:N Produto, pela tabela associativa `ItemPedido`. A chave primaria e composta (`pedidoId` + `produtoId`)
  e ela guarda tambem a `quantidade` e o `precoUnitario` (o preco do produto na hora da compra).

## Como rodar

Precisa ter o Node.js instalado e uma conta no [Neon](https://neon.tech) (banco Postgres gratuito).

### Backend

```bash
cd backend
npm install
```

Copie o arquivo `.env.example` para `.env` e coloque a URL de conexao do seu banco do Neon:

```
DATABASE_URL="postgresql://usuario:senha@host.neon.tech/neondb?sslmode=require"
JWT_SECRET="qualquer_texto_secreto"
PORT=3000
```

Crie as tabelas, gere o Prisma Client e coloque os dados de teste:

```bash
npx prisma migrate dev
npx prisma generate
npx prisma db seed
```

Inicie a API (fica em http://localhost:3000):

```bash
npm run dev
```

### App mobile

```bash
cd mobile
npm install
npx expo start
```

- No navegador do PC: aperte `w` no terminal do Expo.
- No celular: instale o app **Expo Go** e leia o QR code. O celular tem que estar na mesma rede wi-fi do PC.
  Antes, troque o IP em `mobile/src/services/api.js` (`IP_DO_PC`) pelo IP do seu computador (comando `ipconfig`).

### Usuarios de teste (criados pelo seed)

| Email | Senha | Tipo |
|---|---|---|
| admin@teste.com | 123456 | administrador |
| ana@teste.com | 123456 | cliente |
| pedro@teste.com | 123456 | cliente |

## Rotas da API

Todas, menos cadastro e login, precisam do header `Authorization: Bearer <token>`.

| Metodo | Rota | Quem pode |
|---|---|---|
| POST | /auth/cadastro, /auth/login | qualquer um |
| GET | /auth/me | logado |
| GET | /categorias, /produtos | logado |
| POST, PUT, DELETE | /categorias, /produtos | admin |
| GET, POST | /enderecos | logado (so os seus) |
| PUT, DELETE | /enderecos/:id | dono ou admin |
| GET | /enderecos/todos | admin |
| GET, POST | /pedidos | logado (so os seus) |
| GET, PUT, DELETE | /pedidos/:id | dono (se PENDENTE) ou admin |
| POST, PUT, DELETE | /pedidos/:id/itens | dono (se PENDENTE) ou admin |
| GET | /pedidos/todos | admin |
| PATCH | /pedidos/:id/status | admin |
| GET, POST, PUT, DELETE | /usuarios | admin |
| PATCH | /usuarios/:id/admin | admin (tornar/tirar admin) |

## Divisao de tarefas

| Integrante | Tarefas |
|---|---|
| Leandra | banco, schema.prisma, DER |
| Diogo | telas do app, navegacao |
| Roberta | rotas da API, painel admin |
