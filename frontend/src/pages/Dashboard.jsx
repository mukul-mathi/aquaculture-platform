import { Link } from 'react-router-dom';
import { useLang } from '../context/LangContext';

export default function Dashboard() {
  const { t } = useLang();

  const modules = [
    { to: '/disease', label: t('disease'),   icon: '🦠', desc: 'Upload photo to detect shrimp/fish disease using AI', color: 'bg-red-50 border-red-200' },
    { to: '/feed',    label: t('feed'),       icon: '🐟', desc: 'Track daily feed usage and calculate costs', color: 'bg-green-50 border-green-200' },
    { to: '/market',  label: t('market'),     icon: '📈', desc: 'Monitor prawn/fish prices at local markets', color: 'bg-yellow-50 border-yellow-200' },
    { to: '/weather', label: t('weather'),    icon: '⛅', desc: "Get AI farming advice based on today's weather", color: 'bg-blue-50 border-blue-200' },
    { to: '/news',    label: t('news'),       icon: '📰', desc: 'Live aquaculture news, farming tips & disease treatments', color: 'bg-purple-50 border-purple-200' },
    { to: '/pond',    label: t('pond'),       icon: '🌊', desc: 'Track pond cycles, DOC progress and harvest records', color: 'bg-cyan-50 border-cyan-200' },
    { to: '/water',   label: t('water'),      icon: '💧', desc: 'Monitor pH, DO, salinity, ammonia with alerts', color: 'bg-teal-50 border-teal-200' },
    { to: '/expense', label: t('expense'),    icon: '💰', desc: 'Track expenses and calculate profit per cycle', color: 'bg-emerald-50 border-emerald-200' },
    { to: '/chat',    label: t('chat'),       icon: '🤖', desc: 'Ask anything in English or Telugu — voice support', color: 'bg-indigo-50 border-indigo-200' },
    { to: '/alerts',  label: t('alerts'),     icon: '🔔', desc: 'Get notified when shrimp/fish prices hit your target', color: 'bg-orange-50 border-orange-200' },
  ];

  return (
    <div>
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Aquaculture Platform</h2>
        <p className="text-gray-500 mt-1">{t('subtitle')} — Smart Farming Tools</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {modules.map(m => (
          <Link key={m.to} to={m.to}
            className={`border rounded-lg p-5 hover:shadow-md transition-shadow ${m.color}`}>
            <div className="text-3xl mb-2">{m.icon}</div>
            <h3 className="text-base font-semibold text-gray-800">{m.label}</h3>
            <p className="text-gray-600 text-xs mt-1">{m.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
