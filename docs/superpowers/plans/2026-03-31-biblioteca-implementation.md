# BiblioTech — Plano de Implementacao

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar um sistema web de gerenciamento de biblioteca com CRUD de livros, utilizando padroes GRASP (Information Expert, Controller) e GoF (Strategy, Singleton).

**Architecture:** Next.js App Router com API Routes serve como monolito fullstack. Camada de servico (BookService) orquestra logica, repositorio (BookRepository) acessa dados via Prisma/SQLite. Busca filtrada usa padrao Strategy.

**Tech Stack:** Next.js 14, React, TypeScript, Tailwind CSS, Prisma, SQLite

---

## File Structure

### Files to create:

| File | Responsibility |
|------|---------------|
| `package.json` | Dependencias do projeto |
| `tsconfig.json` | Configuracao TypeScript |
| `tailwind.config.ts` | Configuracao Tailwind |
| `postcss.config.mjs` | PostCSS para Tailwind |
| `prisma/schema.prisma` | Schema do banco (modelo Livro) |
| `src/lib/prisma.ts` | Singleton do PrismaClient (GoF) |
| `src/types/Book.ts` | Interface TypeScript do Livro |
| `src/repositories/BookRepository.ts` | Acesso a dados (GRASP Information Expert) |
| `src/strategies/SearchStrategy.ts` | Interface Strategy (GoF) |
| `src/strategies/SearchByTitle.ts` | Busca por titulo |
| `src/strategies/SearchByAuthor.ts` | Busca por autor |
| `src/strategies/SearchByGenre.ts` | Busca por genero |
| `src/services/BookService.ts` | Logica de negocio (GRASP Controller) |
| `src/app/layout.tsx` | Layout global com Tailwind |
| `src/app/page.tsx` | Pagina raiz — redireciona para /livros |
| `src/app/globals.css` | CSS global com imports Tailwind |
| `src/app/api/livros/route.ts` | API: GET (listar) e POST (criar) |
| `src/app/api/livros/[id]/route.ts` | API: GET (detalhe), PUT (editar), DELETE |
| `src/app/livros/page.tsx` | Pagina de listagem |
| `src/app/livros/novo/page.tsx` | Pagina de cadastro |
| `src/app/livros/[id]/editar/page.tsx` | Pagina de edicao |

---

## Task 1: Scaffold do Projeto Next.js

**Files:**
- Create: `package.json`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.mjs`, `next.config.ts`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`

- [ ] **Step 1: Criar projeto Next.js com TypeScript e Tailwind**

```bash
cd /Users/igoraraujo/Documents/Unifor/arquiterura_software/projeto_1
npx create-next-app@14 . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
```

Quando perguntar se quer usar o diretorio atual (nao vazio), confirmar com Yes.

- [ ] **Step 2: Verificar que o projeto roda**

```bash
npm run dev
```

Expected: servidor sobe em http://localhost:3000 sem erros.

- [ ] **Step 3: Limpar page.tsx padrao**

Substituir `src/app/page.tsx` por:

```tsx
import { redirect } from "next/navigation";

export default function Home() {
  redirect("/livros");
}
```

- [ ] **Step 4: Commit**

```bash
git init
git add .
git commit -m "chore: scaffold projeto Next.js com TypeScript e Tailwind"
```

---

## Task 2: Prisma + Schema do Banco

**Files:**
- Create: `prisma/schema.prisma`, `src/lib/prisma.ts`, `src/types/Book.ts`

- [ ] **Step 1: Instalar Prisma**

```bash
npm install prisma --save-dev
npm install @prisma/client
npx prisma init --datasource-provider sqlite
```

- [ ] **Step 2: Definir schema do Livro em `prisma/schema.prisma`**

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = "file:./dev.db"
}

model Livro {
  id            Int      @id @default(autoincrement())
  titulo        String
  autor         String
  isbn          String   @unique
  editora       String
  anoPublicacao Int
  genero        String
  quantidade    Int
  criadoEm      DateTime @default(now())
  atualizadoEm  DateTime @updatedAt
}
```

- [ ] **Step 3: Rodar migration**

```bash
npx prisma migrate dev --name init
```

Expected: criacao da tabela Livro no SQLite, arquivo de migration gerado em `prisma/migrations/`.

- [ ] **Step 4: Criar Singleton do Prisma em `src/lib/prisma.ts`**

```ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
```

- [ ] **Step 5: Criar tipos em `src/types/Book.ts`**

```ts
export interface BookData {
  titulo: string;
  autor: string;
  isbn: string;
  editora: string;
  anoPublicacao: number;
  genero: string;
  quantidade: number;
}

export interface Book extends BookData {
  id: number;
  criadoEm: Date;
  atualizadoEm: Date;
}
```

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "feat: configurar Prisma com SQLite e modelo Livro"
```

---

## Task 3: BookRepository (Information Expert — GRASP)

**Files:**
- Create: `src/repositories/BookRepository.ts`

- [ ] **Step 1: Criar `src/repositories/BookRepository.ts`**

```ts
import { prisma } from "@/lib/prisma";
import { BookData } from "@/types/Book";

export class BookRepository {
  async findAll() {
    return prisma.livro.findMany({
      orderBy: { criadoEm: "desc" },
    });
  }

  async findById(id: number) {
    return prisma.livro.findUnique({ where: { id } });
  }

  async findByField(field: string, query: string) {
    return prisma.livro.findMany({
      where: {
        [field]: {
          contains: query,
        },
      },
      orderBy: { criadoEm: "desc" },
    });
  }

  async create(data: BookData) {
    return prisma.livro.create({ data });
  }

  async update(id: number, data: Partial<BookData>) {
    return prisma.livro.update({ where: { id }, data });
  }

  async delete(id: number) {
    return prisma.livro.delete({ where: { id } });
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add src/repositories/BookRepository.ts
git commit -m "feat: adicionar BookRepository (GRASP Information Expert)"
```

---

## Task 4: SearchStrategy (Strategy — GoF)

**Files:**
- Create: `src/strategies/SearchStrategy.ts`, `src/strategies/SearchByTitle.ts`, `src/strategies/SearchByAuthor.ts`, `src/strategies/SearchByGenre.ts`

- [ ] **Step 1: Criar interface em `src/strategies/SearchStrategy.ts`**

```ts
import { Livro } from "@prisma/client";

export interface SearchStrategy {
  search(query: string): Promise<Livro[]>;
}
```

- [ ] **Step 2: Criar `src/strategies/SearchByTitle.ts`**

```ts
import { BookRepository } from "@/repositories/BookRepository";
import { SearchStrategy } from "./SearchStrategy";
import { Livro } from "@prisma/client";

export class SearchByTitle implements SearchStrategy {
  private repository: BookRepository;

  constructor(repository: BookRepository) {
    this.repository = repository;
  }

  async search(query: string): Promise<Livro[]> {
    return this.repository.findByField("titulo", query);
  }
}
```

- [ ] **Step 3: Criar `src/strategies/SearchByAuthor.ts`**

```ts
import { BookRepository } from "@/repositories/BookRepository";
import { SearchStrategy } from "./SearchStrategy";
import { Livro } from "@prisma/client";

export class SearchByAuthor implements SearchStrategy {
  private repository: BookRepository;

  constructor(repository: BookRepository) {
    this.repository = repository;
  }

  async search(query: string): Promise<Livro[]> {
    return this.repository.findByField("autor", query);
  }
}
```

- [ ] **Step 4: Criar `src/strategies/SearchByGenre.ts`**

```ts
import { BookRepository } from "@/repositories/BookRepository";
import { SearchStrategy } from "./SearchStrategy";
import { Livro } from "@prisma/client";

export class SearchByGenre implements SearchStrategy {
  private repository: BookRepository;

  constructor(repository: BookRepository) {
    this.repository = repository;
  }

  async search(query: string): Promise<Livro[]> {
    return this.repository.findByField("genero", query);
  }
}
```

- [ ] **Step 5: Commit**

```bash
git add src/strategies/
git commit -m "feat: adicionar padrao Strategy para busca de livros (GoF Strategy)"
```

---

## Task 5: BookService (Controller — GRASP)

**Files:**
- Create: `src/services/BookService.ts`

- [ ] **Step 1: Criar `src/services/BookService.ts`**

```ts
import { BookRepository } from "@/repositories/BookRepository";
import { SearchStrategy } from "@/strategies/SearchStrategy";
import { SearchByTitle } from "@/strategies/SearchByTitle";
import { SearchByAuthor } from "@/strategies/SearchByAuthor";
import { SearchByGenre } from "@/strategies/SearchByGenre";
import { BookData } from "@/types/Book";

export class BookService {
  private repository: BookRepository;

  constructor() {
    this.repository = new BookRepository();
  }

  async listarTodos() {
    return this.repository.findAll();
  }

  async buscarPorId(id: number) {
    return this.repository.findById(id);
  }

  async buscar(query: string, tipo: string) {
    const strategies: Record<string, SearchStrategy> = {
      titulo: new SearchByTitle(this.repository),
      autor: new SearchByAuthor(this.repository),
      genero: new SearchByGenre(this.repository),
    };

    const strategy = strategies[tipo];
    if (!strategy) {
      return this.repository.findAll();
    }

    return strategy.search(query);
  }

  async cadastrar(data: BookData) {
    return this.repository.create(data);
  }

  async atualizar(id: number, data: Partial<BookData>) {
    return this.repository.update(id, data);
  }

  async excluir(id: number) {
    return this.repository.delete(id);
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add src/services/BookService.ts
git commit -m "feat: adicionar BookService (GRASP Controller)"
```

---

## Task 6: API Routes

**Files:**
- Create: `src/app/api/livros/route.ts`, `src/app/api/livros/[id]/route.ts`

- [ ] **Step 1: Criar `src/app/api/livros/route.ts`**

```ts
import { NextRequest, NextResponse } from "next/server";
import { BookService } from "@/services/BookService";

const service = new BookService();

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q");
  const tipo = searchParams.get("tipo");

  if (query && tipo) {
    const livros = await service.buscar(query, tipo);
    return NextResponse.json(livros);
  }

  const livros = await service.listarTodos();
  return NextResponse.json(livros);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const livro = await service.cadastrar(body);
  return NextResponse.json(livro, { status: 201 });
}
```

- [ ] **Step 2: Criar `src/app/api/livros/[id]/route.ts`**

```ts
import { NextRequest, NextResponse } from "next/server";
import { BookService } from "@/services/BookService";

const service = new BookService();

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const livro = await service.buscarPorId(Number(params.id));

  if (!livro) {
    return NextResponse.json(
      { error: "Livro nao encontrado" },
      { status: 404 }
    );
  }

  return NextResponse.json(livro);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await request.json();
  const livro = await service.atualizar(Number(params.id), body);
  return NextResponse.json(livro);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  await service.excluir(Number(params.id));
  return NextResponse.json({ message: "Livro excluido com sucesso" });
}
```

- [ ] **Step 3: Testar rotas manualmente**

```bash
# Criar um livro
curl -X POST http://localhost:3000/api/livros \
  -H "Content-Type: application/json" \
  -d '{"titulo":"Dom Casmurro","autor":"Machado de Assis","isbn":"978-85-359-0277-1","editora":"Cia das Letras","anoPublicacao":1899,"genero":"Romance","quantidade":5}'

# Listar todos
curl http://localhost:3000/api/livros

# Buscar por titulo
curl "http://localhost:3000/api/livros?q=Dom&tipo=titulo"
```

Expected: retorno JSON com os dados corretos.

- [ ] **Step 4: Commit**

```bash
git add src/app/api/
git commit -m "feat: adicionar API Routes para CRUD de livros"
```

---

## Task 7: Pagina de Listagem

**Files:**
- Create: `src/app/livros/page.tsx`

- [ ] **Step 1: Criar `src/app/livros/page.tsx`**

```tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Livro {
  id: number;
  titulo: string;
  autor: string;
  isbn: string;
  editora: string;
  anoPublicacao: number;
  genero: string;
  quantidade: number;
}

export default function LivrosPage() {
  const [livros, setLivros] = useState<Livro[]>([]);
  const [busca, setBusca] = useState("");
  const [tipoBusca, setTipoBusca] = useState("titulo");
  const [excluindo, setExcluindo] = useState<number | null>(null);
  const router = useRouter();

  async function carregarLivros() {
    const res = await fetch("/api/livros");
    const data = await res.json();
    setLivros(data);
  }

  async function buscarLivros() {
    if (!busca.trim()) {
      carregarLivros();
      return;
    }
    const res = await fetch(
      `/api/livros?q=${encodeURIComponent(busca)}&tipo=${tipoBusca}`
    );
    const data = await res.json();
    setLivros(data);
  }

  async function confirmarExclusao(id: number) {
    await fetch(`/api/livros/${id}`, { method: "DELETE" });
    setExcluindo(null);
    carregarLivros();
  }

  useEffect(() => {
    carregarLivros();
  }, []);

  const livroExcluindo = livros.find((l) => l.id === excluindo);

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="bg-white rounded-xl shadow p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            Livros Cadastrados
          </h1>
          <Link
            href="/livros/novo"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
          >
            + Novo Livro
          </Link>
        </div>

        <div className="flex gap-3 mb-6">
          <input
            type="text"
            placeholder="Buscar livros..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && buscarLivros()}
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm"
          />
          <select
            value={tipoBusca}
            onChange={(e) => setTipoBusca(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value="titulo">Titulo</option>
            <option value="autor">Autor</option>
            <option value="genero">Genero</option>
          </select>
          <button
            onClick={buscarLivros}
            className="bg-gray-100 border border-gray-300 px-4 py-2 rounded-lg text-sm hover:bg-gray-200"
          >
            Buscar
          </button>
        </div>

        {livros.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            Nenhum livro cadastrado.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-gray-500 uppercase text-xs">
                <th className="pb-3 font-medium">Titulo</th>
                <th className="pb-3 font-medium">Autor</th>
                <th className="pb-3 font-medium">ISBN</th>
                <th className="pb-3 font-medium">Editora</th>
                <th className="pb-3 font-medium">Ano</th>
                <th className="pb-3 font-medium">Genero</th>
                <th className="pb-3 font-medium">Qtd</th>
                <th className="pb-3 font-medium text-right">Acoes</th>
              </tr>
            </thead>
            <tbody>
              {livros.map((livro) => (
                <tr
                  key={livro.id}
                  className="border-b border-gray-100 hover:bg-gray-50"
                >
                  <td className="py-3 font-medium text-gray-800">
                    {livro.titulo}
                  </td>
                  <td className="py-3 text-gray-600">{livro.autor}</td>
                  <td className="py-3 text-gray-500 font-mono text-xs">
                    {livro.isbn}
                  </td>
                  <td className="py-3 text-gray-600">{livro.editora}</td>
                  <td className="py-3 text-gray-600">{livro.anoPublicacao}</td>
                  <td className="py-3">
                    <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full text-xs">
                      {livro.genero}
                    </span>
                  </td>
                  <td className="py-3 text-gray-600">{livro.quantidade}</td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() =>
                        router.push(`/livros/${livro.id}/editar`)
                      }
                      className="text-blue-600 hover:text-blue-800 mr-3 text-xs font-medium"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => setExcluindo(livro.id)}
                      className="text-red-600 hover:text-red-800 text-xs font-medium"
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="mt-4 text-sm text-gray-500">
          Exibindo {livros.length} livro(s)
        </div>
      </div>

      {excluindo && livroExcluindo && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-bold text-gray-800 mb-2">
              Confirmar Exclusao
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              Tem certeza que deseja excluir o livro{" "}
              <strong>&quot;{livroExcluindo.titulo}&quot;</strong>?
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setExcluindo(null)}
                className="bg-gray-100 border border-gray-300 px-4 py-2 rounded-lg text-sm"
              >
                Cancelar
              </button>
              <button
                onClick={() => confirmarExclusao(excluindo)}
                className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Verificar que a listagem carrega**

Abrir http://localhost:3000/livros — deve mostrar "Nenhum livro cadastrado."

- [ ] **Step 3: Commit**

```bash
git add src/app/livros/page.tsx
git commit -m "feat: adicionar pagina de listagem de livros"
```

---

## Task 8: Pagina de Cadastro

**Files:**
- Create: `src/app/livros/novo/page.tsx`

- [ ] **Step 1: Criar `src/app/livros/novo/page.tsx`**

```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function NovoLivroPage() {
  const router = useRouter();
  const [salvando, setSalvando] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSalvando(true);

    const formData = new FormData(e.currentTarget);
    const dados = {
      titulo: formData.get("titulo") as string,
      autor: formData.get("autor") as string,
      isbn: formData.get("isbn") as string,
      editora: formData.get("editora") as string,
      anoPublicacao: Number(formData.get("anoPublicacao")),
      genero: formData.get("genero") as string,
      quantidade: Number(formData.get("quantidade")),
    };

    const res = await fetch("/api/livros", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    });

    if (res.ok) {
      router.push("/livros");
    } else {
      setSalvando(false);
      alert("Erro ao cadastrar livro. Verifique os dados.");
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <div className="bg-white rounded-xl shadow p-6">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/livros" className="text-gray-400 hover:text-gray-600">
            ← Voltar
          </Link>
          <h1 className="text-2xl font-bold text-gray-800">Novo Livro</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Titulo *
            </label>
            <input
              name="titulo"
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              placeholder="Ex: Dom Casmurro"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Autor *
            </label>
            <input
              name="autor"
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              placeholder="Ex: Machado de Assis"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ISBN *
              </label>
              <input
                name="isbn"
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                placeholder="978-85-359-0277-1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Editora *
              </label>
              <input
                name="editora"
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                placeholder="Ex: Cia das Letras"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ano *
              </label>
              <input
                name="anoPublicacao"
                type="number"
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                placeholder="1899"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Genero *
              </label>
              <input
                name="genero"
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                placeholder="Ex: Romance"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Quantidade *
              </label>
              <input
                name="quantidade"
                type="number"
                required
                defaultValue={1}
                min={0}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={salvando}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              {salvando ? "Salvando..." : "Salvar"}
            </button>
            <Link
              href="/livros"
              className="bg-gray-100 text-gray-700 border border-gray-300 px-6 py-2 rounded-lg text-sm"
            >
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Testar cadastro**

Abrir http://localhost:3000/livros/novo, preencher os campos e salvar. Deve redirecionar para /livros com o livro na tabela.

- [ ] **Step 3: Commit**

```bash
git add src/app/livros/novo/
git commit -m "feat: adicionar pagina de cadastro de livros"
```

---

## Task 9: Pagina de Edicao

**Files:**
- Create: `src/app/livros/[id]/editar/page.tsx`

- [ ] **Step 1: Criar `src/app/livros/[id]/editar/page.tsx`**

```tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";

interface Livro {
  id: number;
  titulo: string;
  autor: string;
  isbn: string;
  editora: string;
  anoPublicacao: number;
  genero: string;
  quantidade: number;
}

export default function EditarLivroPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [livro, setLivro] = useState<Livro | null>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    fetch(`/api/livros/${id}`)
      .then((res) => res.json())
      .then((data) => setLivro(data));
  }, [id]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSalvando(true);

    const formData = new FormData(e.currentTarget);
    const dados = {
      titulo: formData.get("titulo") as string,
      autor: formData.get("autor") as string,
      isbn: formData.get("isbn") as string,
      editora: formData.get("editora") as string,
      anoPublicacao: Number(formData.get("anoPublicacao")),
      genero: formData.get("genero") as string,
      quantidade: Number(formData.get("quantidade")),
    };

    const res = await fetch(`/api/livros/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    });

    if (res.ok) {
      router.push("/livros");
    } else {
      setSalvando(false);
      alert("Erro ao atualizar livro.");
    }
  }

  if (!livro) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-8">
        <p className="text-gray-500">Carregando...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <div className="bg-white rounded-xl shadow p-6">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/livros" className="text-gray-400 hover:text-gray-600">
            ← Voltar
          </Link>
          <h1 className="text-2xl font-bold text-gray-800">Editar Livro</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Titulo *
            </label>
            <input
              name="titulo"
              required
              defaultValue={livro.titulo}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Autor *
            </label>
            <input
              name="autor"
              required
              defaultValue={livro.autor}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ISBN *
              </label>
              <input
                name="isbn"
                required
                defaultValue={livro.isbn}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Editora *
              </label>
              <input
                name="editora"
                required
                defaultValue={livro.editora}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ano *
              </label>
              <input
                name="anoPublicacao"
                type="number"
                required
                defaultValue={livro.anoPublicacao}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Genero *
              </label>
              <input
                name="genero"
                required
                defaultValue={livro.genero}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Quantidade *
              </label>
              <input
                name="quantidade"
                type="number"
                required
                defaultValue={livro.quantidade}
                min={0}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={salvando}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              {salvando ? "Atualizando..." : "Atualizar"}
            </button>
            <Link
              href="/livros"
              className="bg-gray-100 text-gray-700 border border-gray-300 px-6 py-2 rounded-lg text-sm"
            >
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Testar edicao**

Na listagem, clicar "Editar" em um livro cadastrado. O formulario deve abrir preenchido. Alterar um campo e salvar. Deve redirecionar para a listagem com os dados atualizados.

- [ ] **Step 3: Commit**

```bash
git add src/app/livros/\[id\]/
git commit -m "feat: adicionar pagina de edicao de livros"
```

---

## Task 10: Layout Global e Ajustes Finais

**Files:**
- Modify: `src/app/layout.tsx`, `src/app/globals.css`

- [ ] **Step 1: Atualizar `src/app/layout.tsx`**

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BiblioTech — Gerenciamento de Biblioteca",
  description: "Sistema de gerenciamento de acervo de biblioteca",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="bg-gray-100 min-h-screen">
        <header className="bg-white shadow">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <a href="/livros" className="flex items-center gap-3">
              <svg
                className="w-8 h-8 text-blue-600"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <h1 className="text-xl font-bold text-gray-800">BiblioTech</h1>
            </a>
            <span className="text-sm text-gray-500">
              Sistema de Gerenciamento de Biblioteca
            </span>
          </div>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Garantir globals.css com Tailwind**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 3: Testar fluxo completo**

1. Abrir http://localhost:3000 — redireciona para /livros
2. Clicar "Novo Livro" — formulario de cadastro
3. Preencher e salvar — livro aparece na tabela
4. Clicar "Editar" — formulario preenchido
5. Alterar e salvar — dado atualizado na tabela
6. Clicar "Excluir" — modal de confirmacao
7. Confirmar — livro removido da tabela
8. Buscar por titulo/autor/genero — filtra corretamente

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: layout global e ajustes finais do sistema"
```

---

## Task 11: README e .gitignore

**Files:**
- Create: `README.md`, `.gitignore`

- [ ] **Step 1: Criar `.gitignore`**

```
node_modules/
.next/
prisma/dev.db
prisma/dev.db-journal
.env
```

- [ ] **Step 2: Criar `README.md`**

```markdown
# BiblioTech — Sistema de Gerenciamento de Biblioteca

Sistema web para gerenciamento de acervo de uma biblioteca.
Projeto da disciplina de Projeto e Arquitetura de Sistemas — Unifor 2026.1.

## Como rodar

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

## Padroes de Projeto Utilizados

### GRASP
- **Information Expert**: BookRepository — concentra o acesso a dados
- **Controller**: BookService — orquestra a logica de negocio

### GoF
- **Strategy**: SearchByTitle, SearchByAuthor, SearchByGenre — estrategias de busca intercambiaveis
- **Singleton**: instancia unica do PrismaClient compartilhada na aplicacao
```

- [ ] **Step 3: Commit**

```bash
git add README.md .gitignore
git commit -m "docs: adicionar README e .gitignore"
```
