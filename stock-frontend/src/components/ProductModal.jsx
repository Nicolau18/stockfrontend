import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export default function ProductModal({ isOpen, onClose, onSave, productToEdit }) {
  // Estado para controlar os campos do formulário
  const [formData, setFormData] = useState({
    sku: '',
    nome: '',
    categoria: '',
    preco: '',
    stock: ''
  });

  // Se houver um produto para editar, preenche o formulário automaticamente
  useEffect(() => {
    if (productToEdit) {
      setFormData(productToEdit);
    } else {
      // Se for um produto novo, limpa o formulário
      setFormData({ sku: '', nome: '', categoria: '', preco: '', stock: '' });
    }
  }, [productToEdit, isOpen]);

  // Se o modal não estiver aberto, não renderiza nada
  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData); // Envia os dados de volta para a página principal
    onClose();        // Fecha o modal
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Cabeçalho do Modal */}
        <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-slate-50">
          <h2 className="text-lg font-bold text-slate-800">
            {productToEdit ? 'Editar Produto' : 'Adicionar Novo Produto'}
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-slate-200 text-slate-500 rounded-lg transition">
            <X size={20} />
          </button>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wider">Código SKU</label>
              <input 
                type="text" 
                required
                disabled={!!productToEdit} // Não permite mudar o SKU na edição
                value={formData.sku}
                onChange={(e) => setFormData({...formData, sku: e.target.value.toUpperCase()})}
                placeholder="PROD-000" 
                className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white disabled:bg-slate-100 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wider">Categoria</label>
              <input 
                type="text" 
                required
                value={formData.categoria}
                onChange={(e) => setFormData({...formData, categoria: e.target.value})}
                placeholder="Ex: Periféricos" 
                className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wider">Nome do Produto</label>
            <input 
              type="text" 
              required
              value={formData.nome}
              onChange={(e) => setFormData({...formData, nome: e.target.value})}
              placeholder="Ex: Rato Sem Fios Pro" 
              className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wider">Preço (€)</label>
              <input 
                type="text" 
                required
                value={formData.preco}
                onChange={(e) => setFormData({...formData, preco: e.target.value})}
                placeholder="0.00" 
                className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wider">Stock Inicial</label>
              <input 
                type="number" 
                required
                disabled={!!productToEdit} // No stock, idealmente controlamos pelas movimentações
                value={formData.stock}
                onChange={(e) => setFormData({...formData, stock: parseInt(e.target.value) || 0})}
                placeholder="0" 
                className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white disabled:bg-slate-100 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 mt-4">
            <button 
              type="button" 
              onClick={onClose} 
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition"
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition shadow-sm"
            >
              {productToEdit ? 'Gravar Alterações' : 'Adicionar Produto'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}