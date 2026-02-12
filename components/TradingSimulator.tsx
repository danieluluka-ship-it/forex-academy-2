
import React, { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Layers, 
  History,
  X,
  AlertCircle
} from 'lucide-react';
import { MarketQuote, Portfolio, Trade } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface TradingSimulatorProps {
  portfolio: Portfolio;
  setPortfolio: React.Dispatch<React.SetStateAction<Portfolio>>;
  quotes: Record<string, MarketQuote>;
}

const TradingSimulator: React.FC<TradingSimulatorProps> = ({ portfolio, setPortfolio, quotes }) => {
  const [selectedSymbol, setSelectedSymbol] = useState('EUR/USD');
  const [orderType, setOrderType] = useState<'BUY' | 'SELL'>('BUY');
  const [lotSize, setLotSize] = useState(0.1); // Standard lot = 1.0 (100,000 units)
  const [activeTab, setActiveTab] = useState<'chart' | 'trades' | 'history'>('chart');
  
  // Mock chart data history
  const [chartData, setChartData] = useState<{ time: string; price: number }[]>([]);

  useEffect(() => {
    const currentPrice = quotes[selectedSymbol]?.bid || 0;
    if (currentPrice > 0) {
      setChartData(prev => {
        const newData = [...prev, { time: new Date().toLocaleTimeString(), price: currentPrice }].slice(-20);
        return newData;
      });
    }
  }, [quotes, selectedSymbol]);

  const executeOrder = () => {
    const quote = quotes[selectedSymbol];
    if (!quote) return;

    const price = orderType === 'BUY' ? quote.ask : quote.bid;
    const marginRequired = (price * 100000 * lotSize) / 30; // 1:30 leverage

    if (marginRequired > portfolio.balance) {
      alert("Insufficient margin!");
      return;
    }

    const newTrade: Trade = {
      id: Math.random().toString(36).substr(2, 9),
      symbol: selectedSymbol,
      type: orderType,
      entryPrice: price,
      size: lotSize,
      timestamp: Date.now(),
      status: 'OPEN'
    };

    setPortfolio(prev => ({
      ...prev,
      trades: [...prev.trades, newTrade]
    }));
  };

  const closeTrade = (tradeId: string) => {
    setPortfolio(prev => {
      const trades = [...prev.trades];
      const tradeIndex = trades.findIndex(t => t.id === tradeId);
      if (tradeIndex === -1) return prev;

      const trade = trades[tradeIndex];
      const quote = quotes[trade.symbol];
      const exitPrice = trade.type === 'BUY' ? quote.bid : quote.ask;
      
      let pnl = 0;
      const multiplier = trade.symbol.includes('JPY') ? 100 : 10000;
      if (trade.type === 'BUY') {
        pnl = (exitPrice - trade.entryPrice) * multiplier * trade.size * 10;
      } else {
        pnl = (trade.entryPrice - exitPrice) * multiplier * trade.size * 10;
      }

      trades[tradeIndex] = { ...trade, status: 'CLOSED', exitPrice, pnl };
      return {
        ...prev,
        balance: prev.balance + pnl,
        trades
      };
    });
  };

  const openTrades = portfolio.trades.filter(t => t.status === 'OPEN');
  const currentQuote = quotes[selectedSymbol];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      
      {/* Trading Panel */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <h3 className="font-bold mb-4 flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-500" />
            Execution
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase block mb-1.5">Asset</label>
              <select 
                value={selectedSymbol}
                onChange={(e) => setSelectedSymbol(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                {Object.keys(quotes).map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => setOrderType('BUY')}
                className={`py-3 rounded-xl font-bold text-sm transition-all border-2 ${orderType === 'BUY' ? 'bg-emerald-500 text-white border-emerald-400' : 'bg-slate-50 dark:bg-slate-800 text-slate-500 border-transparent hover:border-emerald-500/50'}`}
              >
                BUY
              </button>
              <button 
                onClick={() => setOrderType('SELL')}
                className={`py-3 rounded-xl font-bold text-sm transition-all border-2 ${orderType === 'SELL' ? 'bg-rose-500 text-white border-rose-400' : 'bg-slate-50 dark:bg-slate-800 text-slate-500 border-transparent hover:border-rose-500/50'}`}
              >
                SELL
              </button>
            </div>

            <div className="flex justify-between items-end p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
               <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Price</p>
                  <p className="text-xl font-bold mono tracking-tighter">
                    {orderType === 'BUY' ? currentQuote?.ask?.toFixed(5) : currentQuote?.bid?.toFixed(5)}
                  </p>
               </div>
               <div className="text-right">
                  <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Spread</p>
                  <p className="text-sm font-bold text-indigo-500">2.0 pips</p>
               </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase block mb-1.5 flex justify-between">
                Lot Size
                <span className="text-slate-400">1.0 = $100k</span>
              </label>
              <div className="flex items-center gap-2">
                 <button onClick={() => setLotSize(Math.max(0.01, lotSize - 0.01))} className="p-3 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700">-</button>
                 <input 
                  type="number" 
                  step="0.01"
                  value={lotSize}
                  onChange={(e) => setLotSize(parseFloat(e.target.value))}
                  className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-center text-sm font-bold mono outline-none"
                 />
                 <button onClick={() => setLotSize(lotSize + 0.01)} className="p-3 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700">+</button>
              </div>
            </div>

            <button 
              onClick={executeOrder}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold shadow-lg shadow-indigo-600/20 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <Layers className="w-4 h-4" />
              Place {orderType} Order
            </button>

            <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-lg flex gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-[10px] text-amber-800 dark:text-amber-400 leading-relaxed font-medium">
                1:30 Leverage applied. Margin required: approx. ${((currentQuote?.ask || 1) * 100000 * lotSize / 30).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Watchlist Mini */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
             <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Market Watch</h4>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {Object.values(quotes).slice(0, 4).map(q => (
              <div key={q.symbol} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer" onClick={() => setSelectedSymbol(q.symbol)}>
                <span className="text-sm font-bold">{q.symbol}</span>
                <div className="text-right">
                  <div className="text-xs font-bold mono">{q.bid.toFixed(5)}</div>
                  <div className={`text-[10px] font-bold ${q.change >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {q.change >= 0 ? '+' : ''}{q.change.toFixed(5)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Trading Area */}
      <div className="lg:col-span-3 space-y-6">
        {/* Navigation Tabs */}
        <div className="flex bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 w-fit">
           <button onClick={() => setActiveTab('chart')} className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'chart' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}>Chart</button>
           <button onClick={() => setActiveTab('trades')} className={`px-6 py-2 rounded-lg text-sm font-bold transition-all relative ${activeTab === 'trades' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}>
             Active Trades
             {openTrades.length > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-[8px] text-white flex items-center justify-center rounded-full border-2 border-white dark:border-slate-900">{openTrades.length}</span>}
           </button>
           <button onClick={() => setActiveTab('history')} className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'history' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}>History</button>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden min-h-[500px] flex flex-col">
          {activeTab === 'chart' && (
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-8">
                 <div className="flex items-center gap-4">
                    <h2 className="text-2xl font-extrabold">{selectedSymbol}</h2>
                    <div className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full text-xs font-bold uppercase tracking-wider">M1 Timeframe</div>
                 </div>
                 <div className="flex gap-2">
                    {['LINE', 'CANDLE', 'BAR'].map(t => (
                      <button key={t} className={`p-2 rounded-lg text-[10px] font-bold border transition-all ${t === 'LINE' ? 'bg-indigo-50 border-indigo-200 text-indigo-600 dark:bg-indigo-900/30 dark:border-indigo-800' : 'border-slate-100 dark:border-slate-800 text-slate-400'}`}>{t}</button>
                    ))}
                 </div>
              </div>
              <div className="flex-1 w-full min-h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="time" hide />
                    <YAxis domain={['auto', 'auto']} orientation="right" tick={{fontSize: 10, fill: '#64748b'}} tickFormatter={(val) => val.toFixed(5)} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: 'white', fontSize: '12px' }}
                      itemStyle={{ color: '#818cf8', fontWeight: 'bold' }}
                    />
                    <Area type="monotone" dataKey="price" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorPrice)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {activeTab === 'trades' && (
            <div className="flex-1 overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/50 text-[10px] font-bold uppercase text-slate-400 border-b border-slate-100 dark:border-slate-800">
                    <th className="px-6 py-4">Trade ID</th>
                    <th className="px-6 py-4">Symbol</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Size</th>
                    <th className="px-6 py-4 text-right">P/L ($)</th>
                    <th className="px-6 py-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {openTrades.map(trade => {
                    const quote = quotes[trade.symbol];
                    const currentPrice = trade.type === 'BUY' ? quote?.bid : quote?.ask;
                    const multiplier = trade.symbol.includes('JPY') ? 100 : 10000;
                    let livePnl = 0;
                    if (currentPrice) {
                      if (trade.type === 'BUY') {
                        livePnl = (currentPrice - trade.entryPrice) * multiplier * trade.size * 10;
                      } else {
                        livePnl = (trade.entryPrice - currentPrice) * multiplier * trade.size * 10;
                      }
                    }

                    return (
                      <tr key={trade.id} className="text-sm">
                        <td className="px-6 py-4 text-xs font-medium text-slate-400">#{trade.id}</td>
                        <td className="px-6 py-4 font-bold">{trade.symbol}</td>
                        <td className="px-6 py-4">
                           <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${trade.type === 'BUY' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'}`}>
                             {trade.type}
                           </span>
                        </td>
                        <td className="px-6 py-4 mono font-medium">{trade.entryPrice.toFixed(5)}</td>
                        <td className="px-6 py-4 font-bold">{trade.size} Lots</td>
                        <td className={`px-6 py-4 text-right font-bold mono ${livePnl >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {livePnl.toFixed(2)}
                        </td>
                        <td className="px-6 py-4 text-right">
                           <button 
                             onClick={() => closeTrade(trade.id)}
                             className="p-2 hover:bg-rose-50 dark:hover:bg-rose-900/20 text-rose-500 rounded-lg transition-colors"
                             title="Close Trade"
                           >
                             <X className="w-4 h-4" />
                           </button>
                        </td>
                      </tr>
                    )
                  })}
                  {openTrades.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-6 py-20 text-center text-slate-400 font-medium">No open positions. Ready to enter a trade?</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="flex-1 overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/50 text-[10px] font-bold uppercase text-slate-400 border-b border-slate-100 dark:border-slate-800">
                    <th className="px-6 py-4">Symbol</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Entry</th>
                    <th className="px-6 py-4">Exit</th>
                    <th className="px-6 py-4 text-right">Closed P/L ($)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {portfolio.trades.filter(t => t.status === 'CLOSED').reverse().map(trade => (
                    <tr key={trade.id} className="text-sm">
                      <td className="px-6 py-4 font-bold">{trade.symbol}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${trade.type === 'BUY' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'}`}>
                          {trade.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 mono font-medium">{trade.entryPrice.toFixed(5)}</td>
                      <td className="px-6 py-4 mono font-medium">{trade.exitPrice?.toFixed(5)}</td>
                      <td className={`px-6 py-4 text-right font-bold mono ${trade.pnl && trade.pnl >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {trade.pnl?.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                  {portfolio.trades.filter(t => t.status === 'CLOSED').length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-20 text-center text-slate-400 font-medium">Your trade history will appear here.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TradingSimulator;
