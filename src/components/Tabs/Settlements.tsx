import React, { useState } from 'react';
import { useStore } from '../../store/StoreContext';
import { formatDate, formatMoney } from '../../utils/formatters';
import { Settlement } from '../../types';

export const Settlements = () => {
  const { data, deleteSettlement, saveSettlement } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSettlement, setEditingSettlement] = useState<Settlement | null>(null);

  const handleEdit = (settlement: Settlement) => {
    setEditingSettlement(settlement);
    setModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingSettlement(null);
    setModalOpen(true);
  };

  return (
    <div className="animate-in fade-in duration-300">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Компенсации и Взносы</h1>
        <button className="primary" onClick={handleAddNew}>Добавить движение</button>
      </div>
      <div className="card">
        <h2>Платёж конца августа (400 000 ₽)</h2>
        <p>Здесь будет показан расчёт, кто сколько должен внести исходя из накопительной доли вала на конец августа.</p>
      </div>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Дата</th><th>Партнёр</th><th>Тип движения</th><th className="text-right">Сумма</th><th>Комментарий</th><th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {data.settlements.map(s => (
              <tr key={s.id}>
                <td>{formatDate(s.date)}</td>
                <td>{s.partner}</td>
                <td>{s.type}</td>
                <td className="text-right"><b>{formatMoney(s.amount)}</b></td>
                <td>{s.note}</td>
                <td>
                  <button className="icon-btn edit" onClick={() => handleEdit(s)}>✎</button>
                  <button className="icon-btn" onClick={() => deleteSettlement(s.id)}>✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <SettlementModal 
          settlement={editingSettlement} 
          onClose={() => setModalOpen(false)} 
          onSave={(s) => { saveSettlement(s); setModalOpen(false); }} 
        />
      )}
    </div>
  );
};

const SettlementModal = ({ settlement, onClose, onSave }: { settlement: Settlement | null, onClose: () => void, onSave: (s: Settlement) => void }) => {
  const [formData, setFormData] = useState<Settlement>(settlement || {
    id: Math.random().toString(36).substr(2, 9),
    date: new Date().toISOString().split('T')[0],
    partner: 'Владимир',
    type: 'Взнос в общую кассу',
    amount: 0,
    note: ''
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
          <h2>{settlement ? 'Редактировать движение' : 'Добавить движение'}</h2>
          <button onClick={onClose} style={{ border: 'none', background: 'none', fontSize: '20px', cursor: 'pointer' }}>✕</button>
        </div>
        <div className="modal-body">
          <input type="date" name="date" value={formData.date} onChange={handleChange} required />
          <select name="partner" value={formData.partner} onChange={handleChange}>
            <option>Владимир</option><option>Иван</option>
          </select>
          <select name="type" value={formData.type} onChange={handleChange}>
            <option>Взнос в общую кассу</option><option>Изъятие из кассы</option><option>Компенсация</option>
          </select>
          <input type="number" name="amount" placeholder="Сумма (₽)" value={formData.amount || ''} onChange={handleChange} />
          <input type="text" name="note" placeholder="Комментарий" value={formData.note} onChange={handleChange} />
        </div>
        <div className="modal-footer">
          <button onClick={onClose}>Отмена</button>
          <button className="primary" onClick={() => onSave(formData)}>Сохранить</button>
        </div>
      </div>
    </div>
  );
};
