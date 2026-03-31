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
            &larr; Voltar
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
