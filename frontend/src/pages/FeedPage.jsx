import { useState, useEffect } from 'react';
import { logFeed, getFeedSummary, getFeedLogs } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import Navbar from '../components/common/Navbar';

export default function FeedPage() {
  const [pondId] = useState(1);
  const [form, setForm] = useState({ pond_id: 1, feed_brand: '', quantity_kg: '', cost_per_kg: '' });
  const [summary, setSummary] = useState(null);
  const [logs, setLogs] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const [sumRes, logRes] = await Promise.all([getFeedSummary(pondId), getFeedLogs(pondId)]);
    setSummary(sumRes.data);
    setLogs(logRes.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await logFeed({ ...form, pond_id: pondId, quantity_kg: parseFloat(form.quantity_kg), cost_per_kg: parseFloat(form.cost_per_kg) });
    setMessage('Feed logged successfully!');
    setForm({ ...form, feed_brand: '', quantity_kg: '', cost_per_kg: '' });
    loadData();
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <div>
      <Navbar title="Feed Tracker" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {summary && [
          { label: 'Total Feed (kg)', value: parseFloat(summary.total_feed_kg || 0).toFixed(1) },
          { label: 'Total Cost (₹)', value: parseFloat(summary.total_cost || 0).toFixed(2) },
          { label: 'Avg Cost/kg (₹)', value: parseFloat(summary.avg_cost_per_kg || 0).toFixed(2) },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-lg shadow p-4 text-center">
            <p className="text-2xl font-bold text-blue-600">{s.value}</p>
            <p className="text-sm text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-gray-700 mb-4">Log Feed</h3>
          {message && <p className="text-green-600 text-sm mb-3">{message}</p>}
          <form onSubmit={handleSubmit} className="space-y-3">
            {[
              { label: 'Feed Brand', key: 'feed_brand', type: 'text' },
              { label: 'Quantity (kg)', key: 'quantity_kg', type: 'number' },
              { label: 'Cost per kg (₹)', key: 'cost_per_kg', type: 'number' },
            ].map(f => (
              <div key={f.key}>
                <label className="text-sm text-gray-600">{f.label}</label>
                <input type={f.type} value={form[f.key]}
                  onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                  className="w-full border rounded p-2 mt-1" required />
              </div>
            ))}
            <button type="submit" className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700">
              Log Feed
            </button>
          </form>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-gray-700 mb-4">Feed Usage Chart</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={logs.slice(0, 10).reverse()}>
              <XAxis dataKey="feed_brand" tick={{ fontSize: 10 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="quantity_kg" fill="#3b82f6" name="Qty (kg)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
