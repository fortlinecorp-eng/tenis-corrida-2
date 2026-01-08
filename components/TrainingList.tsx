
import React, { useState, useMemo } from 'react';
import { Training, TrainingType, Shoe } from '../types';

interface TrainingListProps {
  trainings: Training[];
  shoes: Shoe[];
  onAdd: (training: Training) => void;
  onUpdate: (training: Training) => void;
  onDelete: (id: string) => void;
}

const TrainingList: React.FC<TrainingListProps> = ({ trainings, shoes, onAdd, onUpdate, onDelete }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingTraining, setEditingTraining] = useState<Training | null>(null);
  const [trainingToDelete, setTrainingToDelete] = useState<string | null>(null);
  const [paceError, setPaceError] = useState('');
  const [distanceError, setDistanceError] = useState('');

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    type: TrainingType.RODAGEM,
    distance: '', 
    pace: '',
    shoeId: '',
    notes: ''
  });

  const resetForm = () => {
    setFormData({
      date: new Date().toISOString().split('T')[0],
      type: TrainingType.RODAGEM,
      distance: '',
      pace: '',
      shoeId: '',
      notes: ''
    });
    setIsAdding(false);
    setEditingTraining(null);
    setPaceError('');
    setDistanceError('');
  };

  const validatePace = (pace: string): boolean => {
    if (!pace) return true;
    const paceRegex = /^\d{1,2}:[0-5]\d$/;
    return paceRegex.test(pace);
  };

  const validateDistance = (dist: string): boolean => {
    if (!dist) return false;
    const normalized = dist.replace(',', '.');
    const val = parseFloat(normalized);
    return !isNaN(val) && val > 0;
  };

  const calculateDuration = (distance: number, pace: string): string => {
    if (!distance || !pace || !validatePace(pace)) return '';
    
    const [minutes, seconds] = pace.split(':').map(Number);
    const paceInSeconds = (minutes * 60) + seconds;
    const totalSeconds = Math.round(distance * paceInSeconds);
    
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    
    if (h > 0) {
      return `${h}h ${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
    }
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const isPaceValid = validatePace(formData.pace);
    const isDistValid = validateDistance(formData.distance);

    if (!isPaceValid) {
      setPaceError('Formato inválido. Use MM:SS');
    }

    if (!isDistValid) {
      setDistanceError('Informe uma distância válida');
    }

    if (!isPaceValid || !isDistValid) return;

    const finalDistance = parseFloat(formData.distance.replace(',', '.'));

    const trainingPayload = {
      ...formData,
      distance: finalDistance,
      id: editingTraining ? editingTraining.id : crypto.randomUUID(),
    };

    if (editingTraining) {
      onUpdate(trainingPayload as unknown as Training);
    } else {
      onAdd(trainingPayload as unknown as Training);
    }
    resetForm();
  };

  const handleEdit = (training: Training) => {
    setEditingTraining(training);
    setFormData({
      date: training.date,
      type: training.type,
      distance: training.distance.toString(),
      pace: training.pace,
      shoeId: training.shoeId,
      notes: training.notes
    });
    setIsAdding(true);
    setPaceError('');
    setDistanceError('');
  };

  const confirmDelete = () => {
    if (trainingToDelete) {
      onDelete(trainingToDelete);
      setTrainingToDelete(null);
    }
  };

  const handlePaceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData({ ...formData, pace: value });
    if (paceError) setPaceError('');
  };

  const handleDistanceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^[0-9]*[,.]?[0-9]*$/.test(value)) {
      setFormData({ ...formData, distance: value });
      if (distanceError) setDistanceError('');
    }
  };

  const sortedTrainings = useMemo(() => {
    return [...trainings].sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      if (dateB !== dateA) return dateB - dateA;
      return b.distance - a.distance;
    });
  }, [trainings]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">Registro de Treinos</h2>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors shadow-lg shadow-indigo-500/20 active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>
          Novo Treino
        </button>
      </div>

      {trainingToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-2xl max-w-sm w-full animate-fade-in-up">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center text-rose-500 mb-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Excluir Treino?</h3>
                <p className="text-slate-400 text-sm mt-1">Este registro será removido permanentemente.</p>
              </div>
              <div className="flex gap-3 w-full pt-4">
                <button onClick={() => setTrainingToDelete(null)} className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-xl transition-colors font-semibold">Cancelar</button>
                <button onClick={confirmDelete} className="flex-1 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl transition-colors font-semibold">Confirmar</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isAdding && (
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl animate-fade-in-up">
          <h3 className="text-lg font-semibold mb-4">{editingTraining ? 'Editar Treino' : 'Lançar Treino'}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs text-slate-400 uppercase font-semibold">Data</label>
              <input type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-400 uppercase font-semibold">Tipo de Treino</label>
              <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as TrainingType})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none transition-all">
                {Object.values(TrainingType).map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-400 uppercase font-semibold">Distância (km)</label>
              <input type="text" required inputMode="decimal" placeholder="Ex: 10,5" value={formData.distance} onChange={handleDistanceChange} className={`w-full bg-slate-900 border rounded-lg p-2 focus:ring-2 outline-none transition-all ${distanceError ? 'border-red-500 focus:ring-red-500/50' : 'border-slate-700 focus:ring-indigo-500'}`} />
              {distanceError && <p className="text-[10px] text-red-400 mt-1 font-medium">{distanceError}</p>}
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-400 uppercase font-semibold">Ritmo (Pace)</label>
              <input type="text" placeholder="Ex: 05:30" value={formData.pace} onChange={handlePaceChange} className={`w-full bg-slate-900 border rounded-lg p-2 focus:ring-2 outline-none transition-all ${paceError ? 'border-red-500 focus:ring-red-500/50' : 'border-slate-700 focus:ring-indigo-500'}`} />
              {paceError && <p className="text-[10px] text-red-400 mt-1 font-medium">{paceError}</p>}
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-400 uppercase font-semibold">Tênis Utilizado</label>
              <select required value={formData.shoeId} onChange={e => setFormData({...formData, shoeId: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none transition-all">
                <option value="">Selecione um tênis</option>
                {shoes.filter(s => !s.isRetired || s.id === formData.shoeId).map(shoe => (
                  <option key={shoe.id} value={shoe.id}>{shoe.nickname || shoe.model} ({shoe.brand})</option>
                ))}
              </select>
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs text-slate-400 uppercase font-semibold">Observações</label>
              <textarea value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 h-20 focus:ring-2 focus:ring-indigo-500 outline-none transition-all" placeholder="Como foi o treino?" />
            </div>
            <div className="sm:col-span-2 flex justify-end gap-3 pt-4">
              <button type="button" onClick={resetForm} className="px-4 py-2 text-slate-400 hover:text-white transition-colors">Cancelar</button>
              <button type="submit" className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2 px-6 rounded-lg transition-all active:scale-95 shadow-lg shadow-indigo-500/20">{editingTraining ? 'Salvar' : 'Registrar'}</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {sortedTrainings.map((training, index) => {
          const usedShoe = shoes.find(s => s.id === training.shoeId);
          const duration = calculateDuration(training.distance, training.pace);
          return (
            <div key={training.id} style={{ animationDelay: `${index * 50}ms` }} className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:bg-slate-700/50 group animate-fade-in-up">
              <div className="flex items-center gap-4">
                <div className="bg-slate-900 p-3 rounded-lg text-center min-w-[70px] border border-slate-700/50">
                  <p className="text-[10px] text-slate-500 uppercase font-bold">{new Date(training.date).toLocaleDateString('pt-BR', { month: 'short' })}</p>
                  <p className="text-xl font-bold leading-none">{new Date(training.date).getDate()}</p>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-lg">{training.distance} km</span>
                    <span className="text-[10px] font-bold bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-500/30 uppercase tracking-wider">{training.type}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                    <p className="text-sm text-slate-400 flex items-center gap-1">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                      {usedShoe ? (usedShoe.nickname || usedShoe.model) : 'Tênis não encontrado'} 
                    </p>
                    {training.pace && (
                      <p className="text-sm text-slate-400 flex items-center gap-1 border-l border-slate-700 pl-3">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> 
                        {training.pace}
                      </p>
                    )}
                    {duration && (
                      <p className="text-sm text-emerald-400 font-medium flex items-center gap-1 border-l border-slate-700 pl-3">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="10"/></svg>
                        {duration}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 border-t sm:border-t-0 border-slate-700 pt-3 sm:pt-0">
                <div className="max-w-[200px] text-xs text-slate-500 italic truncate group-hover:text-slate-400 transition-colors">
                  {training.notes}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleEdit(training)} className="p-2 text-slate-400 hover:text-indigo-400 transition-all hover:bg-slate-900 rounded-lg">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                  </button>
                  <button onClick={() => setTrainingToDelete(training.id)} className="p-2 text-slate-400 hover:text-red-400 transition-all hover:bg-slate-900 rounded-lg">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {trainings.length === 0 && !isAdding && (
          <div className="py-16 text-center bg-slate-800/30 rounded-2xl border-2 border-dashed border-slate-700">
            <p className="text-slate-400 font-medium">Nenhum treino registrado.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrainingList;
