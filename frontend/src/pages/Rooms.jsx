/**
 * Rooms Page
 * Manage rooms - add, edit, deactivate
 */
import { useState, useEffect } from 'react';
import apiService from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';

function Rooms() {
  const { t } = useLanguage();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    occupant_count: 1,
    notes: ''
  });

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiService.get('/rooms');
      setRooms(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiService.post('/rooms', formData);
      setFormData({ name: '', occupant_count: 1, notes: '' });
      setShowForm(false);
      fetchRooms();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (roomId) => {
    if (confirm(t('deleteRoom') + '?')) {
      try {
        await apiService.delete(`/rooms/${roomId}?soft=true`);
        fetchRooms();
      } catch (err) {
        setError(err.message);
      }
    }
  };

  if (loading) return <div className="page-container"><p>{t('loading')}</p></div>;

  return (
    <div className="page-container">
      <h1>{t('roomsManagement')}</h1>

      {error && <div className="error-box"><p>{error}</p></div>}

      <button
        className="btn btn-primary"
        onClick={() => setShowForm(!showForm)}
      >
        {showForm ? t('cancel') : t('addRoom')}
      </button>

      {showForm && (
        <form onSubmit={handleSubmit} className="form-box">
          <div className="form-group">
            <label>{t('roomName')}*</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
              maxLength="50"
              placeholder="e.g., Room 101"
            />
          </div>

          <div className="form-group">
            <label>{t('occupantCount')}</label>
            <input
              type="number"
              min="1"
              max="10"
              value={formData.occupant_count}
              onChange={(e) => setFormData({...formData, occupant_count: parseInt(e.target.value)})}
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
              <th>{t('roomName')}</th>
              <th>{t('people')}</th>
              <th>{t('notes')}</th>
              <th>{t('actions')}</th>
            </tr>
          </thead>
          <tbody>
            {rooms.map(room => (
              <tr key={room.id}>
                <td>{room.name}</td>
                <td>{room.occupant_count}</td>
                <td>{room.notes || '-'}</td>
                <td>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDelete(room.id)}
                  >
                    {t('delete')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {rooms.length === 0 && !loading && (
        <p className="empty-state">{t('noRooms')}</p>
      )}
    </div>
  );
}

export default Rooms;
