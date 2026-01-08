
import React, { useMemo, useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts';
import { Training, Shoe, WeeklyVolume } from '../types';
import { COLORS } from '../constants';

interface DashboardProps {
  trainings: Training[];
  shoes: Shoe[];
}

const STORAGE_KEY_GOAL = 'corredor_pro_weekly_goal';

const Dashboard: React.FC<DashboardProps> = ({ trainings, shoes }) => {
  const [weeklyGoal, setWeeklyGoal] = useState<number>(30);
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [tempGoal, setTempGoal] = useState<string>('30');

  // Load goal from localStorage
  useEffect(() => {
    const savedGoal = localStorage.getItem(STORAGE_KEY_GOAL);
    if (savedGoal) {
      setWeeklyGoal(Number(savedGoal));
      setTempGoal(savedGoal);
    }
  }, []);

  const handleSaveGoal = () => {
    const val = parseFloat(tempGoal);
    if (!isNaN(val) && val >= 0) {
      setWeeklyGoal(val);
      localStorage.setItem(STORAGE_KEY_GOAL, val.toString());
      setIsEditingGoal(false);
    }
  };

  // Stats calculations
  const totalKm = useMemo(() => trainings.reduce((sum, t) => sum + Number(t.distance), 0), [trainings]);
  const activeShoesCount = useMemo(() => shoes.filter(s => !s.isRetired).length, [shoes]);
  
  const thisWeekKm = useMemo(() => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setHours(0, 0, 0, 0);
    startOfWeek.setDate(now.getDate() - now.getDay());
    
    return trainings
      .filter(t => new Date(t.date) >= startOfWeek)
      .reduce((sum, t) => sum + Number(t.distance), 0);
  }, [trainings]);

  const progressPercent = useMemo(() => {
    if (weeklyGoal <= 0) return 0;
    return Math.min((thisWeekKm / weeklyGoal) * 100, 100);
  }, [thisWeekKm, weeklyGoal]);

  const remainingKm = useMemo(() => Math.max(weeklyGoal - thisWeekKm, 0), [thisWeekKm, weeklyGoal]);

  // Data for weekly volume chart
  const chartData = useMemo(() => {
    const weeklyData: WeeklyVolume[] = [];
    const now = new Date();
    for (let i = 0; i < 6; i++) {
        const end = new Date(now.getTime() - (i * 7 * 24 * 60 * 60 * 1000));
        const start = new Date(now.getTime() - ((i + 1) * 7 * 24 * 60 * 60 * 1000));
        
        const dist = trainings
            .filter(t => {
                const d = new Date(t.date);
                return d >= start && d < end;
            })
            .reduce((sum, t) => sum + Number(t.distance), 0);
        
        const label = i === 0 ? 'Esta Sem.' : `${i} sem. atrás`;
        weeklyData.unshift({ week: label, distance: dist });
    }
    return weeklyData;
  }, [trainings]);

  // Data for shoe mileage chart
  const shoeMileageData = useMemo(() => {
    return shoes
      .map(s => ({
        name: s.nickname || s.model,
        distance: Number(s.totalKm.toFixed(1)),
        isRetired: s.isRetired,
        brand: s.brand
      }))
      .sort((a, b) => b.distance - a.distance);
  }, [shoes]);

  const getShoeBarColor = (km: number, isRetired: boolean) => {
    if (isRetired) return '#475569'; // slate-600
    if (km > 640) return '#f43f5e'; // rose-500 (> 80%)
    if (km > 400) return '#f59e0b'; // amber-500 (> 50%)
    return '#10b981'; // emerald-500
  };

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm">
          <p className="text-slate-400 text-xs font-medium uppercase mb-1">Total Geral</p>
          <h3 className="text-2xl font-bold text-white">{totalKm.toFixed(1)} <span className="text-sm font-normal text-slate-400">km</span></h3>
        </div>
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm">
          <p className="text-slate-400 text-xs font-medium uppercase mb-1">Esta Semana</p>
          <h3 className="text-2xl font-bold text-emerald-400">{thisWeekKm.toFixed(1)} <span className="text-sm font-normal text-slate-400">km</span></h3>
        </div>
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm">
          <p className="text-slate-400 text-xs font-medium uppercase mb-1">Treinos</p>
          <h3 className="text-2xl font-bold text-white">{trainings.length}</h3>
        </div>
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm">
          <p className="text-slate-400 text-xs font-medium uppercase mb-1">Tênis Ativos</p>
          <h3 className="text-2xl font-bold text-white">{activeShoesCount}</h3>
        </div>
      </section>

      {/* Meta Semanal Section */}
      <section className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg overflow-hidden relative">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
              Meta Semanal
            </h3>
            <p className="text-sm text-slate-400">Faltam {remainingKm.toFixed(1)} km para atingir o objetivo.</p>
          </div>
          <div className="flex items-center gap-2">
            {isEditingGoal ? (
              <div className="flex gap-1">
                <input 
                  type="number" 
                  value={tempGoal}
                  onChange={(e) => setTempGoal(e.target.value)}
                  className="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm outline-none focus:border-emerald-500"
                />
                <button onClick={handleSaveGoal} className="p-1.5 bg-emerald-500 text-slate-900 rounded hover:bg-emerald-400 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setIsEditingGoal(true)}
                className="text-xs font-medium text-slate-400 hover:text-emerald-400 flex items-center gap-1 transition-colors px-2 py-1 rounded bg-slate-900/50 border border-slate-700"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                {weeklyGoal} km
              </button>
            )}
          </div>
        </div>

        <div className="relative pt-1">
          <div className="flex mb-2 items-center justify-between">
            <div>
              <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-emerald-400 bg-emerald-400/10">
                {progressPercent.toFixed(0)}% Concluído
              </span>
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold inline-block text-slate-400">
                {thisWeekKm.toFixed(1)} / {weeklyGoal} km
              </span>
            </div>
          </div>
          <div className="overflow-hidden h-2.5 mb-4 text-xs flex rounded bg-slate-700">
            <div 
              style={{ width: `${progressPercent}%` }} 
              className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center transition-all duration-1000 ease-out ${progressPercent >= 100 ? 'bg-emerald-500' : 'bg-emerald-400'}`}
            ></div>
          </div>
        </div>
        {progressPercent >= 100 && (
          <div className="absolute -right-4 -bottom-4 opacity-10">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-32 h-32 text-emerald-400" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/></svg>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Weekly Volume Chart */}
        <section className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-sm">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
            Volume Semanal (km)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                <XAxis 
                  dataKey="week" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 10 }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 10 }} 
                />
                <Tooltip 
                  cursor={{ fill: '#1e293b' }}
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f8fafc' }}
                  itemStyle={{ color: '#10b981' }}
                />
                <Bar dataKey="distance" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === chartData.length - 1 ? COLORS.primary : COLORS.secondary} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Shoe Usage Comparison Chart */}
        <section className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-sm">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 12h.01"/><path d="M16 12h.01"/><path d="M8 12h.01"/><path d="M3 10c0-1.1.9-2 2-2h14c1.1 0 2 .9 2 2v4c0 1.1-.9 2-2 2h-2c-1.1 0-2-.9-2-2v-1c0-1.1-.9-2-2-2h-1c-1.1 0-2 .9-2 2v1c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2v-4Z"/></svg>
            Uso dos Tênis (km)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={shoeMileageData} margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" />
                <XAxis 
                  type="number"
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 10 }} 
                />
                <YAxis 
                  dataKey="name" 
                  type="category"
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#f8fafc', fontSize: 10, fontWeight: 500 }} 
                  width={80}
                />
                <Tooltip 
                  cursor={{ fill: '#1e293b' }}
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f8fafc' }}
                  formatter={(value: number) => [`${value} km`, 'Distância']}
                />
                <Bar dataKey="distance" radius={[0, 4, 4, 0]} barSize={20}>
                  {shoeMileageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getShoeBarColor(entry.distance, entry.isRetired)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="bg-gradient-to-br from-indigo-900/20 to-emerald-900/20 p-6 rounded-xl border border-slate-700 shadow-sm">
        <h4 className="font-semibold mb-4 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10c0-1.1.9-2 2-2h14c1.1 0 2 .9 2 2v4c0 1.1-.9 2-2 2h-2c-1.1 0-2-.9-2-2v-1c0-1.1-.9-2-2-2h-1c-1.1 0-2 .9-2 2v1c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2v-4Z"/></svg>
          Status da Frota
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {shoes.filter(s => !s.isRetired).map(shoe => (
            <div key={shoe.id} className="bg-slate-900/40 p-3 rounded-lg border border-slate-700/50 flex flex-col gap-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-slate-200 font-medium truncate max-w-[150px]">{shoe.nickname || shoe.model}</span>
                <span className="text-slate-400 font-mono text-xs">{shoe.totalKm.toFixed(1)} / 800 km</span>
              </div>
              <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-700 ease-out ${shoe.totalKm > 640 ? 'bg-rose-500' : shoe.totalKm > 400 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                  style={{ width: `${Math.min((shoe.totalKm / 800) * 100, 100)}%` }}
                />
              </div>
            </div>
          ))}
          {activeShoesCount === 0 && (
            <div className="col-span-full py-4 text-center">
              <p className="text-slate-500 text-sm italic">Nenhum tênis ativo cadastrado.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
