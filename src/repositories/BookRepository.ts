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
