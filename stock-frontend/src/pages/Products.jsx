import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import ProductModal from '../components/ProductModal';
import api from '../services/api'; // Importa a nossa configuração da API
import { Plus, Search, Edit2, Trash2, Download } from 'lucide-react';

export default function Products() {
  const [produtos, setProdutos] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // 1. CARREGAR PRODUTOS DA API (Equivalente ao GET do Postman)
  const carregarProdutos = async () => {
    try {
      setLoading(true);
      const response = await api.get('/products');
      setProdutos(response.data);
    } catch (error) {
      console.error("Erro ao carregar produtos:", error);
      alert("Não foi possível conectar à API do Laravel.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarProdutos();
  }, []);

  const handleAddClick = () => {
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (produto) => {
    setSelectedProduct(produto);
    setIsModalOpen(true);
  };

  // 2. SALVAR OU ATUALIZAR PRODUTO NA BASE DE DADOS REAL
  const handleSaveProduct = async (formData) => {
    try {
      if (formData.id) {
        // Modo Edição: PUT /api/products/{id}
        const response = await api.put(`/products/${formData.id}`, {
          name: formData.nome || formData.name, 
          category: formData.categoria || formData.category,
          price: parseFloat(formData.preco || formData.price)
        });
        
        setProdutos(produtos.map(p => p.id === formData.id ? response.data : p));
      } else {
        // Modo Criação: POST /api/products
        const response = await api.post('/products', {
          sku: formData.sku,
          name: formData.nome,
          category: formData.categoria,
          price: parseFloat(formData.preco),
          stock: parseInt(formData.stock) || 0
        });

        setProdutos([...produtos, response.data]);
      }
      carregarProdutos(); 
    } catch (error) {
      console.error("Erro ao salvar produto:", error);
      alert("Erro ao salvar. Verifica se o SKU já existe!");
    }
  };

  // 3. ELIMINAR PRODUTO DA BASE DE DADOS
  const handleEliminar = async (id) => {
    if (window.confirm("Tens a certeza que desejas eliminar este produto permanentemente do banco de dados?")) {
      try {
        await api.delete(`/products/${id}`);
        setProdutos(produtos.filter(p => p.id !== id));
      } catch (error) {
        console.error("Erro ao eliminar produto:", error);
        alert("Não foi possível eliminar o produto.");
      }
    }
  };

  // 4. FUNÇÃO PARA EXPORTAR OS PRODUTOS EM FORMATO EXCEL/CSV
  const exportarProdutosCSV = () => {
    if (produtos.length === 0) {
      alert("Não existem produtos no catálogo para exportar.");
      return;
    }

    // Definir os cabeçalhos das colunas
    const cabecalho = ["SKU", "Nome do Produto", "Categoria", "Preço (AKZ)", "Stock Atual\n"];

    // Mapear cada produto para uma linha separada por vírgulas
    const linhas = produtos.map(p => {
      const sku = p.sku;
      const nome = p.name.replace(/,/g, '-'); // Evita quebra de colunas se houver vírgula no nome
      const categoria = p.category.replace(/,/g, '-');
      const preco = parseFloat(p.price).toFixed(2);
      const stock = p.stock;

      return `${sku},${nome},${categoria},${preco},${stock}\n`;
    });

    // Inserir a marcação \uFEFF para que o Excel processe acentuações corretamente
    const conteudoCSV = "\uFEFF" + cabecalho.join(",") + linhas.join("");

    // Criar o download virtual do ficheiro
    const blob = new Blob([conteudoCSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.setAttribute("href", url);
    link.setAttribute("download", `catalogo_produtos_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);

    link.click();
    document.body.removeChild(link);
  };

  // Filtragem local baseada na barra de pesquisa
  const produtosFiltrados = produtos.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-100 pl-64">
      <Sidebar />
      
      <main className="p-8">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Produtos</h1>
            <p className="text-slate-500 text-sm">Gere o catálogo de produtos integrado com o banco de dados Laravel.</p>
          </div>
          
          <div className="flex items-center gap-3">
            {/* NOVO BOTÃO DE EXPORTAR */}
            <button
              onClick={exportarProdutosCSV}
              className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-4 py-2 rounded-lg font-medium transition shadow-sm text-sm"
              title="Exportar para Excel"
            >
              <Download size={18} className="text-slate-500" /> Exportar Catálogo
            </button>

            <button 
              onClick={handleAddClick}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition shadow-sm text-sm"
            >
              <Plus size={20} /> Adicionar Produto
            </button>
          </div>
        </div>

        {/* Barra de Filtro */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 mb-6 flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Pesquisar por SKU, nome ou categoria..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
        </div>

        {/* Tabela com Verificação de Loading */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-slate-500 font-medium animate-pulse">
              A carregar produtos do banco de dados...
            </div>
          ) : produtosFiltrados.length === 0 ? (
            <div className="p-8 text-center text-slate-500 font-medium">
              {searchQuery ? "Nenhum produto corresponde à tua pesquisa." : "Nenhum produto cadastrado no sistema. Clica em 'Adicionar Produto'!"}
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm font-semibold">
                <tr>
                  <th className="p-4">SKU</th>
                  <th className="p-4">Nome</th>
                  <th className="p-4">Categoria</th>
                  <th className="p-4">Preço</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-sm">
                {produtosFiltrados.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition">
                    <td className="p-4 font-mono font-medium text-slate-500">{item.sku}</td>
                    <td className="p-4 font-medium text-slate-900">{item.name}</td>
                    <td className="p-4">{item.category}</td>
                    <td className="p-4 font-semibold text-slate-900">
                      {parseFloat(item.price).toLocaleString('pt-PT', { minimumFractionDigits: 2 })} Kz
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        item.stock <= 5 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                      }`}>
                        {item.stock} un.
                      </span>
                    </td>
                    <td className="p-4 flex justify-center gap-3">
                      <button 
                        onClick={() => handleEditClick(item)}
                        className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-blue-600 rounded transition"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleEliminar(item.id)}
                        className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-red-600 rounded transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>

      <ProductModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSaveProduct}
        productToEdit={selectedProduct}
      />
    </div>
  );
}