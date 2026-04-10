import React, { useState } from 'react';
import { useStore } from '../../store/StoreContext';
import { formatDate, formatMoney } from '../../utils/formatters';
import { Expense } from '../../types';

export const Expenses = () => {
  const { data, deleteExpense, saveExpense } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingExpense(null);
    setModalOpen(true);
  };

  return (
    <div className="animate-in fade-in duration-300">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Расходы</h1>
        <button className="primary" onClick={handleAddNew}>Добавить расход</button>
      </div>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Дата</th><th>Категория</th><th>Проект</th><th>Оплатил</th><th>Влияние</th><th className="text-right">Сумма</th><th>Комментарий</th><th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {data.expenses.map(e => (
              <tr key={e.id}>
                <td>{formatDate(e.date)}</td>
                <td>{e.cat}</td>
                <td><span className="tag shared">{e.project}</span></td>
                <td>{e.charge}</td>
                <td>{e.effect}</td>
                <td className="text-right"><b>{formatMoney(e.amount)}</b></td>
                <td>{e.comment}</td>
                <td>
                  <button className="icon-btn edit" onClick={() => handleEdit(e)}>✎</button>
                  <button className="icon-btn" onClick={() => deleteExpense(e.id)}>✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <ExpenseModal 
          expense={editingExpense} 
          onClose={() => setModalOpen(false)} 
          onSave={(e) => { saveExpense(e); setModalOpen(false); }} 
        />
      )}
    </div>
  );
};

const ExpenseModal = ({ expense, onClose, onSave }: { expense: Expense | null, onClose: () => void, onSave: (e: Expense) => void }) => {
  const [formData, setFormData] = useState<Expense>(expense || {
    id: Math.random().toString(36).substr(2, 9),
    date: new Date().toISOString().split('T')[0],
    cat: '',
    project: 'Общее',
    charge: 'Общий проект',
    effect: 'Учитывать в проекте',
    amount: 0,
    comment: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const isNumber = ['amount'].includes(name);
    setFormData(prev => ({ ...prev, [name]: isNumber ? Number(value) || 0 : value }));
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '500px' }}>
        <div className="modal-header">
          <h2>{expense ? 'Редактировать расход' : 'Добавить расход'}</h2>
          <button onClick={onClose} style={{ border: 'none', background: 'none', fontSize: '20px', cursor: 'pointer' }}>✕</button>
        </div>
        <div className="modal-body">
          <input type="date" name="date" value={formData.date} onChange={handleChange} required />
          <input type="text" name="cat" placeholder="Категория (Аренда, Реклама...)" value={formData.cat} onChange={handleChange} />
          
          <label className="form-label">К какому проекту относится?</label>
          <select name="project" value={formData.project} onChange={handleChange}>
            <option>Кайт школа</option><option>Гостиница</option><option>Общее</option>
          </select>

          <label className="form-label">Кто несет расход?</label>
          <select name="charge" value={formData.charge} onChange={handleChange}>
            <option>Общий проект</option><option>Владимир</option><option>Иван</option>
          </select>

          <label className="form-label">Влияние на экономику</label>
          <select name="effect" value={formData.effect} onChange={handleChange}>
            <option>Учитывать в проекте</option><option>Только аналитика</option>
          </select>

          <input type="number" name="amount" placeholder="Сумма (₽)" value={formData.amount || ''} onChange={handleChange} className="mt-4" />
          <input type="text" name="comment" placeholder="Комментарий" value={formData.comment || ''} onChange={handleChange} className="mt-4" />
        </div>
        <div className="modal-footer">
          <button onClick={onClose}>Отмена</button>
          <button className="primary" onClick={() => onSave(formData)}>Сохранить</button>
        </div>
      </div>
    </div>
  );
};
