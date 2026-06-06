import React from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Package, ArrowLeftRight, FileSpreadsheet } from "lucide-react";

export default function Sidebar() {
  const location = useLocation();

  // Função simples para dar uma cor diferente ao botão da página onde estamos
  const isActive = (path) =>
    location.pathname === path
      ? "bg-blue-600 text-white"
      : "text-slate-300 hover:bg-slate-800 hover:text-white";

  return (
    <div className="w-64 h-screen bg-slate-900 text-white flex flex-col fixed left-0 top-0">
      <div className="p-5 text-xl font-bold border-b border-slate-800">
        📦 StockMaster
      </div>

      <nav className="flex-1 p-4 space-y-2">
        <Link
          to="/"
          className={`flex items-center gap-3 p-3 rounded-lg transition ${isActive(
            "/"
          )}`}
        >
          <LayoutDashboard size={20} /> Dashboard
        </Link>

        <Link
          to="/produtos"
          className={`flex items-center gap-3 p-3 rounded-lg transition ${isActive(
            "/produtos"
          )}`}
        >
          <Package size={20} /> Produtos
        </Link>

        <Link
          to="/movimentacoes"
          className={`flex items-center gap-3 p-3 rounded-lg transition ${isActive(
            "/movimentacoes"
          )}`}
        >
          <ArrowLeftRight size={20} /> Movimentações
        </Link>
         
        <Link 
          to="/faturas" 
          className={`flex items-center gap-3 p-3 rounded-lg transition ${isActive(
            "/faturas"
          )}`}
        >
          <FileSpreadsheet size={20} /> Faturas AGT
        </Link>
      </nav>

      <div className="p-4 border-t border-slate-800 text-sm text-slate-400 cursor-pointer hover:text-white">
        Terminar Sessão
      </div>
    </div>
  );
}