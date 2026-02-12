
import React from 'react';
import { 
  CheckCircle2, 
  TrendingUp, 
  BookOpen, 
  Target,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { Portfolio } from '../types';
import { LESSONS } from '../constants';

interface DashboardProps {
  portfolio: Portfolio;
  completedLessons: string[];
}

const Dashboard: React.FC<DashboardProps> = ({ portfolio, completedLessons }) => {
  const winRate = portfolio.trades.length > 0 
    ? Math.round((portfolio.trades.filter(t => (t.pnl || 0) > 0).length / portfolio.trades.length) * 100) 
    : 0;

  const totalPnl = portfolio.trades.reduce((acc, t) => acc + (t.pnl || 0), 0);
  const progressPercent = Math.round((completedLessons.length / LESSONS.length) * 100);

  const stats = [
    { label: 'Virtual Equity', value: `$${portfolio.balance.toLocaleString()}`, icon: TrendingUp, color: 'text-indigo-600' },
    { label: 'Total P/L', value: `$${totalPnl.toLocaleString()}`, icon: Target, color: totalPnl >= 0 ? 'text-emerald-500' : 'text-rose-500' },
    { label: 'Academy Progress', value: `${progressPercent}%`, icon: BookOpen, color: 'text-amber-500' },
    { label: 'Win Rate', value: `${winRate}%`, icon: CheckCircle2, color: 'text-blue-500' },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-2 rounded-lg bg-slate-100 dark:bg-slate-800 ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
              {i === 1 && totalPnl !== 0 && (
                <span className={`flex items-center text-xs font-bold ${totalPnl > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {totalPnl > 0 ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
                  {Math.abs(Math.round((totalPnl / 100000) * 100))}%
                </span>
              )}
            </div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
            <p className={`text-2xl font-bold mt-1 mono ${i === 1 ? (totalPnl >= 0 ? 'text-emerald-500' : 'text-rose-500') : ''}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-bold">Recent Trade History</h3>
            <button className="text-sm text-indigo-600 dark:text-indigo-400 font-medium">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                  <th className="px-6 py-4">Symbol</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">P/L ($)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {portfolio.trades.slice(-5).reverse().map((trade) => (
                  <tr key={trade.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4 font-bold text-sm">{trade.symbol}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-bold ${trade.type === 'BUY' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'}`}>
                        {trade.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-medium text-slate-500 dark:text-slate-400">{trade.status}</td>
                    <td className={`px-6 py-4 text-right font-bold text-sm mono ${trade.pnl && trade.pnl >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {trade.pnl ? (trade.pnl >= 0 ? '+' : '') + trade.pnl.toLocaleString() : '-'}
                    </td>
                  </tr>
                ))}
                {portfolio.trades.length === 0 && (
                   <tr>
                     <td colSpan={4} className="px-6 py-12 text-center text-slate-400 text-sm">No recent trades. Start trading in the Simulator.</td>
                   </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-6 text-white shadow-lg shadow-indigo-500/20">
            <h3 className="text-lg font-bold mb-2">Ready to level up?</h3>
            <p className="text-indigo-100 text-sm mb-6 leading-relaxed">Complete the "Leverage & Margin" module to unlock intermediate trading concepts.</p>
            <button className="w-full py-3 bg-white text-indigo-600 rounded-xl font-bold text-sm hover:bg-indigo-50 transition-colors">
              Continue Learning
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
            <h3 className="font-bold mb-4">Learning Streaks</h3>
            <div className="flex items-center justify-between mb-4">
               <span className="text-sm text-slate-500">Completed Modules</span>
               <span className="font-bold text-indigo-600">{completedLessons.length} / {LESSONS.length}</span>
            </div>
            <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
               <div className="h-full bg-indigo-500 transition-all duration-500" style={{ width: `${progressPercent}%` }} />
            </div>
            <p className="mt-4 text-xs text-slate-400 italic leading-relaxed">Consistency is key in the markets. Keep learning every day!</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
