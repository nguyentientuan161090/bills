/**
 * Layout Component
 * Main application layout with navigation
 */
import { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import Dashboard from '../pages/Dashboard';
import Rooms from '../pages/Rooms';
import Meters from '../pages/Meters';
import Bills from '../pages/Bills';
import History from '../pages/History';

function Layout() {
  const { language, switchLanguage, t } = useLanguage();
  const [currentPage, setCurrentPage] = useState('dashboard');

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard onNavigate={setCurrentPage} />;
      case 'rooms':
        return <Rooms />;
      case 'meters':
        return <Meters />;
      case 'bills':
        return <Bills />;
      case 'history':
        return <History />;
      default:
        return <Dashboard onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="app-wrapper">
      <header className="app-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <div>
            <h1>🏠 Bill Calculator</h1>
            <p>Electricity & Water Bill Calculator for Boarding House</p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              className={`btn ${language === 'en' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => switchLanguage('en')}
            >
              English
            </button>
            <button
              className={`btn ${language === 'vi' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => switchLanguage('vi')}
            >
              Tiếng Việt
            </button>
          </div>
        </div>
      </header>

      <nav className="app-nav">
        <button
          className={`nav-item ${currentPage === 'dashboard' ? 'active' : ''}`}
          onClick={() => setCurrentPage('dashboard')}
        >
          📊 {t('dashboard')}
        </button>
        <button
          className={`nav-item ${currentPage === 'rooms' ? 'active' : ''}`}
          onClick={() => setCurrentPage('rooms')}
        >
          🏠 {t('rooms')}
        </button>
        <button
          className={`nav-item ${currentPage === 'meters' ? 'active' : ''}`}
          onClick={() => setCurrentPage('meters')}
        >
          ⚡ {t('meters')}
        </button>
        <button
          className={`nav-item ${currentPage === 'bills' ? 'active' : ''}`}
          onClick={() => setCurrentPage('bills')}
        >
          💰 {t('bills')}
        </button>
        <button
          className={`nav-item ${currentPage === 'history' ? 'active' : ''}`}
          onClick={() => setCurrentPage('history')}
        >
          📈 {t('history')}
        </button>
      </nav>

      <main className="app-main">
        {renderPage()}
      </main>

      <footer className="app-footer">
        <p>Bill Calculator v1.0 | Phase 2 Implementation ✅</p>
      </footer>
    </div>
  );
}

export default Layout;
