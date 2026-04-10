export interface Client {
  id: string;
  date: string;
  month: string;
  owner: string;
  name: string;
  channel: string;
  hotel: number;
  camp: number;
  indiv: number;
  group: number;
  rental: number;
  equip: number;
  total: number;
  comment?: string;
}

export interface Work {
  id: string;
  date: string;
  person: string;
  hiredName?: string;
  role: string;
  project: string;
  qty: number; // Keep for backward compatibility or remove? Let's keep it but maybe not use it.
  rate: number; // Keep for backward compatibility
  days?: number;
  dayRate?: number;
  hours?: number;
  hourRate?: number;
  total: number;
  comment?: string;
}

export interface Expense {
  id: string;
  date: string;
  cat: string;
  project: string;
  charge: string;
  effect: string;
  amount: number;
  comment?: string;
}

export interface Settlement {
  id: string;
  date: string;
  partner: string;
  type: string;
  amount: number;
  note: string;
}

export interface AppState {
  clients: Client[];
  work: Work[];
  expenses: Expense[];
  settlements: Settlement[];
}
