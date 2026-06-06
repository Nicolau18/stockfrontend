import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { Package, AlertTriangle, DollarSign, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const [kpis, setKpis] = useState({
    total_stock: 0,
    inventory_value: 0,
    monthly_billing: 0,
    active_alerts: 0
  });
  const [loading, setLoading] = useState(true);

  // Função para carregar os KPIs reais da API
  const carregarDashboard = async () => {
    try {
      setLoading(true);
      const response = await api.get('/dashboard/kpis');
      setKpis(response.data);
    } catch (error) {
      console.error("Erro ao carregar os dados do dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarDashboard();
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 pl-64">
      <Sidebar />
      
      <main className="p-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-800">Dashboard</h1>
          <p className="text-slate-500 text-sm">Visão geral e indicadores financeiros do negócio em tempo real.</p>
        </div>
        
        {loading ? (
          <div className="p-8 text-center text-slate-500 font-medium animate-pulse bg-white rounded-xl border border-slate-200 shadow-sm">
            A calcular indicadores financeiros do armazém...
          </div>
        ) : (
          /* Grid de Cartões de Estatísticas - Atualizado para 4 Colunas */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* CARD 1: TOTAL EM STOCK */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Total em Stock</p>
                <h3 className="text-2xl font-bold text-slate-800 mt-1">
                  {kpis.total_stock.toLocaleString('pt-PT')} <span className="text-xs text-slate-400 font-normal">un.</span>
                </h3>
              </div>
              <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                <Package size={24} />
              </div>
            </div>

            {/* CARD 2: VALOR DO INVENTÁRIO */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Valor do Inventário</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">
                  {kpis.inventory_value.toLocaleString('pt-PT', { minimumFractionDigits: 2 })} <span className="text-xs text-slate-400 font-normal">Kz</span>
                </h3>
              </div>
              <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
                <DollarSign size={24} />
              </div>
            </div>

            {/* CARD 3: FATURAÇÃO MENSAL */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Faturação Mensal</p>
                <h3 className="text-2xl font-bold text-green-600 mt-1">
                  {kpis.monthly_billing.toLocaleString('pt-PT', { minimumFractionDigits: 2 })} <span className="text-xs text-slate-400 font-normal">Kz</span>
                </h3>
              </div>
              <div className="p-3 bg-green-50 text-green-600 rounded-lg">
                <TrendingUp size={24} />
              </div>
            </div>

            {/* CARD 4: ALERTAS CRÍTICOS */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Alertas de Stock</p>
                <h3 className={`text-2xl font-bold mt-1 ${kpis.active_alerts > 0 ? 'text-red-600 animate-pulse' : 'text-slate-700'}`}>
                  {kpis.active_alerts} <span className="text-xs text-slate-400 font-normal">críticos</span>
                </h3>
              </div>
              <div className={`p-3 rounded-lg ${kpis.active_alerts > 0 ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-slate-400'}`}>
                <AlertTriangle size={24} />
              </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}