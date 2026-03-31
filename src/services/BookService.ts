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
