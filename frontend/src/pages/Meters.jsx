/**
 * Meters Page
 * Record and manage electricity meter readings
 */
import { useState, useEffect } from 'react';
import apiService from '../services/api';

function Meters() {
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
    reading_date: new Date().toISOString().slice(0, 10),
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
        reading_date: new Date().toISOString().slice(0, 10),
        notes: ''
      });
      setShowForm(false);
      fetchReadings();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (readingId) => {
    if (confirm('Delete this reading?')) {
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
    return <div className="page-container"><p>Loading...</p></div>;
  }

  return (
    <div className="page-container">
      <h1>Electricity Meter Readings</h1>

      {error && <div className="error-box"><p>{error}</p></div>}

      <div className="filter-box">
        <label>Billing Period:</label>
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
        {showForm ? 'Cancel' : '+ Record Reading'}
      </button>

      {showForm && (
        <form onSubmit={handleSubmit} className="form-box">
          <div className="form-group">
            <label>Room*</label>
            <select
              value={formData.room_id}
              onChange={(e) => setFormData({...formData, room_id: e.target.value})}
              required
            >
              <option value="">-- Select Room --</option>
              {rooms.map(room => (
                <option key={room.id} value={room.id}>{room.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Meter Reading (kWh)*</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.reading_value}
              onChange={(e) => setFormData({...formData, reading_value: e.target.value})}
              required
              placeholder="e.g., 1234.56"
            />
          </div>

          <div className="form-group">
            <label>Reading Date*</label>
            <input
              type="date"
              value={formData.reading_date}
              onChange={(e) => setFormData({...formData, reading_date: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              placeholder="Optional notes"
            />
          </div>

          <button type="submit" className="btn btn-success">Save Reading</button>
        </form>
      )}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Room</th>
              <th>Reading (kWh)</th>
              <th>Date</th>
              <th>Notes</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {readings.map(reading => (
              <tr key={reading.id}>
                <td>{getRoomName(reading.room_id)}</td>
                <td>{reading.reading_value.toFixed(2)}</td>
                <td>{reading.reading_date}</td>
                <td>{reading.notes || '-'}</td>
                <td>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDelete(reading.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {readings.length === 0 && !loading && (
        <p className="empty-state">No readings for {billingPeriod}. Record your first reading!</p>
      )}
    </div>
  );
}

export default Meters;
