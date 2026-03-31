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
            &larr; Voltar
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
