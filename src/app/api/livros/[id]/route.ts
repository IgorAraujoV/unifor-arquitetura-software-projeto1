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
