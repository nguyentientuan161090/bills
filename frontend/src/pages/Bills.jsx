/**
 * Bills Page
 * Create bills, view bill details, manage adjustments
 */
import { useState, useEffect } from 'react';
import apiService from '../services/api';
import { formatters } from '../utils/formatters';
import { useLanguage } from '../i18n/LanguageContext';

function Bills() {
  const { t } = useLanguage();
  const [bills, setBills] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selectedBill, setSelectedBill] = useState(null);
  const [billDetails, setBillDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [billingPeriod, setBillingPeriod] = useState(
    new Date().toISOString().slice(0, 7)
  );
  const [formData, setFormData] = useState({
    billing_period: new Date().toISOString().slice(0, 7),
    electricity_total: '',
    water_total: '',
    notes: ''
  });
  const [showAdjustmentForm, setShowAdjustmentForm] = useState(false);
  const [adjustmentData, setAdjustmentData] = useState({
    room_id: '',
    amount: '',
    description: '',
    type: 'add'  // 'add' or 'subtract'
  });

  useEffect(() => {
    fetchRooms();
  }, []);

  useEffect(() => {
    if (billingPeriod) {
      fetchBills();
    }
  }, [billingPeriod]);

  useEffect(() => {
    if (bills.length > 0) {
      const bill = bills.find(b => b.billing_period === billingPeriod);
      if (bill) {
        setSelectedBill(bill.id);
        fetchBillDetails(bill.id);
      } else {
        setSelectedBill(null);
        setBillDetails(null);
      }
    }
  }, [bills]);

  const fetchRooms = async () => {
    try {
      const data = await apiService.get('/rooms');
      setRooms(data);
    } catch (err) {
      console.error('Error fetching rooms:', err);
    }
  };

  const getRoomName = (roomId) => {
    const room = rooms.find(r => r.id === roomId);
    return room ? room.name : roomId;
  };

  const fetchBills = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiService.get('/bills', {
        billing_period: billingPeriod,
        limit: 1000
      });
      setBills(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchBillDetails = async (billId) => {
    try {
      const data = await apiService.get(`/bills/${billId}`);
      setBillDetails(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateBill = async (e) => {
    e.preventDefault();
    try {
      await apiService.post('/bills', {
        ...formData,
        electricity_total: parseFloat(formData.electricity_total),
        water_total: parseFloat(formData.water_total)
      });
      setFormData({
        billing_period: new Date().toISOString().slice(0, 7),
        electricity_total: '',
        water_total: '',
        notes: ''
      });
      setShowForm(false);
      fetchBills();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddAdjustment = async (e) => {
    e.preventDefault();
    try {
      let amount = parseFloat(adjustmentData.amount);
      // If subtract, make amount negative
      if (adjustmentData.type === 'subtract') {
        amount = -Math.abs(amount);
      }

      await apiService.post(`/bills/${selectedBill}/adjustments`, {
        room_id: adjustmentData.room_id,
        amount,
        description: adjustmentData.description
      });
      setAdjustmentData({ room_id: '', amount: '', description: '', type: 'add' });
      setShowAdjustmentForm(false);
      fetchBillDetails(selectedBill);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteAdjustment = async (adjId) => {
    if (confirm(t('deleteAdjustmentConfirm'))) {
      try {
        await apiService.delete(`/bills/${selectedBill}/adjustments/${adjId}`);
        fetchBillDetails(selectedBill);
      } catch (err) {
        setError(err.message);
      }
    }
  };

  const handleDeleteBill = async (billId) => {
    if (confirm(t('deleteBillConfirm'))) {
      try {
        await apiService.delete(`/bills/${billId}`);
        setSelectedBill(null);
        setBillDetails(null);
        fetchBills();
      } catch (err) {
        setError(err.message);
      }
    }
  };

  if (loading && billDetails === null) {
    return <div className="page-container"><p>{t('loading')}</p></div>;
  }

  return (
    <div className="page-container">
      <h1>{t('billsManagement')}</h1>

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
        {showForm ? t('cancel') : t('createBill')}
      </button>

      {showForm && (
        <form onSubmit={handleCreateBill} className="form-box">
          <div className="form-group">
            <label>{t('billingPeriod')}*</label>
            <input
              type="month"
              value={formData.billing_period}
              onChange={(e) => setFormData({...formData, billing_period: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <label>{t('totalElectricityCost')}*</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.electricity_total}
              onChange={(e) => setFormData({...formData, electricity_total: e.target.value})}
              required
              placeholder="e.g., 500000"
            />
          </div>

          <div className="form-group">
            <label>{t('totalWaterCost')}*</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.water_total}
              onChange={(e) => setFormData({...formData, water_total: e.target.value})}
              required
              placeholder="e.g., 100000"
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

          <button type="submit" className="btn btn-success">{t('createBill')}</button>
        </form>
      )}

      <div className="bills-layout">
        {billDetails && (
          <div className="bill-details">
            <div className="bill-header">
              <h2>{t('billDetails')} - {formatters.formatBillingPeriod(billDetails.bill.billing_period)}</h2>
              <button
                className="btn btn-sm btn-danger"
                onClick={() => handleDeleteBill(selectedBill)}
              >
                {t('deleteBill')}
              </button>
            </div>

            <div className="bill-summary">
              <p><strong>{t('electricity')}:</strong> {formatters.formatCurrency(billDetails.bill.electricity_total)}</p>
              <p><strong>{t('totalElectricityKwh')}:</strong> {formatters.formatNumber(billDetails.bill.electricity_total_kwh)} kWh</p>
              <p><strong>{t('electricityPerPerson')}:</strong> {formatters.formatNumber(billDetails.bill.electricity_total / billDetails.bill.electricity_total_kwh, 2)} ₫/kWh</p>
              <p><strong>{t('water')}:</strong> {formatters.formatCurrency(billDetails.bill.water_total)}</p>
              {/* <p><strong>{t('total')}:</strong> {formatters.formatCurrency(billDetails.bill.electricity_total + billDetails.bill.water_total)}</p> */}
              <p><strong>{t('totalOccupants')}:</strong> {billDetails.bill.total_occupants}</p>
              <p><strong>{t('waterPerPerson')}:</strong> {formatters.formatCurrency(billDetails.bill.water_total / billDetails.bill.total_occupants)}</p>
            </div>

            <h3>{t('roomBreakdown')}</h3>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>{t('room')}</th>
                    <th>{t('people')}</th>
                    <th>{t('electricityKwh')}</th>
                    <th>{t('electricityVnd')}</th>
                    <th>{t('waterVnd')}</th>
                    <th>{t('subtotal')}</th>
                    <th>{t('adjustments')}</th>
                    <th>{t('finalTotal')}</th>
                  </tr>
                </thead>
                <tbody>
                  {billDetails.shares.map(share => {
                    const adjustments = billDetails.adjustments.filter(a => a.room_id === share.room_id);
                    const adjTotal = adjustments.reduce((sum, a) => sum + a.amount, 0);
                    const final = share.subtotal + adjTotal;
                    const occupantCount = share.occupant_count || 1;
                    const readings = billDetails.meterReadings?.[share.room_id];
                    const kwhDisplay = readings && readings.previous !== undefined
                      ? `${formatters.formatNumber(readings.current)} - ${formatters.formatNumber(readings.previous)} = ${formatters.formatNumber(share.electricity_kwh)}`
                      : formatters.formatNumber(share.electricity_kwh, 2);
                    return (
                      <tr key={share.id}>
                        <td>{getRoomName(share.room_id)}</td>
                        <td>{occupantCount}</td>
                        <td>{kwhDisplay}</td>
                        <td>{formatters.formatCurrency(share.electricity_amount)}</td>
                        <td>{formatters.formatCurrency(share.water_amount)}</td>
                        <td>{formatters.formatCurrency(share.subtotal)}</td>
                        <td>{formatters.formatCurrency(adjTotal)}</td>
                        <td><strong>{formatters.formatCurrency(final)}</strong></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <h3>{t('adjustments')}</h3>
            <button
              className="btn btn-secondary"
              onClick={() => setShowAdjustmentForm(!showAdjustmentForm)}
            >
              {showAdjustmentForm ? t('cancel') : t('addAdjustment')}
            </button>

            {showAdjustmentForm && (
              <form onSubmit={handleAddAdjustment} className="form-box">
                <div className="form-group">
                  <label>{t('room')}*</label>
                  <select
                    value={adjustmentData.room_id}
                    onChange={(e) => setAdjustmentData({...adjustmentData, room_id: e.target.value})}
                    required
                  >
                    <option value="">-- {t('room')} --</option>
                    {billDetails.shares.map(share => (
                      <option key={share.id} value={share.room_id}>{getRoomName(share.room_id)}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>{t('adjustmentType')}*</label>
                  <div style={{ display: 'flex', gap: '20px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <input
                        type="radio"
                        name="type"
                        value="add"
                        checked={adjustmentData.type === 'add'}
                        onChange={(e) => setAdjustmentData({...adjustmentData, type: e.target.value})}
                      />
                      {t('addMoney')}
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <input
                        type="radio"
                        name="type"
                        value="subtract"
                        checked={adjustmentData.type === 'subtract'}
                        onChange={(e) => setAdjustmentData({...adjustmentData, type: e.target.value})}
                      />
                      {t('subtractMoney')}
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label>{t('amount')}*</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={adjustmentData.amount}
                    onChange={(e) => setAdjustmentData({...adjustmentData, amount: e.target.value})}
                    required
                    placeholder="e.g., 50000"
                  />
                </div>

                <div className="form-group">
                  <label>{t('description')}*</label>
                  <input
                    type="text"
                    value={adjustmentData.description}
                    onChange={(e) => setAdjustmentData({...adjustmentData, description: e.target.value})}
                    required
                    maxLength="255"
                    placeholder="e.g., Cleaning fee"
                  />
                </div>

                <button type="submit" className="btn btn-success">{t('addAdjustment')}</button>
              </form>
            )}

            {billDetails.adjustments.length > 0 && (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>{t('room')}</th>
                      <th>{t('amount')}</th>
                      <th>{t('description')}</th>
                      <th>{t('actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {billDetails.adjustments.map(adj => (
                      <tr key={adj.id}>
                        <td>{getRoomName(adj.room_id)}</td>
                        <td>{formatters.formatCurrency(adj.amount)}</td>
                        <td>{adj.description}</td>
                        <td>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleDeleteAdjustment(adj.id)}
                          >
                            {t('delete')}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {billDetails == null && !loading && (
        <p className="empty-state">{t('noBillsYet')}</p>
      )}
    </div>
  );
}

export default Bills;
