import { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/common/Navbar';
import { useLang } from '../context/LangContext';

const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api' });

const SPECIES = ['Vannamei Shrimp', 'Tiger Prawn', 'Rohu', 'Catla', 'Tilapia', 'Pomfret', 'Crab'];
const COUNTS = ['20', '30', '40', '50', '60', '70', '80', '100', '120', '150', 'N/A'];

export default function AlertsPage() {
  const { t } = useLang();
  const [alerts, setAlerts] = useState([]);
  const [triggered, setTriggered] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({
    species: 'Vannamei Shrimp', count_per_kg: '50', target_price: '', condition: 'above'
  });

  useEffect(() => { loadAlerts(); checkAlerts(); }, []);

  const loadAlerts = async () => {
    const res = await API.get('/alerts/list');
    setAlerts(res.data);
  };

  const checkAlerts = async () => {
    setLoading(true);
    try {
      const res = await API.get('/alerts/check');
      setTriggered(res.data.triggered || []);
    } catch (e) {}
    setLoading(false);
  };

  const createAlert = async (e) => {
    e.preventDefault();
    await API.post('/alerts/create', { ...form, target_price: parseFloat(form.target_price) });
    setMsg('Alert created!');
    loadAlerts();
    setForm({ ...form, target_price: '' });
    setTimeout(() => setMsg(''), 3000);
  };

  const deleteAlert = async (id) => {
    await API.delete(`/alerts/${id}`);
    loadAlerts();
  };

  return (
    <div>
      <Navbar title={`${t('alerts')} — Price Watcher`} />

      {/* Triggered alerts */}
      {triggered.length > 0 && (
        <div className="mb-4 space-y-2">
          <p className="text-xs font-bold text-green-700 uppercase">🔔 Triggered Alerts</p>
          {triggered.map((a, i) => (
            <div key={i} className={`rounded-lg p-3 border ${
              a.condition === 'above' ? 'bg-green-50 border-green-300' : 'bg-orange-50 border-orange-300'
            }`}>
              <p className={`font-medium text-sm ${a.condition === 'above' ? 'text-green-700' : 'text-orange-700'}`}>
                {a.message}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Create alert */}
        <div className="bg-white rounded-lg shadow p-5">
          <h3 className="font-semibold text-gray-700 mb-4">{t('set_alert')}</h3>
          {msg && <p className="text-green-600 text-sm mb-3 font-medium">{msg}</p>}
          <form onSubmit={createAlert} className="space-y-3">
            <div>
              <label className="text-xs text-gray-600">{t('species')}</label>
              <select value={form.species} onChange={e => setForm({...form, species: e.target.value})}
                className="w-full border rounded p-2 mt-1 text-sm">
                {SPECIES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-600">Count per kg (for shrimp)</label>
              <select value={form.count_per_kg} onChange={e => setForm({...form, count_per_kg: e.target.value})}
                className="w-full border rounded p-2 mt-1 text-sm">
                {COUNTS.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-600">{t('target_price')}</label>
              <input type="number" step="0.01" value={form.target_price}
                onChange={e => setForm({...form, target_price: e.target.value})}
                placeholder="e.g. 280" className="w-full border rounded p-2 mt-1 text-sm" required />
            </div>
            <div>
              <label className="text-xs text-gray-600">Alert Condition</label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <label className={`flex items-center gap-2 p-2 border rounded cursor-pointer text-sm
                  ${form.condition === 'above' ? 'bg-green-50 border-green-400' : 'hover:bg-gray-50'}`}>
                  <input type="radio" value="above" checked={form.condition === 'above'}
                    onChange={e => setForm({...form, condition: e.target.value})} />
                  📈 Price rises above
                </label>
                <label className={`flex items-center gap-2 p-2 border rounded cursor-pointer text-sm
                  ${form.condition === 'below' ? 'bg-orange-50 border-orange-400' : 'hover:bg-gray-50'}`}>
                  <input type="radio" value="below" checked={form.condition === 'below'}
                    onChange={e => setForm({...form, condition: e.target.value})} />
                  📉 Price drops below
                </label>
              </div>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded p-2 text-xs text-blue-700">
              Alert: {form.species} {form.count_per_kg !== 'N/A' ? `(${form.count_per_kg}/kg)` : ''} {form.condition === 'above' ? '≥' : '≤'} ₹{form.target_price || '?'}/kg
            </div>
            <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
              Set Alert
            </button>
          </form>
        </div>

        {/* Active alerts */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold text-gray-700">Active Alerts ({alerts.length})</h3>
            <button onClick={checkAlerts} disabled={loading}
              className="text-xs bg-blue-100 text-blue-700 px-3 py-1.5 rounded hover:bg-blue-200 disabled:opacity-50">
              {loading ? 'Checking...' : '🔄 Check Now'}
            </button>
          </div>
          {alerts.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-6 text-center text-gray-400">
              <p className="text-4xl mb-2">🔕</p>
              <p>No alerts set. Create one to get notified when prices move.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {alerts.map((a, i) => (
                <div key={i} className="bg-white rounded-lg shadow p-4 flex justify-between items-center">
                  <div>
                    <p className="font-medium text-gray-800 text-sm">{a.species}</p>
                    <p className="text-xs text-gray-400">
                      {a.count_per_kg ? `Count: ${a.count_per_kg}/kg | ` : ''}
                      {a.condition === 'above' ? '📈 Alert when ≥' : '📉 Alert when ≤'} ₹{a.target_price}/kg
                    </p>
                  </div>
                  <button onClick={() => deleteAlert(a.id)}
                    className="text-red-400 hover:text-red-600 ml-4 text-lg" title="Remove alert">
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-xs text-yellow-700">
            <p className="font-medium mb-1">ℹ️ How alerts work</p>
            <p>Click "Check Now" after fetching market prices. Alerts compare against the latest recorded prices. Browser notifications coming soon.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
