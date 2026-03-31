# Design — Sistema de Gerenciamento de Biblioteca

## Visao Geral

Sistema web para gerenciar o acervo de uma biblioteca universitaria.
O cadastro principal e de **Livros**, com CRUD completo (Create, Read, Update, Delete).

Projeto individual para a disciplina de Projeto e Arquitetura de Sistemas (Unifor, 2026.1).

## Requisitos

- 1 cadastro com CRUD completo (individual)
- Minimo 2 padroes GRASP e 2 padroes GoF
- Codigo em repositorio GitHub
- Prints das telas do sistema
- Documento descritivo do sistema (1-3 paginas)

## Stack Tecnica

| Camada     | Tecnologia              |
|------------|-------------------------|
| Frontend   | Next.js 14 (App Router) + React |
| Estilo     | Tailwind CSS            |
| Backend    | API Routes do Next.js   |
| ORM        | Prisma                  |
| Banco      | SQLite                  |
| Linguagem  | TypeScript              |

Execucao unica: `npm run dev` sobe frontend e backend juntos.

## Entidade: Livro

| Campo           | Tipo     | Obrigatorio |
|-----------------|----------|-------------|
| id              | Int (PK) | auto        |
| titulo          | String   | sim         |
| autor           | String   | sim         |
| isbn            | String   | sim (unico) |
| editora         | String   | sim         |
| anoPublicacao   | Int      | sim         |
| genero          | String   | sim         |
| quantidade      | Int      | sim         |
| criadoEm        | DateTime | auto        |
| atualizadoEm    | DateTime | auto        |

## Padroes de Projeto

### GRASP

**1. Information Expert**
- Onde: `BookRepository` (`src/repositories/BookRepository.ts`)
- O que faz: concentra todo o acesso a dados de livros. E o modulo que "sabe" como buscar, criar, atualizar e deletar livros porque ele e quem tem acesso direto ao Prisma/banco.
- Justificativa: o principio diz que a responsabilidade deve ser atribuida a classe que possui a informacao necessaria. O repositorio e quem conhece a estrutura dos dados.

**2. Controller**
- Onde: `BookService` (`src/services/BookService.ts`)
- O que faz: recebe as chamadas vindas das API Routes, aplica regras de negocio (validacoes, escolha de estrategia de busca) e delega ao repositorio.
- Justificativa: o Controller GRASP diz que deve existir um objeto intermediario que coordena as operacoes do sistema, separando a interface (rotas HTTP) da logica de negocio.

### GoF

**1. Strategy**
- Onde: `src/strategies/`
- Interface: `SearchStrategy` define o contrato `search(query: string): Promise<Book[]>`
- Implementacoes concretas:
  - `SearchByTitle` — busca livros por titulo
  - `SearchByAuthor` — busca livros por autor
  - `SearchByGenre` — busca livros por genero
- O BookService recebe o tipo de busca pela query string e instancia a estrategia correta em tempo de execucao.
- Justificativa: permite trocar o algoritmo de busca sem alterar o codigo do service. Aberto para extensao, fechado para modificacao.

**2. Singleton**
- Onde: `src/lib/prisma.ts`
- O que faz: exporta uma unica instancia do PrismaClient, reutilizada em toda a aplicacao.
- Justificativa: evita criar multiplas conexoes ao banco de dados. E o padrao recomendado pelo proprio Prisma para aplicacoes Next.js.

## Arquitetura (Camadas)

```
Tela (React)
    |
    v
API Route (src/app/api/livros/)
    |
    v
BookService (Controller GRASP)
    |--- usa SearchStrategy (GoF Strategy) para buscas filtradas
    |
    v
BookRepository (Information Expert GRASP)
    |
    v
Prisma Client (Singleton GoF)
    |
    v
SQLite
```

## Estrutura de Pastas

```
src/
  app/
    page.tsx                      # Pagina inicial (redireciona ou mostra listagem)
    layout.tsx                    # Layout global
    livros/
      page.tsx                    # Lista de livros (com busca)
      novo/
        page.tsx                  # Formulario de cadastro
      [id]/
        editar/
          page.tsx                # Formulario de edicao
    api/
      livros/
        route.ts                  # GET (listar/buscar) e POST (criar)
        [id]/
          route.ts                # GET (detalhe), PUT (editar), DELETE (excluir)
  services/
    BookService.ts                # Controller — orquestra logica de negocio
  repositories/
    BookRepository.ts             # Information Expert — acesso a dados
  strategies/
    SearchStrategy.ts             # Interface do padrao Strategy
    SearchByTitle.ts              # Busca por titulo
    SearchByAuthor.ts             # Busca por autor
    SearchByGenre.ts              # Busca por genero
  lib/
    prisma.ts                     # Singleton do PrismaClient
  types/
    Book.ts                       # Tipos/interfaces TypeScript
prisma/
  schema.prisma                   # Schema do banco de dados
```

## Paginas e Funcionalidades

1. **Listagem** (`/livros`): tabela com todos os livros, campo de busca com filtro por titulo/autor/genero, botoes de editar e excluir em cada linha, botao de novo cadastro.
2. **Cadastro** (`/livros/novo`): formulario com todos os campos, validacao basica, redireciona para listagem apos salvar.
3. **Edicao** (`/livros/[id]/editar`): formulario preenchido com dados atuais, mesma estrutura do cadastro.
4. **Exclusao**: confirmacao via modal/dialog antes de deletar.

## Entregas

1. **Documento descritivo** (2.1): arquivo PDF/Word com descricao do sistema, funcionalidades, usuarios e explicacao dos padroes usados.
2. **Codigo no GitHub** (2.2): repositorio com README explicando como rodar.
3. **Prints das telas**: screenshots de cada operacao do CRUD.
