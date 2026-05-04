import { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/common/Navbar';
import { useLang } from '../context/LangContext';

const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api' });
const SPECIES = ['Vannamei', 'Tiger Prawn', 'Rohu', 'Catla', 'Tilapia', 'Milkfish'];

export default function PondPage() {
  const { t } = useLang();
  const [tab, setTab] = useState('cycles');
  const [cycles, setCycles] = useState([]);
  const [ponds, setPonds] = useState([]);
  const [harvests, setHarvests] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showCycleForm, setShowCycleForm] = useState(false);
  const [showHarvestForm, setShowHarvestForm] = useState(false);
  const [cycleForm, setCycleForm] = useState({
    pond_id: 1, species: 'Vannamei', area_acres: '', stocking_date: new Date().toISOString().slice(0,10),
    seed_count: '', seed_cost: '', target_doc: 120, cycle_number: 1
  });
  const [harvestForm, setHarvestForm] = useState({
    cycle_id: '', pond_id: 1, harvest_date: new Date().toISOString().slice(0,10),
    quantity_kg: '', avg_weight_g: '', count_per_kg: '', price_per_kg: '', buyer: '', notes: ''
  });

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    setLoading(true);
    const [c, p, h] = await Promise.all([
      API.get('/pond/cycles'), API.get('/pond/ponds'), API.get('/pond/harvests')
    ]);
    setCycles(c.data);
    setPonds(p.data);
    setHarvests(h.data);
    setLoading(false);
  };

  const loadSummary = async (cycleId) => {
    const res = await API.get(`/pond/cycles/${cycleId}/summary`);
    setSummary(res.data);
  };

  const submitCycle = async (e) => {
    e.preventDefault();
    await API.post('/pond/cycles', {
      ...cycleForm,
      pond_id: parseInt(cycleForm.pond_id),
      area_acres: parseFloat(cycleForm.area_acres),
      seed_count: parseInt(cycleForm.seed_count),
      seed_cost: parseFloat(cycleForm.seed_cost) || 0,
      target_doc: parseInt(cycleForm.target_doc),
    });
    setShowCycleForm(false);
    loadAll();
  };

  const submitHarvest = async (e) => {
    e.preventDefault();
    await API.post('/pond/harvests', {
      ...harvestForm,
      cycle_id: parseInt(harvestForm.cycle_id),
      pond_id: parseInt(harvestForm.pond_id),
      quantity_kg: parseFloat(harvestForm.quantity_kg),
      avg_weight_g: parseFloat(harvestForm.avg_weight_g) || null,
      count_per_kg: parseInt(harvestForm.count_per_kg) || null,
      price_per_kg: parseFloat(harvestForm.price_per_kg),
    });
    setShowHarvestForm(false);
    loadAll();
  };

  const closeCycle = async (id) => {
    await API.put(`/pond/cycles/${id}/close`);
    loadAll();
  };

  const activeCycles = cycles.filter(c => c.status === 'active');
  const completedCycles = cycles.filter(c => c.status === 'completed');

  return (
    <div>
      <Navbar title={`${t('pond')} — Cycle Tracker`} />

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Active Cycles', value: activeCycles.length, color: 'bg-green-50 border-green-300', text: 'text-green-700' },
          { label: 'Total Ponds', value: ponds.length, color: 'bg-blue-50 border-blue-300', text: 'text-blue-700' },
          { label: 'Total Harvests', value: harvests.length, color: 'bg-yellow-50 border-yellow-300', text: 'text-yellow-700' },
          { label: 'Completed Cycles', value: completedCycles.length, color: 'bg-gray-50 border-gray-300', text: 'text-gray-700' },
        ].map((s, i) => (
          <div key={i} className={`${s.color} border rounded-lg p-4 text-center`}>
            <p className={`text-2xl font-bold ${s.text}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {[['cycles', '🔄 Cycles'], ['harvests', '🎣 Harvests'], ['summary', '📊 Summary']].map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)}
            className={`px-4 py-2 rounded text-sm font-medium ${tab === id ? 'bg-blue-600 text-white' : 'bg-white border text-gray-600'}`}>
            {label}
          </button>
        ))}
        <button onClick={() => setShowCycleForm(true)}
          className="ml-auto px-4 py-2 bg-green-600 text-white rounded text-sm hover:bg-green-700">
          + New Cycle
        </button>
        <button onClick={() => setShowHarvestForm(true)}
          className="px-4 py-2 bg-yellow-500 text-white rounded text-sm hover:bg-yellow-600">
          + Log Harvest
        </button>
      </div>

      {/* Cycles Tab */}
      {tab === 'cycles' && (
        <div className="space-y-3">
          {activeCycles.length === 0 && (
            <div className="text-center py-10 bg-white rounded-lg shadow text-gray-400">
              <p className="text-4xl mb-2">🦐</p>
              <p>No active cycles. Click "+ New Cycle" to start.</p>
            </div>
          )}
          {activeCycles.map(c => (
            <div key={c.id} className="bg-white rounded-lg shadow p-4 border-l-4 border-green-500">
              <div className="flex justify-between items-start flex-wrap gap-2">
                <div>
                  <span className="font-bold text-gray-800">{c.pond_number || `Pond ${c.pond_id}`}</span>
                  <span className="ml-2 text-sm text-gray-500">Cycle #{c.cycle_number}</span>
                  <span className="ml-2 bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded">Active</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { loadSummary(c.id); setTab('summary'); }}
                    className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200">
                    View Summary
                  </button>
                  <button onClick={() => closeCycle(c.id)}
                    className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded hover:bg-gray-200">
                    Close Cycle
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
                <div><p className="text-xs text-gray-400">{t('species')}</p><p className="font-medium">{c.species}</p></div>
                <div><p className="text-xs text-gray-400">{t('area_acres')}</p><p className="font-medium">{c.area_acres} acres</p></div>
                <div><p className="text-xs text-gray-400">{t('doc')}</p>
                  <p className="font-medium text-blue-600">{Math.floor(c.doc || 0)} days</p>
                </div>
                <div><p className="text-xs text-gray-400">{t('seed_count')}</p><p className="font-medium">{c.seed_count?.toLocaleString()}</p></div>
              </div>
              <div className="mt-2 text-xs text-gray-400">
                Stocked: {new Date(c.stocking_date).toLocaleDateString()} | Target DOC: {c.target_doc} days
              </div>
              {/* DOC progress bar */}
              <div className="mt-2">
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>DOC Progress</span>
                  <span>{Math.min(100, Math.floor((c.doc / c.target_doc) * 100))}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-500 h-2 rounded-full transition-all"
                    style={{ width: `${Math.min(100, (c.doc / c.target_doc) * 100)}%` }} />
                </div>
              </div>
            </div>
          ))}

          {completedCycles.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide my-3">Completed Cycles</p>
              {completedCycles.map(c => (
                <div key={c.id} className="bg-gray-50 rounded-lg border p-4 mb-2">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-medium text-gray-700">{c.pond_number || `Pond ${c.pond_id}`}</span>
                      <span className="ml-2 text-xs text-gray-400">Cycle #{c.cycle_number} — {c.species}</span>
                    </div>
                    <button onClick={() => { loadSummary(c.id); setTab('summary'); }}
                      className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">View Summary</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Harvests Tab */}
      {tab === 'harvests' && (
        <div className="bg-white rounded-lg shadow">
          {harvests.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
              <p className="text-4xl mb-2">🎣</p>
              <p>No harvests recorded yet.</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs">
                  <th className="p-3 text-left">Date</th>
                  <th className="p-3 text-left">Pond</th>
                  <th className="p-3 text-left">Qty (kg)</th>
                  <th className="p-3 text-left">Count/kg</th>
                  <th className="p-3 text-left">Price</th>
                  <th className="p-3 text-left">Revenue</th>
                  <th className="p-3 text-left">Buyer</th>
                </tr>
              </thead>
              <tbody>
                {harvests.map((h, i) => (
                  <tr key={i} className="border-t hover:bg-gray-50">
                    <td className="p-3">{new Date(h.harvest_date).toLocaleDateString()}</td>
                    <td className="p-3">Pond {h.pond_id}</td>
                    <td className="p-3 font-medium">{h.quantity_kg} kg</td>
                    <td className="p-3">{h.count_per_kg || '-'}</td>
                    <td className="p-3">₹{h.price_per_kg}</td>
                    <td className="p-3 text-green-600 font-bold">₹{h.total_revenue?.toLocaleString()}</td>
                    <td className="p-3 text-gray-400">{h.buyer || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Summary Tab */}
      {tab === 'summary' && (
        <div>
          {!summary ? (
            <div className="text-center py-10 bg-white rounded-lg shadow text-gray-400">
              <p className="text-4xl mb-2">📊</p>
              <p>Select a cycle from the Cycles tab to view its summary.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-white rounded-lg shadow p-4">
                <h3 className="font-bold text-gray-800 mb-1">
                  {summary.cycle.species} — Cycle #{summary.cycle.cycle_number}
                </h3>
                <p className="text-xs text-gray-400">
                  Stocked: {new Date(summary.cycle.stocking_date).toLocaleDateString()} | DOC: {summary.doc} days
                </p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: t('total_cost'), value: `₹${summary.total_cost.toLocaleString()}`, color: 'text-red-600' },
                  { label: t('revenue'), value: `₹${summary.total_revenue.toLocaleString()}`, color: 'text-green-600' },
                  { label: t('profit'), value: `₹${summary.profit.toLocaleString()}`, color: summary.profit >= 0 ? 'text-green-700' : 'text-red-700' },
                  { label: t('roi'), value: `${summary.roi_percent}%`, color: summary.roi_percent >= 0 ? 'text-blue-700' : 'text-red-700' },
                ].map((s, i) => (
                  <div key={i} className="bg-white rounded-lg shadow p-4 text-center">
                    <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                    <p className="text-xs text-gray-500 mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
              <div className="bg-white rounded-lg shadow p-4">
                <h4 className="font-semibold text-gray-700 mb-3">Cost Breakdown</h4>
                <div className="space-y-2">
                  {[
                    ['Seed Cost', summary.seed_cost],
                    ['Feed Cost', summary.feed_cost],
                    ['Other Expenses', summary.other_expenses],
                  ].map(([label, val]) => (
                    <div key={label} className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">{label}</span>
                      <span className="font-medium">₹{val.toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="flex justify-between items-center text-sm font-bold border-t pt-2">
                    <span>Total Cost</span>
                    <span className="text-red-600">₹{summary.total_cost.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* New Cycle Modal */}
      {showCycleForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="font-bold text-gray-800">Start New Pond Cycle</h3>
              <button onClick={() => setShowCycleForm(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <form onSubmit={submitCycle} className="p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-600">Pond</label>
                  <select value={cycleForm.pond_id} onChange={e => setCycleForm({...cycleForm, pond_id: e.target.value})}
                    className="w-full border rounded p-2 mt-1 text-sm">
                    {ponds.map(p => <option key={p.id} value={p.id}>{p.pond_number}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-600">{t('species')}</label>
                  <select value={cycleForm.species} onChange={e => setCycleForm({...cycleForm, species: e.target.value})}
                    className="w-full border rounded p-2 mt-1 text-sm">
                    {SPECIES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-600">{t('area_acres')}</label>
                  <input type="number" step="0.1" value={cycleForm.area_acres}
                    onChange={e => setCycleForm({...cycleForm, area_acres: e.target.value})}
                    className="w-full border rounded p-2 mt-1 text-sm" required />
                </div>
                <div>
                  <label className="text-xs text-gray-600">{t('stocking_date')}</label>
                  <input type="date" value={cycleForm.stocking_date}
                    onChange={e => setCycleForm({...cycleForm, stocking_date: e.target.value})}
                    className="w-full border rounded p-2 mt-1 text-sm" required />
                </div>
                <div>
                  <label className="text-xs text-gray-600">{t('seed_count')}</label>
                  <input type="number" value={cycleForm.seed_count}
                    onChange={e => setCycleForm({...cycleForm, seed_count: e.target.value})}
                    className="w-full border rounded p-2 mt-1 text-sm" required />
                </div>
                <div>
                  <label className="text-xs text-gray-600">{t('seed_cost')} (₹)</label>
                  <input type="number" value={cycleForm.seed_cost}
                    onChange={e => setCycleForm({...cycleForm, seed_cost: e.target.value})}
                    className="w-full border rounded p-2 mt-1 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-600">Target DOC (days)</label>
                  <input type="number" value={cycleForm.target_doc}
                    onChange={e => setCycleForm({...cycleForm, target_doc: e.target.value})}
                    className="w-full border rounded p-2 mt-1 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-600">Cycle Number</label>
                  <input type="number" value={cycleForm.cycle_number}
                    onChange={e => setCycleForm({...cycleForm, cycle_number: e.target.value})}
                    className="w-full border rounded p-2 mt-1 text-sm" />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 bg-green-600 text-white py-2 rounded hover:bg-green-700">
                  Start Cycle
                </button>
                <button type="button" onClick={() => setShowCycleForm(false)}
                  className="flex-1 bg-gray-100 text-gray-600 py-2 rounded hover:bg-gray-200">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Log Harvest Modal */}
      {showHarvestForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="font-bold text-gray-800">Log Harvest</h3>
              <button onClick={() => setShowHarvestForm(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <form onSubmit={submitHarvest} className="p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-600">Cycle</label>
                  <select value={harvestForm.cycle_id} onChange={e => setHarvestForm({...harvestForm, cycle_id: e.target.value})}
                    className="w-full border rounded p-2 mt-1 text-sm" required>
                    <option value="">Select cycle</option>
                    {cycles.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.pond_number} — {c.species} #{c.cycle_number}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-600">{t('harvest_date')}</label>
                  <input type="date" value={harvestForm.harvest_date}
                    onChange={e => setHarvestForm({...harvestForm, harvest_date: e.target.value})}
                    className="w-full border rounded p-2 mt-1 text-sm" required />
                </div>
                <div>
                  <label className="text-xs text-gray-600">{t('quantity_kg')}</label>
                  <input type="number" step="0.1" value={harvestForm.quantity_kg}
                    onChange={e => setHarvestForm({...harvestForm, quantity_kg: e.target.value})}
                    className="w-full border rounded p-2 mt-1 text-sm" required />
                </div>
                <div>
                  <label className="text-xs text-gray-600">{t('price_per_kg')}</label>
                  <input type="number" step="0.01" value={harvestForm.price_per_kg}
                    onChange={e => setHarvestForm({...harvestForm, price_per_kg: e.target.value})}
                    className="w-full border rounded p-2 mt-1 text-sm" required />
                </div>
                <div>
                  <label className="text-xs text-gray-600">Count per kg</label>
                  <input type="number" value={harvestForm.count_per_kg}
                    onChange={e => setHarvestForm({...harvestForm, count_per_kg: e.target.value})}
                    className="w-full border rounded p-2 mt-1 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-600">Avg Weight (g)</label>
                  <input type="number" step="0.1" value={harvestForm.avg_weight_g}
                    onChange={e => setHarvestForm({...harvestForm, avg_weight_g: e.target.value})}
                    className="w-full border rounded p-2 mt-1 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-600">{t('buyer')}</label>
                  <input type="text" value={harvestForm.buyer}
                    onChange={e => setHarvestForm({...harvestForm, buyer: e.target.value})}
                    className="w-full border rounded p-2 mt-1 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-600">Notes</label>
                  <input type="text" value={harvestForm.notes}
                    onChange={e => setHarvestForm({...harvestForm, notes: e.target.value})}
                    className="w-full border rounded p-2 mt-1 text-sm" />
                </div>
              </div>
              {harvestForm.quantity_kg && harvestForm.price_per_kg && (
                <div className="bg-green-50 border border-green-200 rounded p-2 text-sm">
                  <span className="text-green-700 font-medium">
                    Estimated Revenue: ₹{(parseFloat(harvestForm.quantity_kg) * parseFloat(harvestForm.price_per_kg)).toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 bg-yellow-500 text-white py-2 rounded hover:bg-yellow-600">
                  Log Harvest
                </button>
                <button type="button" onClick={() => setShowHarvestForm(false)}
                  className="flex-1 bg-gray-100 text-gray-600 py-2 rounded hover:bg-gray-200">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
