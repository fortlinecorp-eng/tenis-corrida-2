
import React from 'react';

interface NavigationProps {
  activeTab: 'dashboard' | 'shoes' | 'trainings';
  setActiveTab: (tab: 'dashboard' | 'shoes' | 'trainings') => void;
}

const Navigation: React.FC<NavigationProps> = ({ activeTab, setActiveTab }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-slate-800/90 backdrop-blur-md border-t border-slate-700 py-3 px-6 z-50">
      <div className="max-w-lg mx-auto flex justify-around items-center">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'dashboard' ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
          <span className="text-[10px] font-medium uppercase tracking-wider">Início</span>
        </button>

        <button 
          onClick={() => setActiveTab('shoes')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'shoes' ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 12h.01"/><path d="M16 12h.01"/><path d="M8 12h.01"/><path d="M3 10c0-1.1.9-2 2-2h14c1.1 0 2 .9 2 2v4c0 1.1-.9 2-2 2h-2c-1.1 0-2-.9-2-2v-1c0-1.1-.9-2-2-2h-1c-1.1 0-2 .9-2 2v1c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2v-4Z"/></svg>
          <span className="text-[10px] font-medium uppercase tracking-wider">Tênis</span>
        </button>

        <button 
          onClick={() => setActiveTab('trainings')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'trainings' ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          <span className="text-[10px] font-medium uppercase tracking-wider">Treinos</span>
        </button>
      </div>
    </nav>
  );
};

export default Navigation;
