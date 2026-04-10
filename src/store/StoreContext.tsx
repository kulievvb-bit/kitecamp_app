import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AppState, Client, Work, Expense, Settlement } from '../types';

interface StoreContextType {
  data: AppState;
  setData: React.Dispatch<React.SetStateAction<AppState>>;
  saveClient: (client: Client) => void;
  deleteClient: (id: string) => void;
  saveWork: (work: Work) => void;
  deleteWork: (id: string) => void;
  saveExpense: (expense: Expense) => void;
  deleteExpense: (id: string) => void;
  saveSettlement: (settlement: Settlement) => void;
  deleteSettlement: (id: string) => void;
  loadDemo: () => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const KEY = 'partner_model_data_react';

const defaultState: AppState = { clients: [], work: [], expenses: [], settlements: [] };

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [data, setData] = useState<AppState>(defaultState);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved) {
      try {
        setData(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse saved data');
      }
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(KEY, JSON.stringify(data));
    }
  }, [data, loaded]);

  const saveClient = (client: Client) => {
    setData(prev => {
      const idx = prev.clients.findIndex(c => c.id === client.id);
      if (idx > -1) {
        const newClients = [...prev.clients];
        newClients[idx] = client;
        return { ...prev, clients: newClients };
      }
      return { ...prev, clients: [...prev.clients, client] };
    });
  };

  const deleteClient = (id: string) => {
    if (confirm('Удалить?')) setData(prev => ({ ...prev, clients: prev.clients.filter(c => c.id !== id) }));
  };

  const saveWork = (work: Work) => {
    setData(prev => {
      const idx = prev.work.findIndex(w => w.id === work.id);
      if (idx > -1) {
        const newWork = [...prev.work];
        newWork[idx] = work;
        return { ...prev, work: newWork };
      }
      return { ...prev, work: [...prev.work, work] };
    });
  };

  const deleteWork = (id: string) => {
    if (confirm('Удалить?')) setData(prev => ({ ...prev, work: prev.work.filter(w => w.id !== id) }));
  };

  const saveExpense = (expense: Expense) => {
    setData(prev => {
      const idx = prev.expenses.findIndex(e => e.id === expense.id);
      if (idx > -1) {
        const newExpenses = [...prev.expenses];
        newExpenses[idx] = expense;
        return { ...prev, expenses: newExpenses };
      }
      return { ...prev, expenses: [...prev.expenses, expense] };
    });
  };

  const deleteExpense = (id: string) => {
    if (confirm('Удалить?')) setData(prev => ({ ...prev, expenses: prev.expenses.filter(e => e.id !== id) }));
  };

  const saveSettlement = (settlement: Settlement) => {
    setData(prev => {
      const idx = prev.settlements.findIndex(s => s.id === settlement.id);
      if (idx > -1) {
        const newSettlements = [...prev.settlements];
        newSettlements[idx] = settlement;
        return { ...prev, settlements: newSettlements };
      }
      return { ...prev, settlements: [...prev.settlements, settlement] };
    });
  };

  const deleteSettlement = (id: string) => {
    if (confirm('Удалить?')) setData(prev => ({ ...prev, settlements: prev.settlements.filter(s => s.id !== id) }));
  };

  const loadDemo = () => {
    const uuid = () => Math.random().toString(36).substr(2, 9);
    setData({
      clients: [
        {id: uuid(), date: '2026-06-15', month: 'Июнь', owner: 'Владимир', name: 'Иванов А.', channel: 'Сайт', hotel: 15000, camp: 30000, indiv: 0, group: 0, rental: 0, equip: 0, total: 45000},
        {id: uuid(), date: '2026-07-10', month: 'Июль', owner: 'Иван', name: 'Петров В.', channel: 'Сеть', hotel: 0, camp: 0, indiv: 20000, group: 10000, rental: 5000, equip: 50000, total: 85000},
        {id: uuid(), date: '2026-08-05', month: 'Август', owner: 'Общий 50/50', name: 'Семья', channel: 'Сарафан', hotel: 40000, camp: 60000, indiv: 0, group: 0, rental: 10000, equip: 0, total: 110000}
      ],
      work: [
        {id: uuid(), date: '2026-06-16', person: 'Владимир', role: 'Инструктор', project: 'Кайт школа', qty: 5, rate: 2400, total: 12000},
        {id: uuid(), date: '2026-07-11', person: 'Елена', role: 'Админ', project: 'Гостиница', qty: 1, rate: 3000, total: 3000}
      ],
      expenses: [
        {id: uuid(), date: '2026-06-01', cat: 'Аренда', project: 'Общее', charge: 'Общий проект', effect: 'Учитывать в проекте', amount: 50000},
        {id: uuid(), date: '2026-06-05', cat: 'Яндекс Директ', project: 'Кайт школа', charge: 'Владимир', effect: 'Только аналитика', amount: 15000}
      ],
      settlements: [
        {id: uuid(), date: '2026-08-01', partner: 'Владимир', type: 'Взнос в общую кассу', amount: 100000, note: 'На аренду'},
        {id: uuid(), date: '2026-08-01', partner: 'Иван', type: 'Взнос в общую кассу', amount: 100000, note: 'На аренду'}
      ]
    });
  };

  return (
    <StoreContext.Provider value={{ data, setData, saveClient, deleteClient, saveWork, deleteWork, saveExpense, deleteExpense, saveSettlement, deleteSettlement, loadDemo }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within StoreProvider');
  return context;
};
