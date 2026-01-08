
import React, { useState } from 'react';
import { Shoe } from '../types';

interface ShoeListProps {
  shoes: Shoe[];
  onAdd: (shoe: Shoe) => void;
  onUpdate: (shoe: Shoe) => void;
  onDelete: (id: string) => void;
}

const ShoeList: React.FC<ShoeListProps> = ({ shoes, onAdd, onUpdate, onDelete }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingShoe, setEditingShoe] = useState<Shoe | null>(null);
  const [shoeToDelete, setShoeToDelete] = useState<string | null>(null);
  const [initialKmError, setInitialKmError] = useState('');

  const [formData, setFormData] = useState({
    brand: '',
    model: '',
    nickname: '',
    startDate: new Date().toISOString().split('T')[0],
    initialKm: '', // Changed to string for flexible typing
    isRetired: false,
    notes: ''
  });

  const resetForm = () => {
    setFormData({
      brand: '',
      model: '',
      nickname: '',
      startDate: new Date().toISOString().split('T')[0],
      initialKm: '',
      isRetired: false,
      notes: ''
    });
    setIsAdding(false);
    setEditingShoe(null);
    setInitialKmError('');
  };

  const validateInitialKm = (val: string): boolean => {
    if (val === '') return true; // Optional or defaults to 0
    const normalized = val.replace(',', '.');
    const parsed = parseFloat(normalized);
    return !isNaN(parsed) && parsed >= 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateInitialKm(formData.initialKm)) {
      setInitialKmError('Informe um valor válido (ex: 100,5)');
      return;
    }

    const finalInitialKm = formData.initialKm === '' ? 0 : parseFloat(formData.initialKm.replace(',', '.'));

    const shoeData = {
      ...formData,
      initialKm: finalInitialKm,
    };

    if (editingShoe) {
      onUpdate({ ...editingShoe, ...shoeData } as Shoe);
    } else {
      onAdd({
        ...shoeData,
        id: crypto.randomUUID(),
        totalKm: finalInitialKm,
      } as Shoe);
    }
    resetForm();
  };

  const handleEdit = (shoe: Shoe) => {
    setEditingShoe(shoe);
    setFormData({
      brand: shoe.brand,
      model: shoe.model,
      nickname: shoe.nickname,
      startDate: shoe.startDate,
      initialKm: shoe.initialKm.toString(),
      isRetired: shoe.isRetired,
      notes: shoe.notes || ''
    });
    setIsAdding(true);
    setInitialKmError('');
  };

  const confirmDelete = () => {
    if (shoeToDelete) {
      onDelete(shoeToDelete);
      setShoeToDelete(null);
    }
  };

  const handleInitialKmChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow digits, one comma or one dot
    if (/^[0-9]*[,.]?[0-9]*$/.test(value)) {
      setFormData({ ...formData, initialKm: value });
      if (initialKmError) setInitialKmError('');
    }
  };

  const getHealthStatus = (km: number, isRetired: boolean) => {
    if (isRetired) return { label: 'Aposentado', color: 'bg-slate-700 text-slate-400 border-slate-600', icon: null };
    
    const ratio = km / 800;
    if (ratio < 0.5) {
      return { 
        label: 'Saudável', 
        color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', 
        barColor: 'bg-emerald-500',
        icon: (
          <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
        )
      };
    }
    if (ratio < 0.8) {
      return { 
        label: 'Moderado', 
        color: 'bg-amber-500/10 text-amber-400 border-amber-500/20', 
        barColor: 'bg-amber-500',
        icon: (
          <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
        )
      };
    }
    return { 
      label: 'Crítico', 
      color: 'bg-rose-500/10 text-rose-400 border-rose-500/20', 
      barColor: 'bg-rose-500',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3 animate-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
      )
    };
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">Meus Tênis</h2>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-bold py-2 px-4 rounded-lg flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-emerald-500/20"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>
          Adicionar
        </button>
      </div>

      {/* Delete Confirmation Modal */}
      {shoeToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-2xl max-w-sm w-full animate-fade-in-up">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center text-rose-500 mb-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Excluir Tênis?</h3>
                <p className="text-slate-400 text-sm mt-1">Esta ação é irreversível. Todos os treinos vinculados a este tênis perderão a referência de equipamento.</p>
              </div>
              <div className="flex gap-3 w-full pt-4">
                <button 
                  onClick={() => setShoeToDelete(null)}
                  className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-xl transition-colors font-semibold"
                >
                  Cancelar
                </button>
                <button 
                  onClick={confirmDelete}
                  className="flex-1 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl transition-colors font-semibold"
                >
                  Confirmar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isAdding && (
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl animate-fade-in-up">
          <h3 className="text-lg font-semibold mb-4">{editingShoe ? 'Editar Tênis' : 'Novo Tênis'}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs text-slate-400 uppercase font-semibold">Marca</label>
              <input 
                type="text" required
                value={formData.brand}
                onChange={e => setFormData({...formData, brand: e.target.value})}
                placeholder="Ex: Nike, Adidas"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-400 uppercase font-semibold">Modelo</label>
              <input 
                type="text" required
                value={formData.model}
                onChange={e => setFormData({...formData, model: e.target.value})}
                placeholder="Ex: Pegasus 40"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-400 uppercase font-semibold">Apelido (Opcional)</label>
              <input 
                type="text"
                value={formData.nickname}
                onChange={e => setFormData({...formData, nickname: e.target.value})}
                placeholder="Ex: Tênis de Treino"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-400 uppercase font-semibold">Km Inicial</label>
              <input 
                type="text"
                inputMode="decimal"
                placeholder="Ex: 0,0"
                value={formData.initialKm}
                onChange={handleInitialKmChange}
                className={`w-full bg-slate-900 border rounded-lg p-2 focus:ring-2 outline-none transition-all ${initialKmError ? 'border-red-500 focus:ring-red-500/50' : 'border-slate-700 focus:ring-emerald-500'}`}
              />
              {initialKmError && <p className="text-[10px] text-red-400 mt-1 font-medium">{initialKmError}</p>}
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-400 uppercase font-semibold">Data de Início</label>
              <input 
                type="date"
                value={formData.startDate}
                onChange={e => setFormData({...formData, startDate: e.target.value})}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              />
            </div>
            <div className="flex items-center gap-2 sm:pt-6">
              <input 
                type="checkbox"
                id="retired"
                checked={formData.isRetired}
                onChange={e => setFormData({...formData, isRetired: e.target.checked})}
                className="w-5 h-5 bg-slate-900 border-slate-700 rounded text-emerald-500 focus:ring-emerald-500 cursor-pointer"
              />
              <label htmlFor="retired" className="text-sm text-slate-300 cursor-pointer select-none">Aposentar este tênis?</label>
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs text-slate-400 uppercase font-semibold">Notas</label>
              <textarea 
                value={formData.notes}
                onChange={e => setFormData({...formData, notes: e.target.value})}
                placeholder="Observações sobre o amortecimento, conforto, etc."
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 h-24 focus:ring-2 focus:ring-emerald-500 outline-none transition-all resize-none"
              />
            </div>
            
            <div className="sm:col-span-2 flex justify-end gap-3 pt-4">
              <button 
                type="button" 
                onClick={resetForm}
                className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
              >
                Cancelar
              </button>
              <button 
                type="submit"
                className="bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-bold py-2 px-6 rounded-lg transition-all active:scale-95 shadow-lg shadow-emerald-500/20"
              >
                {editingShoe ? 'Salvar Alterações' : 'Cadastrar Tênis'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {shoes.map((shoe, index) => {
          const status = getHealthStatus(shoe.totalKm, shoe.isRetired);
          return (
            <div 
              key={shoe.id} 
              style={{ animationDelay: `${index * 50}ms` }}
              className={`bg-slate-800 p-5 rounded-xl border transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-emerald-500/5 animate-fade-in-up ${shoe.isRetired ? 'border-slate-700 opacity-60 grayscale-[0.5]' : 'border-slate-700 shadow-lg'}`}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">{shoe.nickname || shoe.model}</h4>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border flex items-center gap-1 font-bold uppercase tracking-wider ${status.color}`}>
                      {status.icon}
                      {status.label}
                    </span>
                  </div>
                  <p className="text-sm text-slate-400">{shoe.brand} {shoe.model}</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleEdit(shoe)} 
                    className="p-2 text-slate-400 hover:text-emerald-400 transition-all hover:bg-slate-700 rounded-lg"
                    title="Editar"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                  </button>
                  <button 
                    onClick={() => setShoeToDelete(shoe.id)} 
                    className="p-2 text-slate-400 hover:text-red-400 transition-all hover:bg-slate-700 rounded-lg"
                    title="Excluir"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                <div>
                  <span className="text-slate-500 block">Km Rodados</span>
                  <span className="text-white font-bold text-xl">{shoe.totalKm.toFixed(1)} <span className="text-xs font-normal text-slate-500">km</span></span>
                </div>
                <div>
                  <span className="text-slate-500 block">Uso Atual</span>
                  <span className={`font-medium flex items-center gap-1.5 ${shoe.isRetired ? 'text-slate-400' : (status.barColor?.replace('bg-', 'text-'))}`}>
                    {shoe.isRetired ? 'Desativado' : `${((shoe.totalKm / 800) * 100).toFixed(0)}% do limite`}
                  </span>
                </div>
              </div>

              <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden mb-1">
                  <div 
                    className={`h-full transition-all duration-1000 ease-out ${shoe.isRetired ? 'bg-slate-700' : (status.barColor || 'bg-emerald-500')}`} 
                    style={{ width: `${Math.min((shoe.totalKm / 800) * 100, 100)}%` }}
                  />
              </div>
              
              {shoe.notes && (
                <div className="mt-3 p-2 bg-slate-900/50 rounded-lg border border-slate-700/50">
                  <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Notas</p>
                  <p className="text-xs text-slate-400 italic line-clamp-2">{shoe.notes}</p>
                </div>
              )}

              <div className="flex justify-between items-center mt-3">
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest font-medium">Desde: {new Date(shoe.startDate).toLocaleDateString()}</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest text-right font-medium">Vida estimada: 800km</p>
              </div>
            </div>
          );
        })}
        {shoes.length === 0 && !isAdding && (
          <div className="col-span-full py-16 text-center bg-slate-800/30 rounded-2xl border-2 border-dashed border-slate-700 animate-fade-in-up">
             <div className="inline-flex p-4 bg-slate-700/30 rounded-full mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 12h.01"/><path d="M16 12h.01"/><path d="M8 12h.01"/><path d="M3 10c0-1.1.9-2 2-2h14c1.1 0 2 .9 2 2v4c0 1.1-.9 2-2 2h-2c-1.1 0-2-.9-2-2v-1c0-1.1-.9-2-2-2h-1c-1.1 0-2 .9-2 2v1c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2v-4Z"/></svg>
             </div>
             <p className="text-slate-400 font-medium">Nenhum tênis cadastrado.</p>
             <p className="text-slate-500 text-sm mt-1">Comece adicionando seu primeiro par de corrida!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShoeList;
