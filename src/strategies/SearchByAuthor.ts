import { BookRepository } from "@/repositories/BookRepository";
import { SearchStrategy } from "./SearchStrategy";
import { Livro } from "@/generated/prisma/client";

export class SearchByAuthor implements SearchStrategy {
  private repository: BookRepository;

  constructor(repository: BookRepository) {
    this.repository = repository;
  }

  async search(query: string): Promise<Livro[]> {
    return this.repository.findByField("autor", query);
  }
}
