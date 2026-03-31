# BiblioTech - Sistema de Gerenciamento de Biblioteca

Sistema web para gerenciamento do acervo de uma biblioteca.
Projeto da disciplina de Projeto e Arquitetura de Sistemas - Unifor 2026.1.

## Como Rodar

1. Instalar dependencias:
```bash
npm install
```

2. Criar o banco de dados:
```bash
npx prisma migrate dev
```

3. Iniciar o servidor:
```bash
npm run dev
```

4. Acessar http://localhost:3000

## Tecnologias

- Next.js 14 (TypeScript)
- React
- Tailwind CSS
- Prisma + SQLite

## Estrutura do Projeto

```
src/
  app/                  # Paginas e API Routes (Next.js App Router)
  services/             # Camada de servico (BookService)
  repositories/         # Camada de acesso a dados (BookRepository)
  strategies/           # Padrao Strategy para buscas
  lib/                  # Utilitarios (Prisma Singleton)
  types/                # Interfaces TypeScript
```

## Padroes de Projeto Utilizados

### GRASP

- **Information Expert** (`src/repositories/BookRepository.ts`): concentra todo o acesso a dados de livros. E o modulo que possui a informacao necessaria para realizar operacoes no banco de dados.

- **Controller** (`src/services/BookService.ts`): coordena as operacoes do sistema, recebendo requisicoes das rotas HTTP e delegando ao repositorio. Separa a interface da logica de negocio.

### GoF

- **Strategy** (`src/strategies/`): define uma familia de algoritmos de busca (por titulo, autor e genero) intercambiaveis. Cada estrategia implementa a interface `SearchStrategy`, permitindo trocar o algoritmo de busca em tempo de execucao.

- **Singleton** (`src/lib/prisma.ts`): garante uma unica instancia do PrismaClient compartilhada em toda a aplicacao, evitando multiplas conexoes ao banco de dados.

## Funcionalidades

- Listagem de livros com busca filtrada (titulo, autor, genero)
- Cadastro de novos livros
- Edicao de livros existentes
- Exclusao com confirmacao
