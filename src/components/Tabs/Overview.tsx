import React from 'react';
import { useStore } from '../../store/StoreContext';
import { calculatePartnerModel } from '../../utils/calculations';
import { formatMoney } from '../../utils/formatters';

export const Overview = () => {
  const { data } = useStore();
  const calc = calculatePartnerModel(data);

  // --- Сбор данных по доходам партнеров ---
  const incomesV = { hotel: 0, camp: 0, indiv: 0, group: 0, rental: 0, equip: 0 };
  const incomesI = { hotel: 0, camp: 0, indiv: 0, group: 0, rental: 0, equip: 0 };

  data.clients.forEach(c => {
    const shareV = c.owner === 'Владимир' ? 1 : c.owner === 'Иван' ? 0 : 0.5;
    const shareI = c.owner === 'Иван' ? 1 : c.owner === 'Владимир' ? 0 : 0.5;

    incomesV.hotel += (c.hotel || 0) * shareV;
    incomesV.camp += (c.camp || 0) * shareV;
    incomesV.indiv += (c.indiv || 0) * shareV;
    incomesV.group += (c.group || 0) * shareV;
    incomesV.rental += (c.rental || 0) * shareV;
    incomesV.equip += (c.equip || 0) * shareV;

    incomesI.hotel += (c.hotel || 0) * shareI;
    incomesI.camp += (c.camp || 0) * shareI;
    incomesI.indiv += (c.indiv || 0) * shareI;
    incomesI.group += (c.group || 0) * shareI;
    incomesI.rental += (c.rental || 0) * shareI;
    incomesI.equip += (c.equip || 0) * shareI;
  });

  const formatIncomes = (inc: typeof incomesV) => [
    { name: 'Гостиница', amount: inc.hotel },
    { name: 'Кайт-кэмп', amount: inc.camp },
    { name: 'Индив. занятия', amount: inc.indiv },
    { name: 'Групповые', amount: inc.group },
    { name: 'Прокат', amount: inc.rental },
    { name: 'Оборудование', amount: inc.equip },
  ].filter(i => i.amount > 0).sort((a, b) => b.amount - a.amount);

  const incListV = formatIncomes(incomesV);
  const incListI = formatIncomes(incomesI);

  // --- Сбор данных по расходам партнеров ---
  const expV: Record<string, number> = {};
  const expI: Record<string, number> = {};

  data.expenses.forEach(e => {
    if (e.effect !== 'Учитывать в проекте') return;
    const catName = e.cat || 'Без категории';
    let amtV = 0, amtI = 0;

    if (e.charge === 'Владимир') amtV = e.amount;
    else if (e.charge === 'Иван') amtI = e.amount;
    else {
      if (e.project === 'Гостиница') { amtV = e.amount * calc.hotelShareV; amtI = e.amount * calc.hotelShareI; }
      else if (e.project === 'Кайт школа') { amtV = e.amount * calc.kiteShareV; amtI = e.amount * calc.kiteShareI; }
      else { amtV = e.amount * calc.overallShareV; amtI = e.amount * calc.overallShareI; }
    }

    if (amtV > 0) expV[catName] = (expV[catName] || 0) + amtV;
    if (amtI > 0) expI[catName] = (expI[catName] || 0) + amtI;
  });

  data.work.forEach(w => {
    const catName = `Труд (${w.role || 'Без роли'})`;
    let amtV = 0, amtI = 0;

    if (w.project === 'Гостиница') { amtV = w.total * calc.hotelShareV; amtI = w.total * calc.hotelShareI; }
    else if (w.project === 'Кайт школа') { amtV = w.total * calc.kiteShareV; amtI = w.total * calc.kiteShareI; }
    else { amtV = w.total * calc.overallShareV; amtI = w.total * calc.overallShareI; }

    if (amtV > 0) expV[catName] = (expV[catName] || 0) + amtV;
    if (amtI > 0) expI[catName] = (expI[catName] || 0) + amtI;
  });

  const formatExpenses = (exp: Record<string, number>) => Object.entries(exp)
    .map(([name, amount]) => ({ name, amount }))
    .filter(e => e.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const expListV = formatExpenses(expV);
  const expListI = formatExpenses(expI);

  const renderList = (title: string, list: {name: string, amount: number}[], total: number, colorClass: string) => (
    <div>
      <h3 style={{ fontSize: '14px', marginBottom: '10px', color: 'var(--text)' }}>{title}</h3>
      {list.length > 0 ? (
        <div>
          {list.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: idx !== list.length - 1 ? '1px solid var(--border)' : 'none', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-muted)' }}>{item.name}</span>
              <span style={{ fontWeight: 600 }}>{formatMoney(item.amount)}</span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', marginTop: '4px', borderTop: '2px solid var(--border)', fontWeight: 'bold', fontSize: '13px' }}>
            <span>Итого</span>
            <span className={colorClass}>{formatMoney(total)}</span>
          </div>
        </div>
      ) : (
        <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Нет данных</p>
      )}
    </div>
  );

  return (
    <div className="animate-in fade-in duration-300">
      <h1>Обзор проекта</h1>
      <div className="grid-4">
        <div className="stat-box"><div className="stat-title">Общий вал</div><div className="stat-value">{formatMoney(calc.totalGross)}</div></div>
        <div className="stat-box"><div className="stat-title">Общие расходы</div><div className="stat-value">{formatMoney(calc.expTotal)}</div></div>
        <div className="stat-box"><div className="stat-title">Выплаты за труд</div><div className="stat-value">{formatMoney(calc.workTotal)}</div></div>
        <div className="stat-box"><div className="stat-title">Личная аналитика</div><div className="stat-value">{formatMoney(calc.analyticV + calc.analyticI)}</div></div>
      </div>
      
      <div className="grid-2 mt-5">
        <div className="card">
          <h2>Доли: Кайт школа</h2>
          <p>Расходы и труд по кайт-школе делятся пропорционально этому валу.</p>
          <div className="progress-bar">
            <div className="progress-vlad" style={{ width: `${calc.kiteShareV * 100}%` }}>Владимир {(calc.kiteShareV * 100).toFixed(1)}%</div>
            <div className="progress-ivan" style={{ width: `${calc.kiteShareI * 100}%` }}>Иван {(calc.kiteShareI * 100).toFixed(1)}%</div>
          </div>
          <div className="text-right mt-2 text-sm text-muted">Вал школы: {formatMoney(calc.kiteTotal)}</div>
        </div>

        <div className="card">
          <h2>Доли: Гостиница</h2>
          <p>Расходы и труд по гостинице делятся пропорционально этому валу.</p>
          <div className="progress-bar">
            <div className="progress-vlad" style={{ width: `${calc.hotelShareV * 100}%` }}>Владимир {(calc.hotelShareV * 100).toFixed(1)}%</div>
            <div className="progress-ivan" style={{ width: `${calc.hotelShareI * 100}%` }}>Иван {(calc.hotelShareI * 100).toFixed(1)}%</div>
          </div>
          <div className="text-right mt-2 text-sm text-muted">Вал гостиницы: {formatMoney(calc.hotelTotal)}</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h2><span className="tag vlad">Владимир</span> Экономика</h2>
          <div className="grid-2 gap-2 mb-4">
            <div><span className="stat-title">Вал: Кайт школа</span><div className="stat-value">{formatMoney(calc.kiteGrossV)}</div></div>
            <div><span className="stat-title">Вал: Гостиница</span><div className="stat-value">{formatMoney(calc.hotelGrossV)}</div></div>
          </div>
          <div className="grid-2 gap-2 mb-4">
            <div><span className="stat-title">Нагрузка: Кайт школа</span><div className="stat-value text-danger">-{formatMoney(calc.totalBurdenV - (calc.expHotel + calc.workHotel) * calc.hotelShareV - (calc.expGeneral + calc.workGeneral) * calc.overallShareV)}</div></div>
            <div><span className="stat-title">Нагрузка: Гостиница</span><div className="stat-value text-danger">-{formatMoney((calc.expHotel + calc.workHotel) * calc.hotelShareV)}</div></div>
          </div>
          <div className="grid-2 gap-2">
            <div><span className="stat-title">Начислено за работу</span><div className="stat-value text-success">+{formatMoney(calc.workV)}</div></div>
            <div><span className="stat-title">Ориентир итога</span><div className="stat-value text-primary">{formatMoney(calc.resultV)}</div></div>
          </div>

          <div style={{ marginTop: '15px', padding: '10px', background: 'var(--shared-bg)', borderRadius: '8px', fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
            <strong>Ориентир итога</strong> — это чистый заработок партнера. <br/>
            <i>Считается как: (Заведенный вал) − (Доля в общих расходах) − (Личные расходы) + (Оплата за личный труд).</i>
          </div>

          <hr style={{ margin: '20px 0', borderColor: 'var(--border)', borderStyle: 'solid', borderWidth: '1px 0 0 0' }} />
          
          <div className="grid-2 gap-4">
            {renderList('Структура доходов', incListV, calc.kiteGrossV + calc.hotelGrossV, 'text-primary')}
            {renderList('Структура расходов', expListV, calc.totalBurdenV + calc.expPersonalV, 'text-danger')}
          </div>
        </div>

        <div className="card">
          <h2><span className="tag ivan">Иван</span> Экономика</h2>
          <div className="grid-2 gap-2 mb-4">
            <div><span className="stat-title">Вал: Кайт школа</span><div className="stat-value">{formatMoney(calc.kiteGrossI)}</div></div>
            <div><span className="stat-title">Вал: Гостиница</span><div className="stat-value">{formatMoney(calc.hotelGrossI)}</div></div>
          </div>
          <div className="grid-2 gap-2 mb-4">
            <div><span className="stat-title">Нагрузка: Кайт школа</span><div className="stat-value text-danger">-{formatMoney(calc.totalBurdenI - (calc.expHotel + calc.workHotel) * calc.hotelShareI - (calc.expGeneral + calc.workGeneral) * calc.overallShareI)}</div></div>
            <div><span className="stat-title">Нагрузка: Гостиница</span><div className="stat-value text-danger">-{formatMoney((calc.expHotel + calc.workHotel) * calc.hotelShareI)}</div></div>
          </div>
          <div className="grid-2 gap-2">
            <div><span className="stat-title">Начислено за работу</span><div className="stat-value text-success">+{formatMoney(calc.workI)}</div></div>
            <div><span className="stat-title">Ориентир итога</span><div className="stat-value text-primary">{formatMoney(calc.resultI)}</div></div>
          </div>

          <div style={{ marginTop: '15px', padding: '10px', background: 'var(--shared-bg)', borderRadius: '8px', fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
            <strong>Ориентир итога</strong> — это чистый заработок партнера. <br/>
            <i>Считается как: (Заведенный вал) − (Доля в общих расходах) − (Личные расходы) + (Оплата за личный труд).</i>
          </div>

          <hr style={{ margin: '20px 0', borderColor: 'var(--border)', borderStyle: 'solid', borderWidth: '1px 0 0 0' }} />
          
          <div className="grid-2 gap-4">
            {renderList('Структура доходов', incListI, calc.kiteGrossI + calc.hotelGrossI, 'text-primary')}
            {renderList('Структура расходов', expListI, calc.totalBurdenI + calc.expPersonalI, 'text-danger')}
          </div>
        </div>
      </div>
    </div>
  );
};
