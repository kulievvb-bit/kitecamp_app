import React, { useState } from 'react';
import { useStore } from '../../store/StoreContext';
import { formatDate, formatMoney } from '../../utils/formatters';
import { Work } from '../../types';

export const WorkTab = () => {
  const { data, deleteWork, saveWork } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingWork, setEditingWork] = useState<Work | null>(null);

  const handleEdit = (work: Work) => {
    setEditingWork(work);
    setModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingWork(null);
    setModalOpen(true);
  };

  return (
    <div className="animate-in fade-in duration-300">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Работа команды</h1>
        <button className="primary" onClick={handleAddNew}>Добавить работу</button>
      </div>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Дата</th><th>Сотрудник</th><th>Роль</th><th>Проект</th><th>Объём</th><th className="text-right">Сумма</th><th>Комментарий</th><th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {data.work.map(w => (
              <tr key={w.id}>
                <td>{formatDate(w.date)}</td>
                <td>{w.person === 'Наёмный' && w.hiredName ? `Наёмный (${w.hiredName})` : w.person}</td>
                <td>{w.role}</td>
                <td><span className="tag shared">{w.project}</span></td>
                <td>
                  {w.days ? <div>{w.days} дн. × {formatMoney(w.dayRate || 0)}</div> : null}
                  {w.hours ? <div>{w.hours} ч. × {formatMoney(w.hourRate || 0)}</div> : null}
                  {!w.days && !w.hours && w.qty ? <div>{w.qty} × {formatMoney(w.rate)}</div> : null}
                </td>
                <td className="text-right"><b>{formatMoney(w.total)}</b></td>
                <td>{w.comment}</td>
                <td>
                  <button className="icon-btn edit" onClick={() => handleEdit(w)}>✎</button>
                  <button className="icon-btn" onClick={() => deleteWork(w.id)}>✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <WorkModal 
          work={editingWork} 
          onClose={() => setModalOpen(false)} 
          onSave={(w) => { saveWork(w); setModalOpen(false); }} 
        />
      )}
    </div>
  );
};

const WorkModal = ({ work, onClose, onSave }: { work: Work | null, onClose: () => void, onSave: (w: Work) => void }) => {
  const initialWork = work ? { ...work } : null;
  if (initialWork && initialWork.qty && !initialWork.days && !initialWork.hours) {
    initialWork.days = initialWork.qty;
    initialWork.dayRate = initialWork.rate;
    initialWork.qty = 0;
    initialWork.rate = 0;
  }

  const [formData, setFormData] = useState<Work>(initialWork || {
    id: Math.random().toString(36).substr(2, 9),
    date: new Date().toISOString().split('T')[0],
    person: 'Владимир',
    hiredName: '',
    role: '',
    project: 'Кайт школа',
    qty: 0,
    rate: 0,
    days: 0,
    dayRate: 0,
    hours: 0,
    hourRate: 0,
    total: 0,
    comment: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const isNumber = ['qty', 'rate', 'days', 'dayRate', 'hours', 'hourRate'].includes(name);
    
    setFormData(prev => {
      const updated = { ...prev, [name]: isNumber ? Number(value) || 0 : value };
      
      if (updated.days || updated.dayRate || updated.hours || updated.hourRate) {
        updated.total = (updated.days || 0) * (updated.dayRate || 0) + (updated.hours || 0) * (updated.hourRate || 0);
      } else if (isNumber) {
        updated.total = (updated.qty || 0) * (updated.rate || 0);
      }
      return updated;
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '500px' }}>
        <div className="modal-header">
          <h2>{work ? 'Редактировать работу' : 'Добавить работу'}</h2>
          <button onClick={onClose} style={{ border: 'none', background: 'none', fontSize: '20px', cursor: 'pointer' }}>✕</button>
        </div>
        <div className="modal-body">
          <input type="date" name="date" value={formData.date} onChange={handleChange} required />
          <select name="person" value={formData.person} onChange={handleChange}>
            <option>Владимир</option><option>Иван</option><option>Елена</option><option>Ксения</option><option>Наёмный</option>
          </select>
          {formData.person === 'Наёмный' && (
            <input type="text" name="hiredName" placeholder="Имя и фамилия наёмного сотрудника" value={formData.hiredName || ''} onChange={handleChange} />
          )}
          <input type="text" name="role" placeholder="Роль (Инструктор, Админ, Фотограф...)" value={formData.role} onChange={handleChange} />
          <label className="form-label">К какому проекту относится работа?</label>
          <select name="project" value={formData.project} onChange={handleChange}>
            <option>Кайт школа</option><option>Гостиница</option><option>Общее</option>
          </select>
          
          <label className="form-label mt-4">Оплата по дням</label>
          <div className="grid-2">
            <input type="number" name="days" placeholder="Кол-во дней" value={formData.days || ''} onChange={handleChange} />
            <input type="number" name="dayRate" placeholder="Ставка за день (₽)" value={formData.dayRate || ''} onChange={handleChange} />
          </div>

          <label className="form-label mt-4">Оплата по часам</label>
          <div className="grid-2">
            <input type="number" name="hours" placeholder="Кол-во часов" value={formData.hours || ''} onChange={handleChange} />
            <input type="number" name="hourRate" placeholder="Ставка за час (₽)" value={formData.hourRate || ''} onChange={handleChange} />
          </div>

          <input type="text" name="comment" placeholder="Комментарий" value={formData.comment || ''} onChange={handleChange} className="mt-4" />

          <div style={{ textAlign: 'right', fontWeight: 'bold', fontSize: '16px', marginTop: '15px' }}>
            Итого: <span>{formatMoney(formData.total)}</span>
          </div>
        </div>
        <div className="modal-footer">
          <button onClick={onClose}>Отмена</button>
          <button className="primary" onClick={() => onSave(formData)}>Сохранить</button>
        </div>
      </div>
    </div>
  );
};
