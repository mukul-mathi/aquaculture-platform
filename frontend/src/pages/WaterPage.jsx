import { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/common/Navbar';
import { useLang } from '../context/LangContext';

const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api' });

const PARAMS = [
  { key: 'ph',               label: 'pH',             unit: '',      min: 7.5,  max: 8.5,  icon: '🧪' },
  { key: 'dissolved_oxygen', label: 'DO',              unit: 'mg/L',  min: 5.0,  max: 12.0, icon: '💨' },
  { key: 'salinity',         label: 'Salinity',        unit: 'ppt',   min: 10,   max: 25,   icon: '🌊' },
  { key: 'ammonia',          label: 'Ammonia',         unit: 'mg/L',  min: 0,    max: 0.1,  icon: '⚠️' },
  { key: 'temperature',      label: 'Temperature',     unit: '°C',    min: 26,   max: 32,   icon: '🌡️' },
];

function statusColor(val, min, max) {
  if (val === null || val === undefined || val === '') return 'bg-gray-100 text-gray-500';
  const v = parseFloat(val);
  if (v < min || v > max) return 'bg-red-100 text-red-700 border-red-300';
  if (v < min * 1.05 || v > max * 0.95) return 'bg-yellow-100 text-yellow-700 border-yellow-300';
  return 'bg-green-100 text-green-700 border-green-300';
}

function GaugeBar({ value, min, max, unit }) {
  if (value === null || value === undefined) return null;
  const v = parseFloat(value);
  const range = max - min;
  const pct = Math.min(100, Math.max(0, ((v - min) / range) * 100));
  const color = v < min || v > max ? '#ef4444' : '#22c55e';
  return (
    <div className="mt-1">
      <div className="w-full bg-gray-200 rounded-full h-2 relative">
        <div className="absolute left-0 top-0 h-full bg-green-200 rounded-full"
          style={{ width: '100%' }} />
        <div className="absolute top-0 h-full rounded-full transition-all"
          style={{ left: 0, width: `${pct}%`, backgroundColor: color }} />
      </div>
      <div className="flex justify-between text-xs text-gray-400 mt-0.5">
        <span>{min}{unit}</span><span>{max}{unit}</span>
      </div>
    </div>
  );
}

export default function WaterPage() {
  const { t } = useLang();
  const [tab, setTab] = useState('log');
  const [logs, setLogs] = useState([]);
  const [latest, setLatest] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pondId, setPondId] = useState(1);
  const [alerts, setAlerts] = useState([]);
  const [form, setForm] = useState({
    pond_id: 1, ph: '', dissolved_oxygen: '', salinity: '',
    ammonia: '', temperature: '', turbidity: 'Clear', notes: ''
  });

  useEffect(() => { loadData(); }, [pondId]);

  const loadData = async () => {
    setLoading(true);
    const [l, lat] = await Promise.all([
      API.get(`/water/logs/${pondId}`),
      API.get(`/water/latest/${pondId}`)
    ]);
    setLogs(l.data);
    setLatest(lat.data?.ph !== undefined ? lat.data : null);
    setLoading(false);
  };

  const submitLog = async (e) => {
    e.preventDefault();
    const payload = { ...form, pond_id: parseInt(pondId) };
    for (const k of Object.keys(payload)) {
      if (payload[k] === '') payload[k] = null;
    }
    const res = await API.post('/water/log', payload);
    setAlerts(res.data.alerts || []);
    loadData();
    setForm({ pond_id: pondId, ph: '', dissolved_oxygen: '', salinity: '', ammonia: '', temperature: '', turbidity: 'Clear', notes: '' });
  };

  return (
    <div>
      <Navbar title={`${t('water')} Monitor`} />

      <div className="flex gap-2 mb-4 items-center flex-wrap">
        {[['log', '📊 Log & Monitor'], ['history', '📅 History']].map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)}
            className={`px-4 py-2 rounded text-sm font-medium ${tab === id ? 'bg-blue-600 text-white' : 'bg-white border text-gray-600'}`}>
            {label}
          </button>
        ))}
        <select value={pondId} onChange={e => setPondId(e.target.value)}
          className="ml-auto border rounded p-2 text-sm">
          {[1,2,3,4,5].map(n => <option key={n} value={n}>Pond {n}</option>)}
        </select>
      </div>

      {/* Alerts from last submission */}
      {alerts.length > 0 && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3">
          <p className="font-semibold text-red-700 mb-2">⚠️ Water Quality Alerts</p>
          <ul className="space-y-1">
            {alerts.map((a, i) => (
              <li key={i} className={`text-sm flex items-center gap-2 ${a.status === 'high' ? 'text-red-600' : 'text-orange-600'}`}>
                <span>{a.status === 'high' ? '↑' : '↓'}</span>
                <span>{a.param}: <strong>{a.value}{a.unit}</strong> ({a.status === 'high' ? 'Too High' : 'Too Low'}, safe: {a.safe_min}–{a.safe_max}{a.unit})</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === 'log' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Log form */}
          <div className="bg-white rounded-lg shadow p-5">
            <h3 className="font-semibold text-gray-700 mb-4">Log Water Quality — Pond {pondId}</h3>
            <form onSubmit={submitLog} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                {PARAMS.map(p => (
                  <div key={p.key}>
                    <label className="text-xs text-gray-600">{p.icon} {p.label} {p.unit && `(${p.unit})`}</label>
                    <input type="number" step="0.01" value={form[p.key]}
                      onChange={e => setForm({...form, [p.key]: e.target.value})}
                      placeholder={`${p.min}–${p.max}`}
                      className={`w-full border rounded p-2 mt-1 text-sm ${statusColor(form[p.key], p.min, p.max)}`} />
                  </div>
                ))}
                <div>
                  <label className="text-xs text-gray-600">💧 {t('turbidity')}</label>
                  <select value={form.turbidity} onChange={e => setForm({...form, turbidity: e.target.value})}
                    className="w-full border rounded p-2 mt-1 text-sm">
                    {['Clear', 'Slightly Turbid', 'Turbid', 'Very Turbid'].map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-600">Notes</label>
                  <input type="text" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})}
                    className="w-full border rounded p-2 mt-1 text-sm" />
                </div>
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
                Log Water Quality
              </button>
            </form>
          </div>

          {/* Latest reading */}
          <div>
            <h3 className="font-semibold text-gray-700 mb-3">Latest Reading — Pond {pondId}</h3>
            {!latest ? (
              <div className="bg-white rounded-lg shadow p-6 text-center text-gray-400">
                <p className="text-3xl mb-2">💧</p>
                <p>No readings yet for this pond</p>
              </div>
            ) : (
              <div className="space-y-2">
                {PARAMS.map(p => {
                  const val = latest[p.key];
                  if (val === null || val === undefined) return null;
                  const isAlert = latest.alerts?.some(a => a.param === p.label);
                  return (
                    <div key={p.key} className={`bg-white rounded-lg shadow p-3 border ${isAlert ? 'border-red-200' : 'border-gray-100'}`}>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-700">{p.icon} {p.label}</span>
                        <span className={`text-sm font-bold px-2 py-0.5 rounded ${isAlert ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                          {val}{p.unit} {isAlert ? '⚠️' : '✓'}
                        </span>
                      </div>
                      <GaugeBar value={val} min={p.min} max={p.max} unit={p.unit} />
                    </div>
                  );
                })}
                <p className="text-xs text-gray-400 text-right">
                  {new Date(latest.logged_at).toLocaleString()}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="bg-white rounded-lg shadow overflow-x-auto">
          {logs.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
              <p className="text-3xl mb-2">📅</p>
              <p>No history yet</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs">
                  <th className="p-3 text-left">Date/Time</th>
                  <th className="p-3">pH</th>
                  <th className="p-3">DO</th>
                  <th className="p-3">Salinity</th>
                  <th className="p-3">Ammonia</th>
                  <th className="p-3">Temp</th>
                  <th className="p-3">Alerts</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l, i) => (
                  <tr key={i} className={`border-t ${l.alerts?.length > 0 ? 'bg-red-50' : 'hover:bg-gray-50'}`}>
                    <td className="p-3 text-xs">{new Date(l.logged_at).toLocaleString()}</td>
                    <td className={`p-3 text-center font-medium ${statusColor(l.ph, 7.5, 8.5)}`}>{l.ph ?? '-'}</td>
                    <td className={`p-3 text-center font-medium ${statusColor(l.dissolved_oxygen, 5, 12)}`}>{l.dissolved_oxygen ?? '-'}</td>
                    <td className={`p-3 text-center font-medium ${statusColor(l.salinity, 10, 25)}`}>{l.salinity ?? '-'}</td>
                    <td className={`p-3 text-center font-medium ${statusColor(l.ammonia, 0, 0.1)}`}>{l.ammonia ?? '-'}</td>
                    <td className={`p-3 text-center font-medium ${statusColor(l.temperature, 26, 32)}`}>{l.temperature ?? '-'}</td>
                    <td className="p-3 text-center">
                      {l.alerts?.length > 0
                        ? <span className="text-red-600 text-xs font-medium">{l.alerts.length} alert(s)</span>
                        : <span className="text-green-500 text-xs">✓ OK</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
