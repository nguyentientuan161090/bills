/**
 * Layout Component
 * Main application layout with navigation
 */
import { useState } from 'react';
import Dashboard from '../pages/Dashboard';
import Rooms from '../pages/Rooms';
import Meters from '../pages/Meters';
import Bills from '../pages/Bills';
import History from '../pages/History';

function Layout() {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'rooms':
        return <Rooms />;
      case 'meters':
        return <Meters />;
      case 'bills':
        return <Bills />;
      case 'history':
        return <History />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app-wrapper">
      <header className="app-header">
        <h1>🏠 Bill Calculator</h1>
        <p>Electricity & Water Bill Calculator for Boarding House</p>
      </header>

      <nav className="app-nav">
        <button
          className={`nav-item ${currentPage === 'dashboard' ? 'active' : ''}`}
          onClick={() => setCurrentPage('dashboard')}
        >
          📊 Dashboard
        </button>
        <button
          className={`nav-item ${currentPage === 'rooms' ? 'active' : ''}`}
          onClick={() => setCurrentPage('rooms')}
        >
          🏠 Rooms
        </button>
        <button
          className={`nav-item ${currentPage === 'meters' ? 'active' : ''}`}
          onClick={() => setCurrentPage('meters')}
        >
          ⚡ Meters
        </button>
        <button
          className={`nav-item ${currentPage === 'bills' ? 'active' : ''}`}
          onClick={() => setCurrentPage('bills')}
        >
          💰 Bills
        </button>
        <button
          className={`nav-item ${currentPage === 'history' ? 'active' : ''}`}
          onClick={() => setCurrentPage('history')}
        >
          📈 History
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
