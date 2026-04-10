import React, { useState } from 'react';
import { useStore } from '../../store/StoreContext';
import { formatDate, formatMoney } from '../../utils/formatters';
import { Client } from '../../types';

export const Clients = () => {
  const { data, deleteClient, saveClient } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  const handleEdit = (client: Client) => {
    setEditingClient(client);
    setModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingClient(null);
    setModalOpen(true);
  };

  return (
    <div className="animate-in fade-in duration-300">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Клиенты и Вал</h1>
        <button className="primary" onClick={handleAddNew}>Добавить клиента</button>
      </div>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Дата</th><th>Месяц</th><th>Чей клиент</th><th>Имя</th><th>Гостиница</th><th>Кайт школа</th><th className="text-right">Итого Вал</th><th>Комментарий</th><th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {data.clients.map(c => {
              const kiteTotal = (c.camp || 0) + (c.indiv || 0) + (c.group || 0) + (c.rental || 0) + (c.equip || 0);
              return (
                <tr key={c.id}>
                  <td>{formatDate(c.date)}</td>
                  <td>{c.month}</td>
                  <td><span className={`tag ${c.owner==='Владимир'?'vlad':c.owner==='Иван'?'ivan':'shared'}`}>{c.owner}</span></td>
                  <td>{c.name}</td>
                  <td>{formatMoney(c.hotel)}</td>
                  <td>{formatMoney(kiteTotal)}</td>
                  <td className="text-right"><b>{formatMoney(c.total)}</b></td>
                  <td>{c.comment}</td>
                  <td>
                    <button className="icon-btn edit" onClick={() => handleEdit(c)}>✎</button>
                    <button className="icon-btn" onClick={() => deleteClient(c.id)}>✕</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <ClientModal 
          client={editingClient} 
          onClose={() => setModalOpen(false)} 
          onSave={(c) => { saveClient(c); setModalOpen(false); }} 
        />
      )}
    </div>
  );
};

const ClientModal = ({ client, onClose, onSave }: { client: Client | null, onClose: () => void, onSave: (c: Client) => void }) => {
  const [formData, setFormData] = useState<Client>(client || {
    id: Math.random().toString(36).substr(2, 9),
    date: new Date().toISOString().split('T')[0],
    month: 'Июнь',
    owner: 'Владимир',
    name: '',
    channel: '',
    hotel: 0,
    camp: 0,
    indiv: 0,
    group: 0,
    rental: 0,
    equip: 0,
    total: 0,
    comment: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const isNumber = ['hotel', 'camp', 'indiv', 'group', 'rental', 'equip'].includes(name);
    
    setFormData(prev => {
      const updated = { ...prev, [name]: isNumber ? Number(value) || 0 : value };
      if (isNumber) {
        updated.total = (updated.hotel || 0) + (updated.camp || 0) + (updated.indiv || 0) + (updated.group || 0) + (updated.rental || 0) + (updated.equip || 0);
      }
      return updated;
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{client ? 'Редактировать клиента' : 'Добавить клиента'}</h2>
          <button onClick={onClose} style={{ border: 'none', background: 'none', fontSize: '20px', cursor: 'pointer' }}>✕</button>
        </div>
        <div className="modal-body">
          <div className="grid-3">
            <input type="date" name="date" value={formData.date} onChange={handleChange} required />
            <select name="month" value={formData.month} onChange={handleChange}>
              <option>Май</option><option>Июнь</option><option>Июль</option><option>Август</option><option>Сентябрь</option>
            </select>
            <select name="owner" value={formData.owner} onChange={handleChange}>
              <option>Владимир</option><option>Иван</option><option>Общий 50/50</option>
            </select>
          </div>
          <div className="grid-2">
            <input type="text" name="name" placeholder="Имя клиента" value={formData.name} onChange={handleChange} />
            <input type="text" name="channel" placeholder="Канал (напр. Яндекс Директ)" value={formData.channel} onChange={handleChange} />
          </div>
          
          <input type="text" name="comment" placeholder="Комментарий" value={formData.comment || ''} onChange={handleChange} className="mt-4" />
          
          <div className="grid-2 mt-4">
            <div className="card" style={{ background: 'var(--shared-bg)', padding: '15px', marginBottom: 0 }}>
              <h3 style={{ marginBottom: '15px', fontSize: '14px', color: 'var(--primary)' }}>Проект: Гостиница</h3>
              <div><label className="form-label">Проживание (₽)</label><input type="number" name="hotel" value={formData.hotel || ''} onChange={handleChange} /></div>
            </div>

            <div className="card" style={{ background: 'var(--shared-bg)', padding: '15px', marginBottom: 0 }}>
              <h3 style={{ marginBottom: '15px', fontSize: '14px', color: 'var(--primary)' }}>Проект: Кайт школа</h3>
              <div className="grid-2 gap-2">
                <div><label className="form-label">Кайт-кэмп (₽)</label><input type="number" name="camp" value={formData.camp || ''} onChange={handleChange} /></div>
                <div><label className="form-label">Индив. занятия (₽)</label><input type="number" name="indiv" value={formData.indiv || ''} onChange={handleChange} /></div>
                <div><label className="form-label">Групповые (₽)</label><input type="number" name="group" value={formData.group || ''} onChange={handleChange} /></div>
                <div><label className="form-label">Прокат (₽)</label><input type="number" name="rental" value={formData.rental || ''} onChange={handleChange} /></div>
                <div><label className="form-label">Продажа обор. (₽)</label><input type="number" name="equip" value={formData.equip || ''} onChange={handleChange} /></div>
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right', fontWeight: 'bold', fontSize: '18px', marginTop: '20px' }}>
            Итого Вал: <span style={{ color: 'var(--primary)' }}>{formatMoney(formData.total)}</span>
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
