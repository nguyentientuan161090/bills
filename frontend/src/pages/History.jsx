/**
 * History Page
 * View historical bills and meter readings
 */
import { useState, useEffect } from 'react';
import apiService from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';

function History() {
  const { t } = useLanguage();
  const [historyType, setHistoryType] = useState('bills');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState('');

  useEffect(() => {
    fetchRooms();
  }, []);

  useEffect(() => {
    if (historyType === 'bills') {
      fetchBillHistory();
    } else if (selectedRoom) {
      fetchMeterHistory();
    }
  }, [historyType, selectedRoom]);

  const fetchRooms = async () => {
    try {
      const roomData = await apiService.get('/rooms');
      setRooms(roomData);
      if (roomData.length > 0) {
        setSelectedRoom(roomData[0].id);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchBillHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      const billData = await apiService.get('/bills', { limit: 1000 });
      setData(billData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchMeterHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      const meterData = await apiService.get(`/meters/room/${selectedRoom}`, { limit: 1000 });
      setData(meterData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getRoomName = (roomId) => {
    const room = rooms.find(r => r.id === roomId);
    return room ? room.name : 'Unknown';
  };

  if (loading) {
    return <div className="page-container"><p>{t('loading')}</p></div>;
  }

  return (
    <div className="page-container">
      <h1>{t('history')}</h1>

      {error && <div className="error-box"><p>{error}</p></div>}

      <div className="filter-box">
        <div className="filter-group">
          <label>{t('view')}:</label>
          <select value={historyType} onChange={(e) => setHistoryType(e.target.value)}>
            <option value="bills">{t('bills')}</option>
            <option value="meters">{t('meters')}</option>
          </select>
        </div>

        {historyType === 'meters' && (
          <div className="filter-group">
            <label>{t('room')}:</label>
            <select value={selectedRoom} onChange={(e) => setSelectedRoom(e.target.value)}>
              <option value="">-- {t('room')} --</option>
              {rooms.map(room => (
                <option key={room.id} value={room.id}>{room.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {historyType === 'bills' && (
        <div className="table-container">
          <h2>{t('billHistory')}</h2>
          <table>
            <thead>
              <tr>
                <th>{t('period')}</th>
                <th>{t('electricityVnd')}</th>
                <th>{t('waterVnd')}</th>
                <th>{t('total')}</th>
                <th>{t('created')}</th>
                <th>{t('notes')}</th>
              </tr>
            </thead>
            <tbody>
              {data.map(bill => (
                <tr key={bill.id}>
                  <td>{bill.billing_period}</td>
                  <td>{bill.electricity_total ? bill.electricity_total.toFixed(2) : '-'}</td>
                  <td>{bill.water_total ? bill.water_total.toFixed(2) : '-'}</td>
                  <td><strong>{bill.electricity_total && bill.water_total ? (bill.electricity_total + bill.water_total).toFixed(2) : '-'}</strong></td>
                  <td>{bill.created_at ? new Date(bill.created_at).toLocaleDateString() : '-'}</td>
                  <td>{bill.notes || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {historyType === 'meters' && (
        <div className="table-container">
          <h2>{t('meterReadingHistory')} {selectedRoom && `- ${getRoomName(selectedRoom)}`}</h2>
          <table>
            <thead>
              <tr>
                <th>{t('period')}</th>
                <th>{t('lastReading')} (kWh)</th>
                <th>{t('date')}</th>
                <th>{t('recorded')}</th>
                <th>{t('notes')}</th>
              </tr>
            </thead>
            <tbody>
              {data.map(reading => (
                <tr key={reading.id}>
                  <td>{reading.billing_period}</td>
                  <td>{reading.reading_value ? reading.reading_value.toFixed(2) : '-'}</td>
                  <td>{reading.reading_date || '-'}</td>
                  <td>{reading.created_at ? new Date(reading.created_at).toLocaleDateString() : '-'}</td>
                  <td>{reading.notes || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data.length === 0 && !loading && (
        <p className="empty-state">
          {historyType === 'bills' ? t('noBillsFound') : t('noReadingsFound')}
        </p>
      )}
    </div>
  );
}

export default History;
