import { Livro } from "@/generated/prisma/client";

export interface SearchStrategy {
  search(query: string): Promise<Livro[]>;
}
