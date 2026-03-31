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
