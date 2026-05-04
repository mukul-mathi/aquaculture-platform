import { useState, useEffect } from 'react';
import { fetchOnlinePrices, addMarketPrice, getLatestPrices, getPriceTrend } from '../services/api';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import Navbar from '../components/common/Navbar';

const SPECIES = ['Vannamei Shrimp', 'Tiger Prawn', 'Rohu', 'Catla', 'Tilapia', 'Pomfret', 'Crab'];
const COUNTS = ['20', '30', '40', '50', '60', '70', '80', '90', '100', '110', '120', '130', '140', '150', 'N/A'];
const MARKETS = ['Bhimavaram', 'Kakinada', 'Rajahmundry', 'Tadepalligudem', 'Narasapuram'];

const reliabilityColor = (r) => ({
  'Very High': 'bg-green-100 text-green-700',
  'High': 'bg-blue-100 text-blue-700',
  'Medium': 'bg-yellow-100 text-yellow-700',
}[r] || 'bg-gray-100 text-gray-700');

const countBadgeColor = (count) => {
  if (!count || count === 'N/A') return 'bg-gray-100 text-gray-600';
  const num = parseInt(count.replace('U/', '').split('/')[0]);
  if (num <= 15) return 'bg-purple-100 text-purple-700';
  if (num <= 30) return 'bg-blue-100 text-blue-700';
  if (num <= 50) return 'bg-green-100 text-green-700';
  return 'bg-orange-100 text-orange-700';
};

export default function MarketPage() {
  const [onlinePrices, setOnlinePrices] = useState([]);
  const [insights, setInsights] = useState('');
  const [sourceCounts, setSourceCounts] = useState({});
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ species: 'Vannamei Shrimp', count_per_kg: 'U/10', price_per_kg: '', market_location: 'Bhimavaram' });
  const [latest, setLatest] = useState([]);
  const [trend, setTrend] = useState([]);
  const [selectedSpecies, setSelectedSpecies] = useState('Vannamei Shrimp');
  const [selectedCount, setSelectedCount] = useState('');
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('online');
  const [groupBySpecies, setGroupBySpecies] = useState(true);

  useEffect(() => { loadLatest(); }, []);
  useEffect(() => { loadTrend(selectedSpecies, selectedCount); }, [selectedSpecies, selectedCount]);

  const loadLatest = async () => {
    const res = await getLatestPrices();
    setLatest(res.data);
  };

  const loadTrend = async (species, count) => {
    const url = count ? `/market/trend/${species}?count_per_kg=${count}` : `/market/trend/${species}`;
    const res = await getPriceTrend(species);
    setTrend(res.data.reverse());
  };

  const handleFetchOnline = async () => {
    setLoading(true);
    try {
      const res = await fetchOnlinePrices();
      setOnlinePrices(res.data.prices || []);
      setInsights(res.data.insights || '');
      setSourceCounts(res.data.source_counts || {});
      loadLatest();
    } catch (e) {
      alert('Error fetching online prices');
    }
    setLoading(false);
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    await addMarketPrice({ ...form, price_per_kg: parseFloat(form.price_per_kg) });
    setMessage('Price recorded!');
    setForm({ ...form, price_per_kg: '' });
    loadLatest();
    setTimeout(() => setMessage(''), 3000);
  };

  // Group prices by species
  const groupedPrices = onlinePrices.reduce((acc, p) => {
    const key = p.species;
    if (!acc[key]) acc[key] = [];
    acc[key].push(p);
    return acc;
  }, {});

  const isShrimp = (species) => ['Vannamei Shrimp', 'Tiger Prawn'].includes(species);

  return (
    <div>
      <Navbar title="Market Prices" />

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {['online', 'manual', 'trend'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded font-medium text-sm capitalize ${activeTab === tab ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border'}`}>
            {tab === 'online' ? 'Live Prices' : tab === 'manual' ? 'Manual Entry' : 'Price Trends'}
          </button>
        ))}
      </div>

      {/* Online Prices Tab */}
      {activeTab === 'online' && (
        <div className="space-y-4">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="font-semibold text-gray-700">Live Market Prices — Count Wise</h3>
                <p className="text-xs text-gray-400">Shrimp/Prawn prices vary by count per kg (size)</p>
              </div>
              <div className="flex gap-2 items-center">
                <button onClick={() => setGroupBySpecies(!groupBySpecies)}
                  className="text-xs border rounded px-3 py-1 text-gray-600 hover:bg-gray-50">
                  {groupBySpecies ? 'Flat View' : 'Group by Species'}
                </button>
                <button onClick={handleFetchOnline} disabled={loading}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50 text-sm">
                  {loading ? 'Fetching...' : 'Fetch Latest Prices'}
                </button>
              </div>
            </div>

            {/* Count guide */}
            <div className="bg-blue-50 rounded p-3 mb-4 text-xs text-blue-700">
              <p className="font-medium mb-1">Count per kg = number of shrimp/prawn pieces in 1 kg</p>
              <p>Count 20 = 20 pieces/kg (biggest, highest price) → Count 150 = 150 pieces/kg (smallest, lowest price)</p>
            </div>

            {/* Source badges */}
            {Object.keys(sourceCounts).length > 0 && (
              <div className="flex gap-2 flex-wrap mb-4">
                {Object.entries(sourceCounts).map(([source, count]) => (
                  <span key={source} className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
                    {source}: {count} records
                  </span>
                ))}
              </div>
            )}

            {onlinePrices.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <p className="text-4xl mb-2">📊</p>
                <p>Click "Fetch Latest Prices" to get count-wise market data</p>
              </div>
            ) : groupBySpecies ? (
              <div className="space-y-4">
                {Object.entries(groupedPrices).map(([species, entries]) => (
                  <div key={species} className="border rounded-lg overflow-hidden">
                    <div className={`px-4 py-2 font-semibold text-sm flex justify-between items-center
                      ${isShrimp(species) ? 'bg-blue-600 text-white' : 'bg-gray-600 text-white'}`}>
                      <span>{species}</span>
                      <span className="text-xs opacity-75">{entries[0].market_location} — {entries[0].district}</span>
                    </div>
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gray-50 text-gray-500 text-xs">
                          {isShrimp(species) && <th className="p-2 text-left">Count/kg</th>}
                          <th className="p-2 text-left">Price/kg</th>
                          <th className="p-2 text-left">Min</th>
                          <th className="p-2 text-left">Max</th>
                          <th className="p-2 text-left">Market</th>
                          <th className="p-2 text-left">Source</th>
                        </tr>
                      </thead>
                      <tbody>
                        {entries.map((p, i) => (
                          <tr key={i} className="border-t hover:bg-gray-50">
                            {isShrimp(species) && (
                              <td className="p-2">
                                <span className={`text-xs font-bold px-2 py-0.5 rounded ${countBadgeColor(p.count_per_kg)}`}>
                                  {p.count_per_kg}
                                </span>
                              </td>
                            )}
                                <td className="p-2 text-green-600 font-bold">₹{p.price_per_kg}</td>
                            <td className="p-2 text-gray-400 text-xs">₹{p.min_price}</td>
                            <td className="p-2 text-gray-400 text-xs">₹{p.max_price}</td>
                            <td className="p-2 text-gray-600">{p.market_location}</td>
                            <td className="p-2">
                              <span className={`text-xs px-1.5 py-0.5 rounded ${reliabilityColor(p.reliability)}`}>
                                {p.source}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 text-gray-600 text-left text-xs">
                      <th className="p-2">Species</th>
                      <th className="p-2">Count/kg</th>
                      <th className="p-2">Price/kg</th>
                      <th className="p-2">Min-Max</th>
                      <th className="p-2">Market</th>
                      <th className="p-2">Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {onlinePrices.map((p, i) => (
                      <tr key={i} className="border-b hover:bg-gray-50">
                        <td className="p-2 font-medium">{p.species}</td>
                        <td className="p-2">
                          <span className={`text-xs px-2 py-0.5 rounded font-medium ${countBadgeColor(p.count_per_kg)}`}>
                            {p.count_per_kg}
                          </span>
                        </td>
                        <td className="p-2 text-green-600 font-bold">₹{p.price_per_kg}</td>
                        <td className="p-2 text-gray-400 text-xs">₹{p.min_price} - ₹{p.max_price}</td>
                        <td className="p-2">{p.market_location}</td>
                        <td className="p-2 text-xs text-gray-400">{p.source}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* AI Insights */}
          {insights && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-semibold text-green-800 mb-2">AI Market Insights</h4>
              <p className="text-green-700 text-sm whitespace-pre-line">{insights}</p>
            </div>
          )}
        </div>
      )}

      {/* Manual Entry Tab */}
      {activeTab === 'manual' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-semibold text-gray-700 mb-4">Add Price Manually</h3>
            {message && <p className="text-green-600 text-sm mb-3">{message}</p>}
            <form onSubmit={handleManualSubmit} className="space-y-3">
              <div>
                <label className="text-sm text-gray-600">Species</label>
                <select value={form.species} onChange={e => setForm({ ...form, species: e.target.value })}
                  className="w-full border rounded p-2 mt-1">
                  {SPECIES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-600">Count per kg <span className="text-gray-400">(for shrimp/prawn)</span></label>
                <select value={form.count_per_kg} onChange={e => setForm({ ...form, count_per_kg: e.target.value })}
                  className="w-full border rounded p-2 mt-1">
                  {COUNTS.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-600">Price per kg (₹)</label>
                <input type="number" step="0.01" value={form.price_per_kg}
                  onChange={e => setForm({ ...form, price_per_kg: e.target.value })}
                  className="w-full border rounded p-2 mt-1" required />
              </div>
              <div>
                <label className="text-sm text-gray-600">Market Location</label>
                <select value={form.market_location} onChange={e => setForm({ ...form, market_location: e.target.value })}
                  className="w-full border rounded p-2 mt-1">
                  {MARKETS.map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              <button type="submit" className="w-full bg-yellow-500 text-white py-2 rounded hover:bg-yellow-600">
                Record Price
              </button>
            </form>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h4 className="font-medium text-gray-600 mb-3">Recently Recorded</h4>
            <div className="space-y-2">
              {latest.map((p, i) => (
                <div key={i} className="flex justify-between items-center text-sm border-b pb-1">
                  <div>
                    <span className="font-medium">{p.species}</span>
                    {p.count_per_kg && p.count_per_kg !== 'N/A' && (
                      <span className={`ml-2 text-xs px-1.5 py-0.5 rounded ${countBadgeColor(p.count_per_kg)}`}>
                        {p.count_per_kg}
                      </span>
                    )}
                  </div>
                  <span className="text-green-600 font-bold">₹{p.price_per_kg}/kg</span>
                  <span className="text-gray-400 text-xs">{p.market_location}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Trend Tab */}
      {activeTab === 'trend' && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
            <h3 className="font-semibold text-gray-700">Price Trend</h3>
            <div className="flex gap-2">
              <select value={selectedSpecies} onChange={e => setSelectedSpecies(e.target.value)}
                className="border rounded p-1 text-sm">
                {SPECIES.map(s => <option key={s}>{s}</option>)}
              </select>
              <select value={selectedCount} onChange={e => setSelectedCount(e.target.value)}
                className="border rounded p-1 text-sm">
                <option value="">All counts</option>
                {COUNTS.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trend}>
              <XAxis dataKey="recorded_at" tick={{ fontSize: 9 }}
                tickFormatter={v => new Date(v).toLocaleDateString()} />
              <YAxis />
              <Tooltip formatter={(v) => `₹${v}`}
                labelFormatter={(l) => new Date(l).toLocaleDateString()} />
              <Line type="monotone" dataKey="price_per_kg" stroke="#f59e0b"
                name="Price (₹/kg)" dot={true} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
