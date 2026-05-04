import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useLang } from '../../context/LangContext';

export default function Sidebar() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const { t, lang, setLang } = useLang();

  const links = [
    { to: '/',        label: t('dashboard'), icon: '🏠' },
    { to: '/disease', label: t('disease'),   icon: '🦠' },
    { to: '/feed',    label: t('feed'),      icon: '🐟' },
    { to: '/market',  label: t('market'),    icon: '📈' },
    { to: '/weather', label: t('weather'),   icon: '⛅' },
    { to: '/news',    label: t('news'),      icon: '📰' },
    { to: '/pond',    label: t('pond'),      icon: '🌊' },
    { to: '/water',   label: t('water'),     icon: '💧' },
    { to: '/expense', label: t('expense'),   icon: '💰' },
    { to: '/chat',    label: t('chat'),      icon: '🤖' },
    { to: '/alerts',  label: t('alerts'),    icon: '🔔' },
  ];

  const LangToggle = () => (
    <div className="flex rounded overflow-hidden border border-blue-600 mt-1 mb-1">
      <button onClick={() => setLang('en')}
        className={`flex-1 py-1 text-xs font-medium ${lang === 'en' ? 'bg-blue-600 text-white' : 'text-blue-300 hover:bg-blue-800'}`}>
        EN
      </button>
      <button onClick={() => setLang('te')}
        className={`flex-1 py-1 text-xs font-medium ${lang === 'te' ? 'bg-blue-600 text-white' : 'text-blue-300 hover:bg-blue-800'}`}>
        తె
      </button>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="md:hidden bg-blue-900 text-white flex items-center justify-between px-4 py-3 fixed top-0 left-0 right-0 z-50">
        <h1 className="text-lg font-bold">Aquaculture</h1>
        <div className="flex items-center gap-2">
          <div className="flex rounded overflow-hidden border border-blue-600">
            <button onClick={() => setLang('en')}
              className={`px-2 py-0.5 text-xs ${lang === 'en' ? 'bg-blue-600 text-white' : 'text-blue-300'}`}>EN</button>
            <button onClick={() => setLang('te')}
              className={`px-2 py-0.5 text-xs ${lang === 'te' ? 'bg-blue-600 text-white' : 'text-blue-300'}`}>తె</button>
          </div>
          <button onClick={() => setOpen(!open)} className="text-2xl">
            {open ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div className="md:hidden fixed top-12 left-0 right-0 bg-blue-900 text-white z-40 shadow-lg max-h-[80vh] overflow-y-auto">
          {links.map(link => (
            <Link key={link.to} to={link.to}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 border-b border-blue-800
                ${location.pathname === link.to ? 'bg-blue-600' : 'hover:bg-blue-700'}`}>
              <span>{link.icon}</span>
              <span className="text-sm">{link.label}</span>
            </Link>
          ))}
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden md:flex w-56 bg-blue-900 text-white flex-col p-3 overflow-y-auto">
        <h1 className="text-lg font-bold mb-0.5">Aquaculture</h1>
        <p className="text-blue-300 text-xs mb-2">{t('subtitle')}</p>
        <LangToggle />
        <div className="space-y-0.5 mt-1">
          {links.map(link => (
            <Link key={link.to} to={link.to}
              className={`flex items-center gap-2 p-2.5 rounded transition-colors text-sm
                ${location.pathname === link.to ? 'bg-blue-600' : 'hover:bg-blue-700'}`}>
              <span>{link.icon}</span>
              <span>{link.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
