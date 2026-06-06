import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { FileText, Plus, Upload, Calendar, Eye, Download, X } from 'lucide-react';

export default function Invoices() {
  const [faturas, setFaturas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  // Estado para controlar a visualização da Fatura no Modal
  const [selectedPdfUrl, setSelectedPdfUrl] = useState(null);

  // Estados do Formulário
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [customerNif, setCustomerNif] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [emissionDate, setEmissionDate] = useState('');
  const [pdfFile, setPdfFile] = useState(null);

  const BASE_STORAGE_URL = 'http://127.0.0.1:8004/storage/';

  const carregarFaturas = async () => {
    try {
      setLoading(true);
      const response = await api.get('/invoices');
      setFaturas(response.data);
    } catch (error) {
      console.error("Erro ao carregar faturas:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarFaturas();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('invoice_number', invoiceNumber);
    formData.append('customer_nif', customerNif);
    formData.append('customer_name', customerName);
    formData.append('total_amount', totalAmount);
    formData.append('emission_date', emissionDate);
    if (pdfFile) {
      formData.append('pdf', pdfFile);
    }

    try {
      await api.post('/invoices', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      alert("Fatura arquivada com sucesso!");
      setInvoiceNumber('');
      setCustomerNif('');
      setCustomerName('');
      setTotalAmount('');
      setEmissionDate('');
      setPdfFile(null);
      setShowForm(false);
      carregarFaturas();
    } catch (error) {
      console.error(error);
      alert("Erro ao arquivar fatura. Verifica se o número já existe.");
    }
  };

  // Função para forçar o download direto do ficheiro PDF
  const handleDownload = async (pdfPath, filename) => {
    try {
      const response = await fetch(`${BASE_STORAGE_URL}${pdfPath}`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename.replace(/[^a-zA-Z0-9]/g, '_') + '.pdf');
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (error) {
      console.error("Erro ao descarregar ficheiro:", error);
      alert("Não foi possível transferir o ficheiro.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 pl-64">
      <Sidebar />
      
      <main className="p-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Faturas Emitidas AGT</h1>
            <p className="text-slate-500 text-sm">Arquivo digital e controlo de faturas emitidas externamente.</p>
          </div>
          
          <button 
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition shadow-sm"
          >
            <Plus size={20} /> {showForm ? "Fechar Formulário" : "Arquivar Fatura"}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8">
          {/* FORMULÁRIO DE UPLOAD */}
          {showForm && (
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm max-w-2xl">
              <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Upload size={18} className="text-blue-600" /> Registar Fatura de Arquivo
              </h2>
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Número do Documento</label>
                  <input type="text" required placeholder="Ex: FT AGT2026/001" value={invoiceNumber} onChange={e => setInvoiceNumber(e.target.value)} className="w-full p-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Data de Emissão</label>
                  <input type="date" required value={emissionDate} onChange={e => setEmissionDate(e.target.value)} className="w-full p-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">NIF do Cliente</label>
                  <input type="text" required placeholder="Ex: 5000123456" value={customerNif} onChange={e => setCustomerNif(e.target.value)} className="w-full p-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Cliente</label>
                  <input type="text" required placeholder="Ex: Comercial S.A." value={customerName} onChange={e => setCustomerName(e.target.value)} className="w-full p-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Valor Total (AKZ)</label>
                  <input type="number" step="0.01" required placeholder="Ex: 150000" value={totalAmount} onChange={e => setTotalAmount(e.target.value)} className="w-full p-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Anexar Fatura PDF</label>
                  <input type="file" accept=".pdf" onChange={e => { if(e.target.files.length > 0) setPdfFile(e.target.files[0]) }} className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                </div>
                <div className="md:col-span-2">
                  <button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white p-3 rounded-lg font-medium transition">
                    Salvar no Arquivo Digital
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* LISTA DE FATURAS */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Calendar size={18} className="text-blue-600" /> Histórico de Faturas Guardadas
            </h2>
            <div className="overflow-hidden rounded-lg border border-slate-100">
              {loading ? (
                <div className="p-6 text-center text-slate-500">A carregar arquivo...</div>
              ) : faturas.length === 0 ? (
                <div className="p-6 text-center text-slate-500">Nenhuma fatura arquivada até ao momento.</div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 text-slate-600 text-xs font-semibold uppercase">
                    <tr>
                      <th className="p-3">Data Emissão</th>
                      <th className="p-3">Nº Documento</th>
                      <th className="p-3">Cliente</th>
                      <th className="p-3">NIF</th>
                      <th className="p-3">Total</th>
                      <th className="p-3 text-center">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                    {faturas.map((f) => (
                      <tr key={f.id} className="hover:bg-slate-50 transition">
                        <td className="p-3 text-slate-500">{new Date(f.emission_date).toLocaleDateString('pt-PT')}</td>
                        <td className="p-3 font-mono font-semibold text-slate-900">{f.invoice_number}</td>
                        <td className="p-3 font-medium">{f.customer_name}</td>
                        <td className="p-3 font-mono text-xs">{f.customer_nif}</td>
                        <td className="p-3 font-semibold text-slate-900">{parseFloat(f.total_amount).toLocaleString('pt-PT', { minimumFractionDigits: 2 })} Kz</td>
                        <td className="p-3 text-center flex justify-center gap-2">
                          {f.pdf_path ? (
                            <>
                              {/* Botão Ver Fatura (Modal Interno) */}
                              <button
                                onClick={() => setSelectedPdfUrl(`${BASE_STORAGE_URL}${f.pdf_path}`)}
                                className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1.5 rounded-md text-xs font-medium transition"
                                title="Visualizar Fatura"
                              >
                                <Eye size={14} /> Ver
                              </button>
                              
                              {/* Botão Baixar Fatura */}
                              <button
                                onClick={() => handleDownload(f.pdf_path, f.invoice_number)}
                                className="flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-600 px-2.5 py-1.5 rounded-md text-xs font-medium transition"
                                title="Baixar PDF"
                              >
                                <Download size={14} /> Baixar
                              </button>
                            </>
                          ) : (
                            <span className="text-xs text-slate-400 py-1.5">Sem ficheiro</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* MODAL DE VISUALIZAÇÃO DO PDF */}
      {selectedPdfUrl && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-4 bg-slate-900 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <FileText size={20} className="text-blue-400" />
                <span className="font-semibold">Visualizador Digital de Faturas</span>
              </div>
              <button 
                onClick={() => setSelectedPdfUrl(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 bg-slate-100">
              <iframe 
                src={selectedPdfUrl} 
                title="Visualizador de Fatura AGT" 
                className="w-full h-full border-none"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}