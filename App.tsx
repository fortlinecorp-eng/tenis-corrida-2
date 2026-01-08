
import React, { useState, useEffect, useMemo } from 'react';
import { Shoe, Training, TrainingType } from './types';
import { STORAGE_KEYS } from './constants';
import Dashboard from './components/Dashboard';
import ShoeList from './components/ShoeList';
import TrainingList from './components/TrainingList';
import Navigation from './components/Navigation';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'shoes' | 'trainings'>('dashboard');
  const [shoes, setShoes] = useState<Shoe[]>([]);
  const [trainings, setTrainings] = useState<Training[]>([]);

  // Load data from local storage
  useEffect(() => {
    const savedShoes = localStorage.getItem(STORAGE_KEYS.SHOES);
    const savedTrainings = localStorage.getItem(STORAGE_KEYS.TRAININGS);
    
    if (savedShoes) setShoes(JSON.parse(savedShoes));
    if (savedTrainings) setTrainings(JSON.parse(savedTrainings));
  }, []);

  // Save to local storage whenever data changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SHOES, JSON.stringify(shoes));
    localStorage.setItem(STORAGE_KEYS.TRAININGS, JSON.stringify(trainings));
  }, [shoes, trainings]);

  // Recalculate total mileage for each shoe
  const updatedShoes = useMemo(() => {
    return shoes.map(shoe => {
      const trainingKm = trainings
        .filter(t => t.shoeId === shoe.id)
        .reduce((sum, t) => sum + Number(t.distance), 0);
      return { ...shoe, totalKm: Number(shoe.initialKm) + trainingKm };
    });
  }, [shoes, trainings]);

  const handleAddShoe = (shoe: Shoe) => {
    setShoes(prev => [...prev, shoe]);
  };

  const handleUpdateShoe = (updatedShoe: Shoe) => {
    setShoes(prev => prev.map(s => s.id === updatedShoe.id ? updatedShoe : s));
  };

  const handleDeleteShoe = (id: string) => {
    setShoes(prev => prev.filter(s => s.id !== id));
    // Also cleanup trainings if needed, but usually we keep them or assign to "unknown"
  };

  const handleAddTraining = (training: Training) => {
    setTrainings(prev => [...prev, training]);
  };

  const handleUpdateTraining = (updatedTraining: Training) => {
    setTrainings(prev => prev.map(t => t.id === updatedTraining.id ? updatedTraining : t));
  };

  const handleDeleteTraining = (id: string) => {
    setTrainings(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col">
      <header className="bg-slate-800 border-b border-slate-700 p-4 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-indigo-400 bg-clip-text text-transparent">
            Corredor Pro
          </h1>
          <div className="text-xs text-slate-400 hidden sm:block">
            Dashboard de Performance & Equipamentos
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full p-4 pb-24">
        {activeTab === 'dashboard' && (
          <Dashboard 
            trainings={trainings} 
            shoes={updatedShoes} 
          />
        )}
        
        {activeTab === 'shoes' && (
          <ShoeList 
            shoes={updatedShoes} 
            onAdd={handleAddShoe} 
            onUpdate={handleUpdateShoe} 
            onDelete={handleDeleteShoe} 
          />
        )}

        {activeTab === 'trainings' && (
          <TrainingList 
            trainings={trainings} 
            shoes={updatedShoes}
            onAdd={handleAddTraining} 
            onUpdate={handleUpdateTraining} 
            onDelete={handleDeleteTraining} 
          />
        )}
      </main>

      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

export default App;
