
import React, { useState } from 'react';
import { Search, Book, Bookmark } from 'lucide-react';
import { GLOSSARY } from '../constants';

const Glossary: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = GLOSSARY.filter(item => 
    item.term.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.definition.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 text-center">
        <h2 className="text-3xl font-extrabold mb-4">Forex Encyclopedia</h2>
        <p className="text-slate-500 mb-8 max-w-xl mx-auto">Decode the language of the markets. From "Pips" to "Parity", find everything you need to sound like a pro.</p>
        
        <div className="relative max-w-2xl mx-auto">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search terms (e.g. leverage, margin, bear...)"
            className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 focus:border-indigo-500 dark:focus:border-indigo-600 rounded-2xl py-5 pl-14 pr-6 text-lg outline-none transition-all shadow-lg shadow-slate-200/50 dark:shadow-none"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((item, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 hover:shadow-xl hover:shadow-slate-200/50 dark:hover:shadow-none transition-all group">
            <div className="flex items-center justify-between mb-3">
              <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-bold rounded uppercase tracking-widest">{item.category}</span>
              <Bookmark className="w-4 h-4 text-slate-300 group-hover:text-indigo-400 transition-colors" />
            </div>
            <h4 className="text-xl font-bold mb-3 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{item.term}</h4>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">{item.definition}</p>
          </div>
        ))}
        
        {filtered.length === 0 && (
          <div className="col-span-full py-20 text-center space-y-4">
             <Book className="w-12 h-12 text-slate-200 mx-auto" />
             <p className="text-slate-400 font-medium">No terms found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Glossary;
