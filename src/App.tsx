import React, { useState, useEffect } from 'react';
import { StoreProvider, useStore } from './store/StoreContext';
import { Overview } from './components/Tabs/Overview';
import { Clients } from './components/Tabs/Clients';
import { WorkTab } from './components/Tabs/Work';
import { Expenses } from './components/Tabs/Expenses';
import { Settlements } from './components/Tabs/Settlements';
import { Logic, Rules } from './components/Tabs/StaticTabs';

const AppContent = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const { data, setData, loadDemo } = useStore();

  useEffect(() => {
    const theme = localStorage.getItem('theme');
    if (theme === 'dark') document.body.classList.add('dark');
  }, []);

  const toggleTheme = () => {
    document.body.classList.toggle('dark');
    localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
  };

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'partner_model_2026.json';
    a.click();
  };

  const exportHotelCSV = () => {
    const hotelByMonth: Record<string, number> = {};
    let totalHotel = 0;

    data.clients.forEach(c => {
      if (c.hotel > 0) {
        hotelByMonth[c.month] = (hotelByMonth[c.month] || 0) + c.hotel;
        totalHotel += c.hotel;
      }
    });

    let csvContent = "Месяц,Вал Гостиницы (руб)\n";
    for (const [month, amount] of Object.entries(hotelByMonth)) {
      csvContent += `${month},${amount}\n`;
    }
    csvContent += `Итого,${totalHotel}\n`;

    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'hotel_revenue.csv';
    a.click();
  };

  const importJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target?.result as string);
        setData(importedData);
      } catch (err) {
        alert('Ошибка при импорте файла');
      }
    };
    reader.readAsText(file);
  };

  const renderTab = () => {
    switch (activeTab) {
      case 'overview': return <Overview />;
      case 'logic': return <Logic />;
      case 'clients': return <Clients />;
      case 'work': return <WorkTab />;
      case 'expenses': return <Expenses />;
      case 'settlements': return <Settlements />;
      case 'rules': return <Rules />;
      default: return <Overview />;
    }
  };

  const getTabTitle = () => {
    switch (activeTab) {
      case 'overview': return 'Обзор и Дашборд';
      case 'logic': return 'Логика модели';
      case 'clients': return 'Клиенты и Вал';
      case 'work': return 'Работа команды';
      case 'expenses': return 'Расходы';
      case 'settlements': return 'Компенсации и Доли';
      case 'rules': return 'Правила (README)';
      default: return '';
    }
  };

  return (
    <>
      <aside className="sidebar">
        <div className="sidebar-header">Партнёрская Модель</div>
        <div className="nav-group">
          <div className="nav-title">Главное</div>
          <div className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>Обзор и Дашборд</div>
          <div className={`nav-item ${activeTab === 'logic' ? 'active' : ''}`} onClick={() => setActiveTab('logic')}>Логика модели</div>
          <div className={`nav-item ${activeTab === 'clients' ? 'active' : ''}`} onClick={() => setActiveTab('clients')}>Клиенты и Вал</div>
        </div>
        <div className="nav-group">
          <div className="nav-title">Финансы и Команда</div>
          <div className={`nav-item ${activeTab === 'work' ? 'active' : ''}`} onClick={() => setActiveTab('work')}>Работа команды</div>
          <div className={`nav-item ${activeTab === 'expenses' ? 'active' : ''}`} onClick={() => setActiveTab('expenses')}>Расходы</div>
          <div className={`nav-item ${activeTab === 'settlements' ? 'active' : ''}`} onClick={() => setActiveTab('settlements')}>Компенсации и Доли</div>
        </div>
        <div className="nav-group">
          <div className="nav-title">Система</div>
          <div className={`nav-item ${activeTab === 'rules' ? 'active' : ''}`} onClick={() => setActiveTab('rules')}>Правила (README)</div>
        </div>
      </aside>

      <main className="main">
        <header className="header">
          <div style={{ fontWeight: 600, fontSize: '16px' }}>{getTabTitle()}</div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={loadDemo}>Демо-данные</button>
            <button onClick={exportJSON}>Экспорт (JSON)</button>
            <button onClick={exportHotelCSV}>Отчет Гостиница (CSV)</button>
            <button onClick={() => document.getElementById('importFile')?.click()}>Импорт</button>
            <input type="file" id="importFile" style={{ display: 'none' }} accept=".json" onChange={importJSON} />
            <button onClick={toggleTheme}>Тема</button>
          </div>
        </header>
        
        <div className="content">
          {renderTab()}
        </div>
      </main>
    </>
  );
};

function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}

export default App;
