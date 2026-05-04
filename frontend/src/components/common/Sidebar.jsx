import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';

const links = [
  { to: '/',        label: 'Dashboard',        icon: '🏠' },
  { to: '/disease', label: 'Disease Detection', icon: '🦠' },
  { to: '/feed',    label: 'Feed Tracker',      icon: '🐟' },
  { to: '/market',  label: 'Market Prices',     icon: '📈' },
  { to: '/weather', label: 'Weather Advisory',  icon: '⛅' },
  { to: '/news',    label: 'News & Tips',        icon: '📰' },
];

export default function Sidebar() {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile top bar */}
      <div className="md:hidden bg-blue-900 text-white flex items-center justify-between px-4 py-3 fixed top-0 left-0 right-0 z-50">
        <h1 className="text-lg font-bold">Aquaculture</h1>
        <button onClick={() => setOpen(!open)} className="text-2xl">
          {open ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile dropdown menu */}
      {open && (
        <div className="md:hidden fixed top-12 left-0 right-0 bg-blue-900 text-white z-40 shadow-lg">
          {links.map(link => (
            <Link key={link.to} to={link.to}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 border-b border-blue-800
                ${location.pathname === link.to ? 'bg-blue-600' : 'hover:bg-blue-700'}`}>
              <span>{link.icon}</span>
              <span>{link.label}</span>
            </Link>
          ))}
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden md:flex w-60 bg-blue-900 text-white flex-col p-4">
        <h1 className="text-xl font-bold mb-1">Aquaculture</h1>
        <p className="text-blue-300 text-xs mb-8">West Godavari, AP</p>
        {links.map(link => (
          <Link key={link.to} to={link.to}
            className={`flex items-center gap-3 p-3 rounded mb-1 transition-colors
              ${location.pathname === link.to ? 'bg-blue-600' : 'hover:bg-blue-700'}`}>
            <span>{link.icon}</span>
            <span className="text-sm">{link.label}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
