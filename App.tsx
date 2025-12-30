
import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  TrendingUp, 
  FileText, 
  Search, 
  Loader2, 
  BarChart3, 
  ArrowUpRight, 
  ArrowDownLeft,
  Info,
  ExternalLink
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';
import { TradeType, SearchParams, TradeAnalysis, TradeDataPoint } from './types';
import { COUNTRIES, COMMON_PRODUCTS } from './constants';
import { getTradeReport, getHistoricalTradeData } from './services/gemini';

const App: React.FC = () => {
  const [params, setParams] = useState<SearchParams>({
    product: 'Semiconductors',
    country: 'China',
    type: TradeType.EXPORT
  });
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<TradeAnalysis | null>(null);
  const [chartData, setChartData] = useState<TradeDataPoint[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const [reportData, historicalData] = await Promise.all([
        getTradeReport(params),
        getHistoricalTradeData(params)
      ]);
      setReport(reportData);
      setChartData(historicalData);
    } catch (err) {
      setError("Failed to fetch trade data. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleSearch();
  }, []);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Sidebar / Controls */}
      <aside className="w-full md:w-80 bg-white border-r border-slate-200 p-6 flex flex-col gap-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-lg">
            <Globe className="text-white" size={24} />
          </div>
          <h1 className="text-xl font-bold text-slate-900 leading-tight">TradeIntel Explorer</h1>
        </div>

        <form onSubmit={handleSearch} className="flex flex-col gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Product Name</label>
            <div className="relative">
              <input
                list="product-suggestions"
                type="text"
                value={params.product}
                onChange={(e) => setParams({ ...params, product: e.target.value })}
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                placeholder="e.g. Soybeans"
              />
              <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
              <datalist id="product-suggestions">
                {COMMON_PRODUCTS.map(p => <option key={p} value={p} />)}
              </datalist>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Country/Region</label>
            <select
              value={params.country}
              onChange={(e) => setParams({ ...params, country: e.target.value })}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none appearance-none"
            >
              {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Trade Flow</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setParams({ ...params, type: TradeType.IMPORT })}
                className={`px-4 py-2 text-sm font-medium rounded-lg border transition-all ${
                  params.type === TradeType.IMPORT 
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <ArrowDownLeft size={16} /> Imports
                </div>
              </button>
              <button
                type="button"
                onClick={() => setParams({ ...params, type: TradeType.EXPORT })}
                className={`px-4 py-2 text-sm font-medium rounded-lg border transition-all ${
                  params.type === TradeType.EXPORT 
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <ArrowUpRight size={16} /> Exports
                </div>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" /> : <Search size={20} />}
            Generate Analysis
          </button>
        </form>

        <div className="mt-auto pt-6 border-t border-slate-100">
          <div className="bg-slate-50 p-4 rounded-xl">
            <div className="flex items-center gap-2 text-slate-700 font-semibold mb-2">
              <Info size={16} />
              <span className="text-xs uppercase tracking-wider">Data Source</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Powered by Gemini AI and referencing UN Comtrade International Statistics.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl flex items-center gap-3">
            <span className="flex-shrink-0">⚠️</span>
            <p className="text-sm">{error}</p>
          </div>
        )}

        <div className="max-w-6xl mx-auto space-y-8">
          {/* Header Info */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-3xl font-bold text-slate-900">
                {params.country}: {params.product}
              </h2>
              <p className="text-slate-500 font-medium">
                Analysis of {params.type.toLowerCase()} dynamics and market positioning.
              </p>
            </div>
            {chartData.length > 0 && (
              <div className="flex items-center gap-3 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full text-sm font-bold">
                <TrendingUp size={16} />
                {(chartData[chartData.length-1].value / chartData[0].value * 100 - 100).toFixed(1)}% 5-Year Growth
              </div>
            )}
          </div>

          {/* Key Metric & Chart Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <BarChart3 className="text-indigo-600" size={20} />
                  Trade Value Trend (Millions USD)
                </h3>
                <div className="flex gap-2">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 bg-indigo-500 rounded-full"></div>
                    <span className="text-xs text-slate-500">Value</span>
                  </div>
                </div>
              </div>
              <div className="h-[300px] w-full">
                {loading ? (
                  <div className="w-full h-full bg-slate-50 animate-pulse rounded-lg flex items-center justify-center">
                    <Loader2 className="animate-spin text-slate-300" />
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dx={-10} />
                      <Tooltip 
                        contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                        cursor={{stroke: '#6366f1', strokeWidth: 1}}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="value" 
                        stroke="#6366f1" 
                        strokeWidth={3}
                        fillOpacity={1} 
                        fill="url(#colorValue)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl flex flex-col justify-between">
              <div>
                <FileText className="text-indigo-400 mb-4" size={32} />
                <h3 className="text-xl font-bold mb-2">Executive Summary</h3>
                <div className="space-y-4">
                  {loading ? (
                    <div className="space-y-2">
                      <div className="h-4 bg-slate-800 rounded w-full animate-pulse"></div>
                      <div className="h-4 bg-slate-800 rounded w-5/6 animate-pulse"></div>
                      <div className="h-4 bg-slate-800 rounded w-4/6 animate-pulse"></div>
                    </div>
                  ) : (
                    <p className="text-slate-300 text-sm leading-relaxed">
                      {report?.summary || "Search for a product and country to generate a comprehensive trade report summary."}
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Last Updated: {new Date().toLocaleDateString()}</span>
                  <span className="flex items-center gap-1"><Globe size={12} /> Global Scope</span>
                </div>
              </div>
            </div>
          </div>

          {/* Analysis Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <TrendingUp className="text-blue-500" size={20} />
                Key Trade Trends
              </h3>
              <ul className="space-y-3">
                {loading ? (
                   [1,2,3].map(i => <div key={i} className="h-10 bg-slate-50 animate-pulse rounded-lg"></div>)
                ) : (
                  report?.trends.map((trend, idx) => (
                    <li key={idx} className="flex gap-3 p-3 bg-slate-50 rounded-xl text-sm text-slate-600 border border-slate-100">
                      <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-xs">{idx+1}</span>
                      {trend}
                    </li>
                  ))
                )}
              </ul>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <ArrowUpRight className="text-emerald-500" size={20} />
                Strategic Insights
              </h3>
              <ul className="space-y-3">
                {loading ? (
                   [1,2,3].map(i => <div key={i} className="h-10 bg-slate-50 animate-pulse rounded-lg"></div>)
                ) : (
                  report?.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex gap-3 p-3 bg-emerald-50 rounded-xl text-sm text-emerald-700 border border-emerald-100">
                      <span className="flex-shrink-0 text-emerald-500">✨</span>
                      {rec}
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>

          {/* Sources Footnote */}
          {report?.sources && report.sources.length > 0 && (
            <div className="p-6 bg-slate-100 rounded-2xl border border-slate-200">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Grounding Sources & References</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {report.sources.map((src, idx) => (
                  <a 
                    key={idx} 
                    href={src.uri} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl hover:border-indigo-300 hover:text-indigo-600 transition-all group"
                  >
                    <span className="text-xs font-medium truncate max-w-[200px]">{src.title}</span>
                    <ExternalLink size={14} className="text-slate-400 group-hover:text-indigo-500" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
