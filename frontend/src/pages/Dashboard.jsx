import { Link } from 'react-router-dom';

const modules = [
  { to: '/disease', label: 'Disease Detection', icon: '🦠', desc: 'Upload photo to detect shrimp/fish disease using AI', color: 'bg-red-50 border-red-200' },
  { to: '/feed',    label: 'Feed Tracker',       icon: '🐟', desc: 'Track daily feed usage and calculate costs', color: 'bg-green-50 border-green-200' },
  { to: '/market',  label: 'Market Prices',      icon: '📈', desc: 'Monitor prawn/fish prices at local markets', color: 'bg-yellow-50 border-yellow-200' },
  { to: '/weather', label: 'Weather Advisory',   icon: '⛅', desc: 'Get AI farming advice based on today\'s weather', color: 'bg-blue-50 border-blue-200' },
  { to: '/news',    label: 'News & Farming Tips', icon: '📰', desc: 'Live aquaculture news, farming tips & disease treatments', color: 'bg-purple-50 border-purple-200' },
];

export default function Dashboard() {
  return (
    <div>
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Aquaculture Platform</h2>
        <p className="text-gray-500 mt-1">West Godavari, Andhra Pradesh — Smart Farming Tools</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {modules.map(m => (
          <Link key={m.to} to={m.to}
            className={`border rounded-lg p-6 hover:shadow-md transition-shadow ${m.color}`}>
            <div className="text-4xl mb-3">{m.icon}</div>
            <h3 className="text-lg font-semibold text-gray-800">{m.label}</h3>
            <p className="text-gray-600 text-sm mt-1">{m.desc}</p>
          </Link>
        ))}
      </div>
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-blue-700 text-sm font-medium">Coming Soon: Water Quality Logs & Harvest Records</p>
        <p className="text-blue-600 text-xs mt-1">The logging module will be added in a future update — all existing data will be preserved.</p>
      </div>
    </div>
  );
}
