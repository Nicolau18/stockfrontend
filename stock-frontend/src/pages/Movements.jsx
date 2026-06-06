import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { ArrowUpRight, ArrowDownLeft, Calendar, FileText, Download } from 'lucide-react';

export default function Movements() {
  const [produtos, setProdutos] = useState([]);
  const [historico, setHistorico] = useState([]);
  const [loading, setLoading] = useState(true);

  // Estados do Formulário
  const [productId, setProductId] = useState('');
  const [type, setType] = useState('entrada');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');

  // Carregar dados iniciais (Produtos e Histórico)
  const carregarDados = async () => {
    try {
      setLoading(true);
      const [resProdutos, resHistorico] = await Promise.all([
        api.get('/products'),
        api.get('/movements')
      ]);
      setProdutos(resProdutos.data);
      setHistorico(resHistorico.data);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarDados();
  }, []);

  // Submeter nova movimentação
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!productId || !quantity || !reason) {
      alert("Por favor, preenche todos os campos.");
      return;
    }

    try {
      await api.post('/movements', {
        product_id: parseInt(productId),
        type,
        quantity: parseInt(quantity),
        reason
      });

      // Limpa o formulário e recarrega os dados atualizados
      setProductId('');
      setQuantity('');
      setReason('');
      alert("Movimentação registada e stock atualizado com sucesso!");
      carregarDados();
    } catch (error) {
      console.error(error);
      const msgErro = error.response?.data?.message || "Erro ao registar movimentação.";
      alert(msgErro);
    }
  };

  // Função para converter o histórico e fazer o download automático em CSV (Excel)
  const exportarParaCSV = () => {
    if (historico.length === 0) {
      alert("Não há movimentações registadas para exportar.");
      return;
    }

    // 1. Definir o cabeçalho do ficheiro Excel
    const cabecalho = ["Data", "Produto", "Tipo", "Quantidade", "Motivo / Notas\n"];
    
    // 2. Mapear as linhas com os dados reais do array historico
    const linhas = historico.map(h => {
      const dataFormatted = new Date(h.created_at).toLocaleDateString('pt-PT');
      const nomeProduto = h.product ? h.product.name : 'Produto Removido';
      const tipo = h.type === 'entrada' ? 'Entrada' : 'Saida';
      const qtd = h.quantity;
      // Removemos pontos e vírgulas do texto do motivo para evitar corromper as colunas do CSV
      const motivo = h.reason.replace(/,/g, '-'); 

      return `${dataFormatted},${nomeProduto},${tipo},${qtd},${motivo}\n`;
    });

    // 3. Juntar cabeçalho e linhas. Inserimos o marcador \uFEFF para forçar o Excel a ler acentos em UTF-8
    const conteudoCSV = "\uFEFF" + cabecalho.join(",") + linhas.join("");
    
    // 4. Montar o arquivo fantasma e descarregar no sistema operacional
    const blob = new Blob([conteudoCSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    
    link.setAttribute("href", url);
    link.setAttribute("download", `relatorio_movimentacoes_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-100 pl-64">
      <Sidebar />
      
      <main className="p-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-800">Movimentações de Stock</h1>
          <p className="text-slate-500 text-sm">Gere fluxos de entrada/saída integrados com a base de dados.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* FORMULÁRIO */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-fit">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <FileText size={18} className="text-blue-600" /> Registar Fluxo
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Produto</label>
                <select 
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecione um produto...</option>
                  {produtos.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (Atual: {p.stock} un.)</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tipo de Operação</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setType('entrada')}
                    className={`flex items-center justify-center gap-2 p-3 border rounded-lg font-medium transition ${
                      type === 'entrada' ? 'bg-green-50 border-green-500 text-green-700' : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <ArrowDownLeft size={16}/> Entrada
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('saida')}
                    className={`flex items-center justify-center gap-2 p-3 border rounded-lg font-medium transition ${
                      type === 'saida' ? 'bg-red-50 border-red-500 text-red-700' : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <ArrowUpRight size={16}/> Saída
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Quantidade</label>
                <input 
                  type="number" 
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="Ex: 10" 
                  className="w-full p-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Motivo / Notas</label>
                <input 
                  type="text" 
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Ex: Compra de Fornecedor, Venda..." 
                  className="w-full p-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white p-3 rounded-lg font-medium transition mt-2">
                Confirmar Movimentação
              </button>
            </form>
          </div>

          {/* HISTÓRICO */}
          <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Calendar size={18} className="text-blue-600" /> Últimos Registos
              </h2>
              
              {/* Botão Exportar CSV */}
              <button
                onClick={exportarParaCSV}
                className="flex items-center justify-center gap-2 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-lg transition border border-blue-100"
              >
                <Download size={14} /> Exportar Histórico (Excel)
              </button>
            </div>
            
            <div className="overflow-hidden rounded-lg border border-slate-100">
              {loading ? (
                <div className="p-6 text-center text-slate-500">A carregar histórico...</div>
              ) : historico.length === 0 ? (
                <div className="p-6 text-center text-slate-500">Nenhuma movimentação registada.</div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 text-slate-600 text-xs font-semibold uppercase">
                    <tr>
                      <th className="p-3">Data</th>
                      <th className="p-3">Produto</th>
                      <th className="p-3">Tipo</th>
                      <th className="p-3">Qtd</th>
                      <th className="p-3">Motivo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                    {historico.map((h) => (
                      <tr key={h.id} className="hover:bg-slate-50 transition">
                        <td className="p-3 text-slate-500 font-mono text-xs">
                          {new Date(h.created_at).toLocaleDateString('pt-PT')}
                        </td>
                        <td className="p-3 font-medium text-slate-900">
                          {h.product ? h.product.name : 'Produto Removido'}
                        </td>
                        <td className="p-3">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold ${
                            h.type === 'entrada' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                          }`}>
                            {h.type === 'entrada' ? 'Entrada' : 'Saída'}
                          </span>
                        </td>
                        <td className="p-3 font-semibold">{h.quantity}</td>
                        <td className="p-3 text-slate-500">{h.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}