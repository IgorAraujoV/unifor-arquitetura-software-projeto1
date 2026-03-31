import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: "BiblioTech - Gerenciamento de Biblioteca",
  description: "Sistema de gerenciamento de acervo de biblioteca",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={cn("font-sans", geist.variable)}>
      <body className="bg-gray-100 min-h-screen">
        <header className="bg-white shadow">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <a href="/livros" className="flex items-center gap-3">
              <svg
                className="w-8 h-8 text-blue-600"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <h1 className="text-xl font-bold text-gray-800">BiblioTech</h1>
            </a>
            <span className="text-sm text-gray-500">
              Sistema de Gerenciamento de Biblioteca
            </span>
          </div>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
