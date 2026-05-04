import { useState, useEffect } from 'react';
import { getLatestNews, getFarmingTips, getDiseaseTreatment } from '../services/api';
import axios from 'axios';
import Navbar from '../components/common/Navbar';

const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api' });

const COMMON_DISEASES = [
  'White Spot Syndrome (WSSV)',
  'Early Mortality Syndrome (EMS)',
  'Black Gill Disease',
  'Vibriosis',
  'Infectious Myonecrosis (IMNV)',
  'Yellow Head Disease',
  'Running Mortality Syndrome',
  'Gill Disease in Fish',
  'Columnaris Disease',
  'Aeromoniasis',
  'Red Leg Disease',
  'Fin Rot',
];

const NEWS_CATEGORIES = ['All', 'Local', 'State', 'National', 'International'];

const TIP_CATEGORIES = [
  { id: 'all', label: 'All Tips', icon: '📋' },
  { id: 'Organic Farming', label: 'Organic', icon: '🌿' },
  { id: 'Farming Techniques', label: 'Techniques', icon: '🔬' },
  { id: 'Land Suitability', label: 'Land', icon: '🌾' },
  { id: 'Water Quality', label: 'Water', icon: '💧' },
  { id: 'Feed', label: 'Feed', icon: '🐟' },
  { id: 'Disease Prevention', label: 'Disease', icon: '🦠' },
  { id: 'Harvest', label: 'Harvest', icon: '🎣' },
  { id: 'Profit', label: 'Profit', icon: '💰' },
];

const priorityColor = (p) => ({
  High: 'border-red-300 bg-red-50',
  Medium: 'border-yellow-300 bg-yellow-50',
  Low: 'border-green-300 bg-green-50',
}[p] || 'border-gray-200 bg-gray-50');

const categoryColor = (c) => ({
  'Local': 'bg-green-100 text-green-700',
  'State': 'bg-blue-100 text-blue-700',
  'National': 'bg-purple-100 text-purple-700',
  'International': 'bg-orange-100 text-orange-700',
}[c] || 'bg-gray-100 text-gray-600');

function TopNewsCard({ item }) {
  return (
    <div className="bg-white rounded-xl shadow-md border-l-4 border-l-blue-500 p-5 hover:shadow-lg transition-shadow">
      {item.image && (
        <img src={item.image} alt="" className="w-full h-44 object-cover rounded-lg mb-3"
          onError={e => e.target.style.display = 'none'} />
      )}
      <div className="flex justify-between items-center mb-2">
        <span className={`text-xs px-2 py-0.5 rounded font-semibold ${categoryColor(item.category)}`}>
          {item.category}
        </span>
        <div className="flex gap-1 items-center">
          {item.type === 'live' && (
            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block animate-pulse"></span> Live
            </span>
          )}
          {item.type === 'ai_generated' && (
            <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded">AI Summary</span>
          )}
        </div>
      </div>
      <h3 className="font-bold text-gray-800 text-base mb-2 leading-snug">{item.title}</h3>
      <p className="text-gray-500 text-sm mb-3 line-clamp-3">{item.description}</p>
      <div className="flex justify-between items-center text-xs text-gray-400">
        <span className="font-medium">{item.source}</span>
        <span>{item.published_at ? new Date(item.published_at).toLocaleDateString() : 'Today'}</span>
      </div>
      {item.url && (
        <a href={item.url} target="_blank" rel="noreferrer"
          className="mt-2 text-xs text-blue-600 hover:underline block">Read full article →</a>
      )}
    </div>
  );
}

function NewsCard({ item }) {
  return (
    <div className="bg-white rounded-lg shadow p-4 hover:shadow-md transition-shadow border-l-4 border-l-gray-300">
      <div className="flex justify-between items-center mb-2">
        <span className={`text-xs px-2 py-0.5 rounded font-medium ${categoryColor(item.category)}`}>
          {item.category}
        </span>
        {item.type === 'live' && (
          <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">Live</span>
        )}
        {item.type === 'ai_generated' && (
          <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded">AI</span>
        )}
      </div>
      <h3 className="font-semibold text-gray-800 text-sm mb-2 leading-snug">{item.title}</h3>
      <p className="text-gray-500 text-xs mb-2 line-clamp-2">{item.description}</p>
      <div className="flex justify-between items-center text-xs text-gray-400">
        <span className="font-medium">{item.source}</span>
        <span>{item.published_at ? new Date(item.published_at).toLocaleDateString() : 'Today'}</span>
      </div>
      {item.url && (
        <a href={item.url} target="_blank" rel="noreferrer"
          className="mt-1.5 text-xs text-blue-600 hover:underline block">Read more →</a>
      )}
    </div>
  );
}

export default function NewsPage() {
  const [activeTab, setActiveTab] = useState('news');
  const [news, setNews] = useState([]);
  const [tips, setTips] = useState([]);
  const [organicGuide, setOrganicGuide] = useState(null);
  const [treatment, setTreatment] = useState(null);
  const [selectedDisease, setSelectedDisease] = useState('');
  const [customDisease, setCustomDisease] = useState('');
  const [loading, setLoading] = useState(false);
  const [newsFilter, setNewsFilter] = useState('All');
  const [tipFilter, setTipFilter] = useState('all');
  const [activeSubTab, setActiveSubTab] = useState('tips');

  useEffect(() => {
    if (activeTab === 'news' && news.length === 0) loadNews();
    if (activeTab === 'tips' && tips.length === 0) loadTips();
  }, [activeTab]);

  const loadNews = async () => {
    setLoading(true);
    try {
      const res = await getLatestNews();
      setNews(res.data.news || []);
    } catch (e) { alert('Error fetching news'); }
    setLoading(false);
  };

  const loadTips = async () => {
    setLoading(true);
    try {
      const res = await getFarmingTips();
      setTips(res.data.tips || []);
    } catch (e) { alert('Error fetching tips'); }
    setLoading(false);
  };

  const loadOrganicGuide = async () => {
    setLoading(true);
    try {
      const res = await API.get('/news/organic-guide');
      setOrganicGuide(res.data);
    } catch (e) { alert('Error fetching organic guide'); }
    setLoading(false);
  };

  const loadTreatment = async () => {
    const disease = customDisease || selectedDisease;
    if (!disease) return;
    setLoading(true);
    try {
      const res = await getDiseaseTreatment(disease);
      setTreatment(res.data);
    } catch (e) { alert('Error fetching treatment'); }
    setLoading(false);
  };

  const filteredNews = newsFilter === 'All' ? news : news.filter(n => n.category === newsFilter);
  const topNews = filteredNews.slice(0, 2);
  const restNews = filteredNews.slice(2);

  const filteredTips = tipFilter === 'all' ? tips : tips.filter(t => t.category === tipFilter);
  const topTips = filteredTips.filter(t => t.priority === 'High').slice(0, 3);
  const restTips = filteredTips.filter(t => t.priority !== 'High');

  return (
    <div>
      <Navbar title="News, Tips & Disease Treatment" />

      {/* Main Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {[
          { id: 'news', label: 'Aquaculture News', icon: '📰' },
          { id: 'tips', label: 'Farming Tips', icon: '💡' },
          { id: 'disease', label: 'Disease Treatment', icon: '🦠' },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded font-medium text-sm flex items-center gap-2
              ${activeTab === tab.id ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border'}`}>
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* NEWS TAB */}
      {activeTab === 'news' && (
        <div>
          <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
            <div className="flex gap-2 flex-wrap">
              {NEWS_CATEGORIES.map(f => (
                <button key={f} onClick={() => setNewsFilter(f)}
                  className={`px-3 py-1 rounded text-sm ${newsFilter === f ? 'bg-blue-600 text-white' : 'bg-white border text-gray-600'}`}>
                  {f}
                </button>
              ))}
            </div>
            <button onClick={loadNews} disabled={loading}
              className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 disabled:opacity-50">
              {loading ? 'Loading...' : '🔄 Refresh News'}
            </button>
          </div>

          {loading && news.length === 0 && (
            <div className="text-center py-12 text-gray-400 bg-white rounded-lg shadow">
              <p className="text-5xl mb-3 animate-bounce">📰</p>
              <p className="font-medium">Fetching news from multiple sources...</p>
            </div>
          )}

          {!loading && filteredNews.length === 0 && (
            <div className="text-center py-12 text-gray-400 bg-white rounded-lg shadow">
              <p className="text-5xl mb-3">📰</p>
              <p className="font-medium">Click "Refresh News" to load latest aquaculture news</p>
              <p className="text-xs mt-1">Sources: GNews API + AI — covers Local (West Godavari), State, National & International</p>
            </div>
          )}

          {filteredNews.length > 0 && (
            <div>
              {/* Top 2 featured stories */}
              {topNews.length > 0 && (
                <div className="mb-5">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs font-bold text-white bg-blue-600 px-2 py-0.5 rounded">TOP STORIES</span>
                    <span className="text-xs text-gray-400">{filteredNews.length} articles found</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {topNews.map((item, i) => <TopNewsCard key={i} item={item} />)}
                  </div>
                </div>
              )}

              {/* Rest of news */}
              {restNews.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wide">More News</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {restNews.map((item, i) => <NewsCard key={i} item={item} />)}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TIPS TAB */}
      {activeTab === 'tips' && (
        <div>
          <div className="flex gap-2 mb-4 flex-wrap">
            <button onClick={() => setActiveSubTab('tips')}
              className={`px-4 py-2 rounded text-sm font-medium ${activeSubTab === 'tips' ? 'bg-green-600 text-white' : 'bg-white border text-gray-600'}`}>
              💡 Farming Tips
            </button>
            <button onClick={() => { setActiveSubTab('organic'); if (!organicGuide) loadOrganicGuide(); }}
              className={`px-4 py-2 rounded text-sm font-medium ${activeSubTab === 'organic' ? 'bg-green-600 text-white' : 'bg-white border text-gray-600'}`}>
              🌿 Organic Farming Guide
            </button>
          </div>

          {activeSubTab === 'tips' && (
            <div>
              <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
                <div className="flex gap-1 flex-wrap">
                  {TIP_CATEGORIES.map(c => (
                    <button key={c.id} onClick={() => setTipFilter(c.id)}
                      className={`px-2 py-1 rounded text-xs flex items-center gap-1
                        ${tipFilter === c.id ? 'bg-green-600 text-white' : 'bg-white border text-gray-600'}`}>
                      {c.icon} {c.label}
                    </button>
                  ))}
                </div>
                <button onClick={loadTips} disabled={loading}
                  className="bg-green-600 text-white px-4 py-2 rounded text-sm hover:bg-green-700 disabled:opacity-50">
                  {loading ? 'Loading...' : '🔄 Refresh Tips'}
                </button>
              </div>

              {loading && tips.length === 0 && (
                <div className="text-center py-12 text-gray-400 bg-white rounded-lg shadow">
                  <p className="text-5xl mb-3 animate-bounce">💡</p>
                  <p>Generating expert tips for today...</p>
                </div>
              )}

              {!loading && filteredTips.length === 0 && (
                <div className="text-center py-12 text-gray-400 bg-white rounded-lg shadow">
                  <p className="text-5xl mb-3">💡</p>
                  <p>Click "Refresh Tips" to get today's farming tips</p>
                </div>
              )}

              {filteredTips.length > 0 && (
                <div>
                  {/* High priority tips at top */}
                  {topTips.length > 0 && (
                    <div className="mb-5">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xs font-bold text-white bg-red-500 px-2 py-0.5 rounded">⚡ PRIORITY TIPS</span>
                        <span className="text-xs text-gray-400">Act on these first</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {topTips.map((tip, i) => (
                          <div key={i} className="rounded-xl border-2 border-red-300 bg-red-50 p-4 shadow-sm">
                            <div className="flex justify-between items-start mb-2">
                              <span className="text-xs font-medium text-gray-500">{tip.category}</span>
                              <span className="text-xs px-2 py-0.5 rounded font-medium bg-red-200 text-red-800">High</span>
                            </div>
                            <h3 className="font-bold text-gray-800 text-sm mb-2">{tip.tip}</h3>
                            <p className="text-xs text-gray-600 mb-3">{tip.detail}</p>
                            <div className="flex gap-2 flex-wrap">
                              {tip.suitable_for && (
                                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">🐟 {tip.suitable_for}</span>
                              )}
                              {tip.land_type && (
                                <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded">🌾 {tip.land_type}</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Rest of tips */}
                  {restTips.length > 0 && (
                    <div>
                      {topTips.length > 0 && (
                        <p className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wide">More Tips</p>
                      )}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {restTips.map((tip, i) => (
                          <div key={i} className={`rounded-lg border-2 p-4 ${priorityColor(tip.priority)}`}>
                            <div className="flex justify-between items-start mb-2">
                              <span className="text-xs font-medium text-gray-500">{tip.category}</span>
                              <span className={`text-xs px-2 py-0.5 rounded font-medium
                                ${tip.priority === 'Medium' ? 'bg-yellow-200 text-yellow-800' : 'bg-green-200 text-green-800'}`}>
                                {tip.priority}
                              </span>
                            </div>
                            <h3 className="font-semibold text-gray-800 text-sm mb-2">{tip.tip}</h3>
                            <p className="text-xs text-gray-600 mb-3">{tip.detail}</p>
                            <div className="flex gap-2 flex-wrap">
                              {tip.suitable_for && (
                                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">🐟 {tip.suitable_for}</span>
                              )}
                              {tip.land_type && (
                                <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded">🌾 {tip.land_type}</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeSubTab === 'organic' && (
            <div>
              {!organicGuide ? (
                <div className="text-center py-12 text-gray-400 bg-white rounded-lg shadow">
                  <p className="text-5xl mb-3">🌿</p>
                  <p>{loading ? 'Loading organic guide...' : 'Loading...'}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h3 className="font-bold text-green-800 text-lg mb-2">🌿 Organic Aquaculture Guide</h3>
                    <p className="text-green-700 text-sm">{organicGuide.introduction}</p>
                    {organicGuide.certification && (
                      <div className="mt-3 bg-white rounded p-3 border border-green-100">
                        <p className="text-xs font-medium text-green-700">📜 Certification Info:</p>
                        <p className="text-xs text-gray-600 mt-1">{organicGuide.certification}</p>
                      </div>
                    )}
                  </div>

                  {organicGuide.techniques && (
                    <div>
                      <h4 className="font-bold text-gray-700 mb-3">🔬 Farming Techniques</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {organicGuide.techniques.map((t, i) => (
                          <div key={i} className="bg-white rounded-lg shadow p-4 border-l-4 border-green-400">
                            <div className="flex justify-between items-start mb-2">
                              <h5 className="font-semibold text-gray-800">{t.name}</h5>
                              <span className={`text-xs px-2 py-0.5 rounded
                                ${t.investment === 'Low' ? 'bg-green-100 text-green-700' :
                                  t.investment === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                  'bg-red-100 text-red-700'}`}>
                                {t.investment} Investment
                              </span>
                            </div>
                            <p className="text-xs text-gray-600 mb-2">{t.description}</p>
                            <div className="flex gap-2 flex-wrap mb-2">
                              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">{t.land_type}</span>
                              <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">ROI: {t.roi}</span>
                            </div>
                            {t.steps && (
                              <div>
                                <p className="text-xs font-medium text-gray-500 mb-1">Steps:</p>
                                <ol className="text-xs text-gray-600 space-y-0.5">
                                  {t.steps.map((s, j) => (
                                    <li key={j} className="flex gap-1"><span className="text-green-600">{j+1}.</span>{s}</li>
                                  ))}
                                </ol>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {organicGuide.land_suitability && (
                    <div>
                      <h4 className="font-bold text-gray-700 mb-3">🌾 Land Suitability Guide</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {organicGuide.land_suitability.map((l, i) => (
                          <div key={i} className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                            <h5 className="font-semibold text-amber-800 mb-1">{l.land_type}</h5>
                            <p className="text-xs text-gray-600 mb-2">{l.description}</p>
                            <p className="text-xs font-medium text-gray-500">Best Technique: <span className="text-amber-700">{l.recommended_technique}</span></p>
                            <p className="text-xs font-medium text-gray-500 mt-1">Species: <span className="text-blue-700">{l.suitable_species?.join(', ')}</span></p>
                            {l.locations && (
                              <p className="text-xs text-gray-400 mt-1">📍 {l.locations?.join(', ')}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {organicGuide.organic_inputs && (
                    <div>
                      <h4 className="font-bold text-gray-700 mb-3">🌱 Organic Inputs</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {organicGuide.organic_inputs.map((inp, i) => (
                          <div key={i} className="bg-white border border-green-200 rounded-lg p-3">
                            <h5 className="font-semibold text-green-700 text-sm">{inp.input}</h5>
                            <p className="text-xs text-gray-600 mt-1">{inp.purpose}</p>
                            <p className="text-xs text-gray-500 mt-1">How: {inp.application}</p>
                            <p className="text-xs text-blue-600 mt-1">📍 {inp.source}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* DISEASE TREATMENT TAB */}
      {activeTab === 'disease' && (
        <div>
          <div className="bg-white rounded-lg shadow p-6 mb-4">
            <h3 className="font-semibold text-gray-700 mb-4">Get Natural & Chemical Treatment</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-sm text-gray-600">Select Common Disease</label>
                <select value={selectedDisease}
                  onChange={e => { setSelectedDisease(e.target.value); setCustomDisease(''); }}
                  className="w-full border rounded p-2 mt-1">
                  <option value="">-- Select disease --</option>
                  {COMMON_DISEASES.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-600">Or type any disease name</label>
                <input type="text" value={customDisease}
                  onChange={e => { setCustomDisease(e.target.value); setSelectedDisease(''); }}
                  placeholder="e.g. Red leg disease, Tail rot..."
                  className="w-full border rounded p-2 mt-1" />
              </div>
            </div>
            <button onClick={loadTreatment}
              disabled={loading || (!selectedDisease && !customDisease)}
              className="w-full bg-red-600 text-white py-2 rounded hover:bg-red-700 disabled:opacity-50">
              {loading ? 'Fetching Treatment...' : 'Get Treatments'}
            </button>
          </div>

          {treatment && !treatment.error && (
            <div className="space-y-4">
              <div className="bg-white rounded-lg shadow p-4">
                <div className="flex justify-between items-start flex-wrap gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">{treatment.disease}</h3>
                    {treatment.also_known_as && (
                      <p className="text-xs text-gray-400">Also known as: {treatment.also_known_as}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <span className={`px-3 py-1 rounded text-sm font-medium
                      ${treatment.severity === 'High' ? 'bg-red-100 text-red-700' :
                        treatment.severity === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-green-100 text-green-700'}`}>
                      {treatment.severity} Severity
                    </span>
                    {treatment.spread_risk && (
                      <span className={`px-3 py-1 rounded text-sm font-medium
                        ${treatment.spread_risk === 'High' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        Spread: {treatment.spread_risk}
                      </span>
                    )}
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Affected Species:</p>
                    <div className="flex flex-wrap gap-1">
                      {treatment.affected_species?.map((s, i) => (
                        <span key={i} className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Symptoms:</p>
                    <div className="flex flex-wrap gap-1">
                      {treatment.symptoms?.map((s, i) => (
                        <span key={i} className="bg-red-50 text-red-600 text-xs px-2 py-0.5 rounded border border-red-100">{s}</span>
                      ))}
                    </div>
                  </div>
                </div>
                {treatment.emergency_actions && (
                  <div className="mt-3 bg-red-50 border border-red-200 rounded p-3">
                    <p className="text-sm font-medium text-red-700 mb-1">⚠️ Emergency Actions:</p>
                    <ul className="text-xs text-red-600 space-y-0.5">
                      {treatment.emergency_actions.map((a, i) => (
                        <li key={i}>• {a}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h4 className="font-bold text-green-800 mb-3">🌿 Natural Treatments</h4>
                  <div className="space-y-3">
                    {treatment.natural_treatments?.map((t, i) => (
                      <div key={i} className="bg-white rounded p-3 border border-green-100">
                        <div className="flex justify-between items-start mb-1">
                          <p className="font-medium text-sm text-gray-800">{t.method}</p>
                          <div className="flex gap-1">
                            <span className={`text-xs px-1.5 py-0.5 rounded
                              ${t.effectiveness === 'High' ? 'bg-green-100 text-green-700' :
                                t.effectiveness === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                'bg-gray-100 text-gray-600'}`}>
                              {t.effectiveness}
                            </span>
                            {t.cost && (
                              <span className="text-xs px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">{t.cost} cost</span>
                            )}
                          </div>
                        </div>
                        <p className="text-xs text-gray-600">{t.detail}</p>
                        {t.preparation && (
                          <p className="text-xs text-green-600 mt-1">Prep: {t.preparation}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-bold text-blue-800 mb-3">🧪 Chemical Treatments</h4>
                  <div className="space-y-3">
                    {treatment.chemical_treatments?.map((t, i) => (
                      <div key={i} className="bg-white rounded p-3 border border-blue-100">
                        <p className="font-medium text-sm text-gray-800">{t.medicine}</p>
                        {t.active_ingredient && (
                          <p className="text-xs text-gray-400">Active: {t.active_ingredient}</p>
                        )}
                        <p className="text-xs text-gray-600 mt-1">Dosage: {t.dosage}</p>
                        <p className="text-xs text-gray-600">Frequency: {t.frequency}</p>
                        {t.duration && <p className="text-xs text-gray-600">Duration: {t.duration}</p>}
                        {t.availability && (
                          <p className="text-xs text-blue-600 mt-1">📍 {t.availability}</p>
                        )}
                        {t.caution && (
                          <p className="text-xs text-red-500 mt-1">⚠️ {t.caution}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-bold text-yellow-800 mb-2">🛡️ Prevention Tips</h4>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-1">
                  {treatment.prevention?.map((p, i) => (
                    <li key={i} className="text-sm text-yellow-700 flex items-start gap-2">
                      <span>•</span>{p}
                    </li>
                  ))}
                </ul>
              </div>

              {treatment.government_helpline && (
                <div className="bg-gray-50 border rounded-lg p-3 text-xs text-gray-600">
                  📞 {treatment.government_helpline}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
