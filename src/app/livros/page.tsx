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
