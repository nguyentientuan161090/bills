/**
 * Meters Page
 * Record and manage electricity meter readings
 */
import { useState, useEffect } from 'react';
import apiService from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';
import { formatters } from '../utils/formatters';

function Meters() {
  const { t } = useLanguage();
  const [readings, setReadings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [billingPeriod, setBillingPeriod] = useState(
    new Date().toISOString().slice(0, 7)
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    room_id: '',
    reading_value: '',
    notes: ''
  });

  useEffect(() => {
    fetchRooms();
  }, []);

  useEffect(() => {
    if (billingPeriod) {
      fetchReadings();
    }
  }, [billingPeriod]);

  const fetchRooms = async () => {
    try {
      const data = await apiService.get('/rooms');
      setRooms(data);
      if (data.length > 0 && !formData.room_id) {
        setFormData(prev => ({ ...prev, room_id: data[0].id }));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchReadings = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiService.get('/meters', {
        billing_period: billingPeriod,
        limit: 1000
      });
      setReadings(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiService.post('/meters', {
        ...formData,
        billing_period: billingPeriod,
        reading_value: parseFloat(formData.reading_value)
      });
      setFormData({
        room_id: formData.room_id,
        reading_value: '',
        notes: ''
      });
      setShowForm(false);
      fetchReadings();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (readingId) => {
    if (confirm(t('delete') + '?')) {
      try {
        await apiService.delete(`/meters/${readingId}`);
        fetchReadings();
      } catch (err) {
        setError(err.message);
      }
    }
  };

  const getRoomName = (roomId) => {
    const room = rooms.find(r => r.id === roomId);
    return room ? room.name : 'Unknown';
  };

  if (loading && readings.length === 0) {
    return <div className="page-container"><p>{t('loading')}</p></div>;
  }

  return (
    <div className="page-container">
      <h1>{t('metersManagement')}</h1>

      {error && <div className="error-box"><p>{error}</p></div>}

      <div className="filter-box">
        <label>{t('billingPeriod')}:</label>
        <input
          type="month"
          value={billingPeriod}
          onChange={(e) => setBillingPeriod(e.target.value)}
        />
      </div>

      <button
        className="btn btn-primary"
        onClick={() => setShowForm(!showForm)}
      >
        {showForm ? t('cancel') : t('recordReading')}
      </button>

      {showForm && (
        <form onSubmit={handleSubmit} className="form-box">
          <div className="form-group">
            <label>{t('room')}*</label>
            <select
              value={formData.room_id}
              onChange={(e) => setFormData({...formData, room_id: e.target.value})}
              required
            >
              <option value="">-- {t('room')} --</option>
              {rooms.map(room => (
                <option key={room.id} value={room.id}>{room.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>{t('readingValue')}*</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.reading_value}
              onChange={(e) => setFormData({...formData, reading_value: e.target.value})}
              required
              placeholder="Absolute meter reading (e.g., 1234.56)"
            />
          </div>

          <div className="form-group">
            <label>{t('notes')}</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              placeholder="Optional notes"
            />
          </div>

          <button type="submit" className="btn btn-success">{t('save')}</button>
        </form>
      )}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>{t('room')}</th>
              <th>{t('lastReading')} (kWh)</th>
              <th>{t('notes')}</th>
              <th>{t('actions')}</th>
            </tr>
          </thead>
          <tbody>
            {readings.map(reading => (
              <tr key={reading.id}>
                <td>{getRoomName(reading.room_id)}</td>
                <td>{formatters.formatNumber(reading.reading_value)}</td>
                <td>{reading.notes || '-'}</td>
                <td>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDelete(reading.id)}
                  >
                    {t('delete')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {readings.length === 0 && !loading && (
        <p className="empty-state">{t('noMeters')}</p>
      )}
    </div>
  );
}

export default Meters;
