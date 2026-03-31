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
