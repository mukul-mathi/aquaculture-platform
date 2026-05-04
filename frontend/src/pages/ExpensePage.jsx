import { useState, useEffect } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import Navbar from '../components/common/Navbar';
import { useLang } from '../context/LangContext';

const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api' });
const CATEGORIES = ['Seed', 'Feed', 'Medicine', 'Labour', 'Electricity', 'Pond Prep', 'Equipment', 'Other'];
const COLORS = ['#3b82f6', '#22c55e', '#ef4444', '#f59e0b', '#8b5cf6', '#06b6d4', '#ec4899', '#6b7280'];

export default function ExpensePage() {
  const { t } = useLang();
  const [tab, setTab] = useState('add');
  const [summary, setSummary] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [pondId, setPondId] = useState(1);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({
    pond_id: 1, category: 'Feed', description: '', amount: '', expense_date: new Date().toISOString().slice(0,10)
  });

  useEffect(() => { loadData(); }, [pondId]);

  const loadData = async () => {
    setLoading(true);
    const [s, e] = await Promise.all([
      API.get(`/expense/summary/${pondId}`),
      API.get(`/expense/list?pond_id=${pondId}`)
    ]);
    setSummary(s.data);
    setExpenses(e.data);
    setLoading(false);
  };

  const submitExpense = async (ev) => {
    ev.preventDefault();
    await API.post('/expense/add', { ...form, pond_id: parseInt(pondId), amount: parseFloat(form.amount) });
    setMsg('Expense recorded!');
    setForm({ ...form, description: '', amount: '' });
    loadData();
    setTimeout(() => setMsg(''), 3000);
  };

  const pieData = summary?.by_category?.map(c => ({ name: c.category, value: c.total })) || [];

  return (
    <div>
      <Navbar title={`${t('expense')} Tracker`} />

      <div className="flex gap-2 mb-4 items-center flex-wrap">
        {[['add', '➕ Add Expense'], ['summary', '📊 Summary'], ['list', '📋 All Expenses']].map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)}
            className={`px-4 py-2 rounded text-sm font-medium ${tab === id ? 'bg-blue-600 text-white' : 'bg-white border text-gray-600'}`}>
            {label}
          </button>
        ))}
        <select value={pondId} onChange={e => setPondId(e.target.value)} className="ml-auto border rounded p-2 text-sm">
          {[1,2,3,4,5].map(n => <option key={n} value={n}>Pond {n}</option>)}
        </select>
      </div>

      {tab === 'add' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-5">
            <h3 className="font-semibold text-gray-700 mb-4">Record Expense — Pond {pondId}</h3>
            {msg && <p className="text-green-600 text-sm mb-3 font-medium">{msg}</p>}
            <form onSubmit={submitExpense} className="space-y-3">
              <div>
                <label className="text-xs text-gray-600">Category</label>
                <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                  className="w-full border rounded p-2 mt-1 text-sm">
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-600">Description</label>
                <input type="text" value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                  placeholder="e.g. Growout feed 40kg bag" className="w-full border rounded p-2 mt-1 text-sm" />
              </div>
              <div>
                <label className="text-xs text-gray-600">Amount (₹)</label>
                <input type="number" step="0.01" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})}
                  className="w-full border rounded p-2 mt-1 text-sm" required />
              </div>
              <div>
                <label className="text-xs text-gray-600">Date</label>
                <input type="date" value={form.expense_date} onChange={e => setForm({...form, expense_date: e.target.value})}
                  className="w-full border rounded p-2 mt-1 text-sm" />
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
                Record Expense
              </button>
            </form>
          </div>

          {/* Quick P&L */}
          {summary && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Total Spent', value: `₹${summary.total_expenses.toLocaleString()}`, color: 'text-red-600', bg: 'bg-red-50' },
                  { label: 'Revenue', value: `₹${summary.total_revenue.toLocaleString()}`, color: 'text-green-600', bg: 'bg-green-50' },
                  { label: summary.profit >= 0 ? 'Profit' : 'Loss', value: `₹${Math.abs(summary.profit).toLocaleString()}`, color: summary.profit >= 0 ? 'text-green-700' : 'text-red-700', bg: summary.profit >= 0 ? 'bg-green-50' : 'bg-red-50' },
                ].map((s, i) => (
                  <div key={i} className={`${s.bg} rounded-lg p-3 text-center border`}>
                    <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
                    <p className="text-xs text-gray-500">{s.label}</p>
                  </div>
                ))}
              </div>
              {summary.roi_percent !== 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
                  <p className="text-2xl font-bold text-blue-700">{summary.roi_percent}%</p>
                  <p className="text-xs text-blue-500">Return on Investment</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'summary' && summary && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Expenses', value: `₹${summary.total_expenses.toLocaleString()}`, color: 'text-red-600' },
              { label: 'Total Revenue', value: `₹${summary.total_revenue.toLocaleString()}`, color: 'text-green-600' },
              { label: summary.profit >= 0 ? 'Net Profit' : 'Net Loss', value: `₹${Math.abs(summary.profit).toLocaleString()}`, color: summary.profit >= 0 ? 'text-green-700' : 'text-red-700' },
              { label: 'ROI', value: `${summary.roi_percent}%`, color: 'text-blue-700' },
            ].map((s, i) => (
              <div key={i} className="bg-white rounded-lg shadow p-4 text-center">
                <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-gray-500 mt-1">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-lg shadow p-4">
              <h4 className="font-semibold text-gray-700 mb-3">By Category</h4>
              {summary.by_category.map((c, i) => (
                <div key={i} className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="text-sm text-gray-700">{c.category}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-medium">₹{c.total.toLocaleString()}</span>
                    <span className="text-xs text-gray-400 ml-2">
                      ({summary.total_expenses > 0 ? Math.round(c.total / summary.total_expenses * 100) : 0}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
            {pieData.length > 0 && (
              <div className="bg-white rounded-lg shadow p-4">
                <h4 className="font-semibold text-gray-700 mb-3">Expense Distribution</h4>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value">
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'list' && (
        <div className="bg-white rounded-lg shadow overflow-x-auto">
          {expenses.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
              <p className="text-3xl mb-2">📋</p>
              <p>No expenses recorded yet</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs">
                  <th className="p-3 text-left">Date</th>
                  <th className="p-3 text-left">Category</th>
                  <th className="p-3 text-left">Description</th>
                  <th className="p-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((e, i) => (
                  <tr key={i} className="border-t hover:bg-gray-50">
                    <td className="p-3">{new Date(e.expense_date).toLocaleDateString()}</td>
                    <td className="p-3">
                      <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded">{e.category}</span>
                    </td>
                    <td className="p-3 text-gray-600">{e.description || '-'}</td>
                    <td className="p-3 text-right font-medium text-red-600">₹{e.amount.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-50 font-bold">
                  <td colSpan="3" className="p-3 text-right">Total:</td>
                  <td className="p-3 text-right text-red-600">
                    ₹{expenses.reduce((s, e) => s + e.amount, 0).toLocaleString()}
                  </td>
                </tr>
              </tfoot>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
