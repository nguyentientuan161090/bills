/**
 * Dashboard Page
 * Overview of current bills and house status
 */
import { useState, useEffect } from 'react';
import apiService from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';
import { formatters } from '../utils/formatters';

function Dashboard({ onNavigate }) {
  const { t } = useLanguage();
  const [stats, setStats] = useState({
    totalRooms: 0,
    latestBill: null,
    loading: true,
    error: null
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setStats(prev => ({ ...prev, loading: true, error: null }));

      const rooms = await apiService.get('/rooms');
      const bills = await apiService.get('/bills', { limit: 1, offset: 0 });

      setStats({
        totalRooms: rooms.length,
        latestBill: bills.length > 0 ? bills[0] : null,
        loading: false,
        error: null
      });
    } catch (err) {
      setStats(prev => ({
        ...prev,
        loading: false,
        error: err.message
      }));
    }
  };

  if (stats.loading) {
    return <div className="page-container"><p>{t('loading')}</p></div>;
  }

  return (
    <div className="page-container">
      <h1>{t('overview')}</h1>

      {stats.error && (
        <div className="error-box">
          <p>{t('error')}: {stats.error}</p>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <h3>{t('totalRooms')}</h3>
          <p className="stat-value">{stats.totalRooms}</p>
        </div>

        {stats.latestBill && (
          <div className="stat-card">
            <h3>{t('latestBill')}</h3>
            <p className="stat-value">{formatters.formatBillingPeriod(stats.latestBill.billing_period)}</p>
            <p className="stat-detail">
              💰 {formatters.formatCurrency(stats.latestBill.electricity_total + stats.latestBill.water_total)}
            </p>
          </div>
        )}
      </div>

      <div className="dashboard-actions">
        <h2>{t('quickActions')}</h2>
        <div className="quick-actions-grid">
          <button className="action-btn" onClick={() => onNavigate('rooms')}>
            📋 {t('manageRooms')}
          </button>
          <button className="action-btn" onClick={() => onNavigate('meters')}>
            📊 {t('recordMeterReadings')}
          </button>
          <button className="action-btn" onClick={() => onNavigate('bills')}>
            💵 {t('createBill')}
          </button>
          <button className="action-btn" onClick={() => onNavigate('history')}>
            📈 {t('viewHistory')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
