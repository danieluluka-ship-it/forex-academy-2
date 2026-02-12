
import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Calendar,
  Sparkles,
  RefreshCw,
  TrendingUp,
  ArrowRight,
  Newspaper,
  ExternalLink,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { MarketQuote } from '../types';
import { getMarketAnalysis, getDailyOutlook } from '../services/geminiService';

interface MarketAnalysisProps {
  quotes: Record<string, MarketQuote>;
}

const MarketAnalysis: React.FC<MarketAnalysisProps> = ({ quotes }) => {
  const [analysis, setAnalysis] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<string | null>(null);
  const [dailyOutlook, setDailyOutlook] = useState<{ text: string, sources: any[] } | null>(null);
  const [outlookLoading, setOutlookLoading] = useState(false);
  const [showSources, setShowSources] = useState(false);

  useEffect(() => {
    fetchOutlook();
  }, []);

  const fetchOutlook = async () => {
    setOutlookLoading(true);
    const result = await getDailyOutlook();
    setDailyOutlook(result);
    setOutlookLoading(false);
  };

  const fetchAnalysis = async (symbol: string) => {
    setLoading(symbol);
    const result = await getMarketAnalysis(symbol, quotes[symbol]?.bid || 1.0);
    setAnalysis(prev => ({ ...prev, [symbol]: result }));
    setLoading(null);
  };

  const currencyStrength = [
    { name: 'USD', value: 85, trend: 'up' },
    { name: 'EUR', value: 45, trend: 'down' },
    { name: 'GBP', value: 72, trend: 'up' },
    { name: 'JPY', value: 12, trend: 'down' },
    { name: 'CHF', value: 54, trend: 'neutral' },
  ];

  const events = [
    { time: '14:30', impact: 'High', event: 'USD Non-Farm Payrolls (NFP)', prev: '216K', forecast: '180K' },
    { time: '16:00', impact: 'Medium', event: 'EUR GDP Growth Rate (QoQ)', prev: '0.1%', forecast: '0.2%' },
    { time: '20:00', impact: 'High', event: 'USD Fed Interest Rate Decision', prev: '5.5%', forecast: '5.5%' },
  ];

  return (
    <div className="space-y-8">
      {/* Daily Live Outlook Section */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="p-8 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/30">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 rounded-lg">
              <Newspaper className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Daily Market Outlook</h3>
              <p className="text-xs text-slate-500 font-medium">AI-Generated Live Market Briefing</p>
            </div>
          </div>
          <button 
            onClick={fetchOutlook}
            disabled={outlookLoading}
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${outlookLoading ? 'animate-spin' : ''}`} />
            Refresh Outlook
          </button>
        </div>
        
        <div className="p-8">
          {outlookLoading ? (
            <div className="py-20 flex flex-col items-center justify-center text-slate-400">
               <RefreshCw className="w-10 h-10 animate-spin mb-4 text-indigo-500" />
               <p className="animate-pulse">Analyzing global markets and news...</p>
            </div>
          ) : dailyOutlook ? (
            <div className="space-y-6">
              <div className="prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-400 whitespace-pre-wrap leading-relaxed">
                {dailyOutlook.text}
              </div>
              
              {dailyOutlook.sources.length > 0 && (
                <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
                  <button 
                    onClick={() => setShowSources(!showSources)}
                    className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-indigo-500 transition-colors uppercase tracking-widest"
                  >
                    Sources ({dailyOutlook.sources.length})
                    {showSources ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  </button>
                  {showSources && (
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                      {dailyOutlook.sources.map((source, idx) => (
                        <a 
                          key={idx} 
                          href={source.uri} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 hover:border-indigo-500 transition-all text-sm group"
                        >
                          <span className="truncate font-medium pr-4">{source.title}</span>
                          <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 shrink-0" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="py-12 text-center text-slate-400">
              No outlook available. Click refresh to fetch latest data.
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Currency Strength Meter */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500" />
              Currency Strength
            </h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Live Index</span>
          </div>
          <div className="space-y-6">
            {currencyStrength.map((c) => (
              <div key={c.name} className="space-y-2">
                <div className="flex justify-between items-center text-sm font-bold">
                  <span>{c.name}</span>
                  <span className={c.trend === 'up' ? 'text-emerald-500' : c.trend === 'down' ? 'text-rose-500' : 'text-slate-400'}>
                    {c.value}%
                  </span>
                </div>
                <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 ${c.trend === 'up' ? 'bg-emerald-500' : c.trend === 'down' ? 'bg-rose-500' : 'bg-slate-400'}`} 
                    style={{ width: `${c.value}%` }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Economic Calendar */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-500" />
              Economic Calendar
            </h3>
            <div className="flex gap-2">
              <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400"><div className="w-2 h-2 bg-rose-500 rounded-full"/> High Impact</span>
            </div>
          </div>
          <div className="space-y-4">
            {events.map((e, i) => (
              <div key={i} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl flex items-center justify-between group hover:bg-white dark:hover:bg-slate-800 border border-transparent hover:border-slate-100 dark:hover:border-slate-700 transition-all">
                <div className="flex items-center gap-6">
                  <div className="text-sm font-bold text-slate-400 w-12">{e.time}</div>
                  <div>
                    <div className="text-sm font-bold flex items-center gap-2">
                      {e.event}
                      {e.impact === 'High' && <div className="w-2 h-2 bg-rose-500 rounded-full shadow-sm shadow-rose-500/50" />}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">Forecast: {e.forecast} | Previous: {e.prev}</div>
                  </div>
                </div>
                <button className="p-2 opacity-0 group-hover:opacity-100 text-indigo-500 transition-all">
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Technical Insights */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 overflow-hidden relative">
        <div className="absolute top-0 right-0 p-8 pointer-events-none">
           <Sparkles className="w-24 h-24 text-indigo-500/5 rotate-12" />
        </div>
        
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-500" />
              AI Technical Insights
            </h3>
            <p className="text-sm text-slate-500 mt-1">Simulated deep-learning analysis for active pairs.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {['EUR/USD', 'GBP/USD', 'USD/JPY'].map(symbol => (
            <div key={symbol} className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700">
               <div className="flex items-center justify-between mb-4">
                  <span className="font-bold">{symbol}</span>
                  <button 
                    onClick={() => fetchAnalysis(symbol)}
                    className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-lg text-slate-400 hover:text-indigo-500 transition-all"
                  >
                    <RefreshCw className={`w-4 h-4 ${loading === symbol ? 'animate-spin text-indigo-500' : ''}`} />
                  </button>
               </div>
               
               {analysis[symbol] ? (
                 <div className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed italic animate-in fade-in duration-500">
                   {analysis[symbol]}
                 </div>
               ) : (
                 <div className="flex flex-col items-center justify-center py-8 text-center text-slate-400">
                    <TrendingUp className="w-8 h-8 mb-2 opacity-20" />
                    <p className="text-[10px] font-medium uppercase tracking-widest">No Analysis Cached</p>
                    <button onClick={() => fetchAnalysis(symbol)} className="mt-4 text-[10px] font-bold text-indigo-500 hover:underline">RUN AI SCAN</button>
                 </div>
               )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MarketAnalysis;
