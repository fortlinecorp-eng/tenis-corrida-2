
export enum TrainingType {
  RODAGEM = 'Rodagem',
  LONGÃO = 'Longão',
  INTERVALADO = 'Intervalado',
  TEMPO_RUN = 'Tempo Run',
  PROVA = 'Prova',
  REGENERATIVO = 'Regenerativo'
}

export interface Shoe {
  id: string;
  brand: string;
  model: string;
  nickname: string;
  startDate: string;
  initialKm: number;
  totalKm: number;
  isRetired: boolean;
  notes: string;
}

export interface Training {
  id: string;
  date: string;
  type: TrainingType;
  distance: number;
  pace: string;
  shoeId: string;
  notes: string;
}

export interface WeeklyVolume {
  week: string;
  distance: number;
}
