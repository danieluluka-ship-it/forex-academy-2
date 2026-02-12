
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  GraduationCap, 
  LineChart, 
  BookOpen, 
  Settings as SettingsIcon,
  Search,
  ChevronRight,
  Menu,
  X,
  TrendingUp,
  Wallet,
  Activity,
  AlertTriangle,
  Sun,
  Moon
} from 'lucide-react';
import { INITIAL_BALANCE, SYMBOLS, BASE_PRICES } from './constants';
import { Trade, Portfolio, MarketQuote } from './types';
import Education from './components/Education';
import TradingSimulator from './components/TradingSimulator';
import MarketAnalysis from './components/MarketAnalysis';
import Dashboard from './components/Dashboard';
import Glossary from './components/Glossary';

type View = 'dashboard' | 'education' | 'simulator' | 'analysis' | 'glossary' | 'settings';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [darkMode, setDarkMode] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [portfolio, setPortfolio] = useState<Portfolio>(() => {
    const saved = localStorage.getItem('forex_portfolio');
    return saved ? JSON.parse(saved) : { balance: INITIAL_BALANCE, equity: INITIAL_BALANCE, trades: [] };
  });
  const [completedLessons, setCompletedLessons] = useState<string[]>(() => {
    const saved = localStorage.getItem('completed_lessons');
    return saved ? JSON.parse(saved) : [];
  });
  const [quotes, setQuotes] = useState<Record<string, MarketQuote>>({});

  // Mock Live Market Data
  useEffect(() => {
    const generateQuotes = () => {
      const newQuotes: Record<string, MarketQuote> = {};
      SYMBOLS.forEach(symbol => {
        const base = BASE_PRICES[symbol];
        const randomChange = (Math.random() - 0.5) * (base * 0.001);
        const mid = base + (quotes[symbol]?.change || 0) + randomChange;
        const spread = symbol.includes('JPY') ? 0.02 : 0.0002;
        newQuotes[symbol] = {
          symbol,
          bid: mid - spread / 2,
          ask: mid + spread / 2,
          change: mid - base
        };
      });
      setQuotes(newQuotes);
    };

    generateQuotes();
    const interval = setInterval(generateQuotes, 3000);
    return () => clearInterval(interval);
  }, []);

  // Persist Data
  useEffect(() => {
    localStorage.setItem('forex_portfolio', JSON.stringify(portfolio));
    localStorage.setItem('completed_lessons', JSON.stringify(completedLessons));
  }, [portfolio, completedLessons]);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'education', label: 'Academy', icon: GraduationCap },
    { id: 'simulator', label: 'Simulator', icon: LineChart },
    { id: 'analysis', label: 'Analysis', icon: Activity },
    { id: 'glossary', label: 'Glossary', icon: BookOpen },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  const handleLessonComplete = (lessonId: string) => {
    if (!completedLessons.includes(lessonId)) {
      setCompletedLessons(prev => [...prev, lessonId]);
    }
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className={`${darkMode ? 'dark' : ''} min-h-screen transition-colors`}>
      <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        
        {/* Sidebar */}
        <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-indigo-600 rounded-lg">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight">ForexPro</span>
            </div>
            <button onClick={closeSidebar} className="lg:hidden text-slate-500 hover:text-slate-800 dark:hover:text-white">
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="mt-6 px-4 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => { setActiveView(item.id as View); closeSidebar(); }}
                className={`flex items-center w-full gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                  activeView === item.id 
                    ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="absolute bottom-0 left-0 right-0 p-6">
            <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-xl space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase tracking-wider">
                <span>Account Balance</span>
                <Wallet className="w-4 h-4" />
              </div>
              <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mono">
                ${portfolio.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 lg:pl-64 flex flex-col min-h-screen">
          {/* Header */}
          <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-6 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-4">
              <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <Menu className="w-6 h-6" />
              </button>
              <h1 className="text-lg font-semibold capitalize">{activeView.replace('-', ' ')}</h1>
            </div>
            
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-800" />
              <div className="flex items-center gap-3 pl-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-xs">
                  JD
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium leading-none">Trader Joe</p>
                  <p className="text-xs text-slate-500 mt-1">Free Tier</p>
                </div>
              </div>
            </div>
          </header>

          {/* Risk Disclaimer */}
          <div className="bg-amber-50 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-900/50 p-3 text-center text-xs font-medium text-amber-800 dark:text-amber-400">
            <div className="container mx-auto flex items-center justify-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              <span>Forex trading carries significant risk of loss. This app is for educational purposes only.</span>
            </div>
          </div>

          {/* View Container */}
          <div className="flex-1 p-6">
            <div className="max-w-7xl mx-auto">
              {activeView === 'dashboard' && <Dashboard portfolio={portfolio} completedLessons={completedLessons} />}
              {activeView === 'education' && <Education onComplete={handleLessonComplete} completed={completedLessons} />}
              {activeView === 'simulator' && <TradingSimulator portfolio={portfolio} setPortfolio={setPortfolio} quotes={quotes} />}
              {activeView === 'analysis' && <MarketAnalysis quotes={quotes} />}
              {activeView === 'glossary' && <Glossary />}
              {activeView === 'settings' && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 border border-slate-200 dark:border-slate-800 text-center">
                   <SettingsIcon className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                   <h2 className="text-xl font-bold mb-2">Account Settings</h2>
                   <p className="text-slate-500 mb-6">Simulation parameters and user preferences can be managed here.</p>
                   <button 
                     onClick={() => {
                        if(confirm('Reset all progress and balance?')) {
                          localStorage.clear();
                          window.location.reload();
                        }
                     }}
                     className="px-6 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-lg font-medium transition-colors"
                   >
                     Reset Account
                   </button>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
