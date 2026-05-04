import { createContext, useContext, useState } from 'react';

const LangContext = createContext();

export const TRANSLATIONS = {
  en: {
    dashboard: 'Dashboard', disease: 'Disease Detection', feed: 'Feed Tracker',
    market: 'Market Prices', weather: 'Weather Advisory', news: 'News & Tips',
    pond: 'Pond & Harvest', water: 'Water Quality', expense: 'Expenses & Profit',
    chat: 'AI Advisor', alerts: 'Price Alerts',
    subtitle: 'West Godavari, AP',
    refresh: 'Refresh', loading: 'Loading...', save: 'Save', cancel: 'Cancel',
    submit: 'Submit', delete: 'Delete', add: 'Add', close: 'Close',
    pond_number: 'Pond Number', area_acres: 'Area (Acres)', species: 'Species',
    stocking_date: 'Stocking Date', seed_count: 'Seed Count', seed_cost: 'Seed Cost (₹)',
    harvest_date: 'Harvest Date', quantity_kg: 'Quantity (kg)', price_per_kg: 'Price/kg (₹)',
    buyer: 'Buyer', doc: 'DOC (Days)', total_cost: 'Total Cost', profit: 'Profit',
    revenue: 'Revenue', roi: 'ROI %', active: 'Active', completed: 'Completed',
    ph: 'pH', dissolved_oxygen: 'Dissolved Oxygen (mg/L)', salinity: 'Salinity (ppt)',
    ammonia: 'Ammonia (mg/L)', temperature: 'Temperature (°C)', turbidity: 'Turbidity',
    normal: 'Normal', warning: 'Warning', danger: 'Danger',
    type_message: 'Type your question...', send: 'Send', speak: 'Speak',
    listening: 'Listening...', speaking: 'Speaking...',
    set_alert: 'Set Price Alert', target_price: 'Target Price (₹/kg)',
    condition_above: 'Alert when price goes above', condition_below: 'Alert when price drops below',
  },
  te: {
    dashboard: 'డాష్‌బోర్డ్', disease: 'వ్యాధి గుర్తింపు', feed: 'ఆహారం ట్రాకర్',
    market: 'మార్కెట్ ధరలు', weather: 'వాతావరణ సూచన', news: 'వార్తలు & చిట్కాలు',
    pond: 'చెరువు & పంట', water: 'నీటి నాణ్యత', expense: 'ఖర్చులు & లాభం',
    chat: 'AI సలహాదారు', alerts: 'ధర హెచ్చరికలు',
    subtitle: 'పశ్చిమ గోదావరి, AP',
    refresh: 'రిఫ్రెష్', loading: 'లోడవుతోంది...', save: 'సేవ్', cancel: 'రద్దు',
    submit: 'సమర్పించు', delete: 'తొలగించు', add: 'జోడించు', close: 'మూసివేయి',
    pond_number: 'చెరువు నంబర్', area_acres: 'విస్తీర్ణం (ఎకరాలు)', species: 'జాతి',
    stocking_date: 'నాటిన తేదీ', seed_count: 'విత్తనాల సంఖ్య', seed_cost: 'విత్తన ఖర్చు (₹)',
    harvest_date: 'పంట తేదీ', quantity_kg: 'పరిమాణం (కిలో)', price_per_kg: 'ధర/కిలో (₹)',
    buyer: 'కొనుగోలుదారు', doc: 'DOC (రోజులు)', total_cost: 'మొత్తం ఖర్చు', profit: 'లాభం',
    revenue: 'ఆదాయం', roi: 'ROI %', active: 'చురుకుగా', completed: 'పూర్తయింది',
    ph: 'pH', dissolved_oxygen: 'కరిగిన ఆక్సిజన్ (mg/L)', salinity: 'లవణీయత (ppt)',
    ammonia: 'అమ్మోనియా (mg/L)', temperature: 'ఉష్ణోగ్రత (°C)', turbidity: 'మురికితనం',
    normal: 'సాధారణం', warning: 'హెచ్చరిక', danger: 'ప్రమాదం',
    type_message: 'మీ ప్రశ్న టైప్ చేయండి...', send: 'పంపు', speak: 'మాట్లాడు',
    listening: 'వింటున్నాను...', speaking: 'మాట్లాడుతున్నాను...',
    set_alert: 'ధర హెచ్చరిక సెట్ చేయండి', target_price: 'లక్ష్య ధర (₹/కిలో)',
    condition_above: 'ధర పెరిగినప్పుడు హెచ్చరించు', condition_below: 'ధర తగ్గినప్పుడు హెచ్చరించు',
  }
};

export function LangProvider({ children }) {
  const [lang, setLang] = useState('en');
  const t = (key) => TRANSLATIONS[lang][key] || TRANSLATIONS['en'][key] || key;
  return (
    <LangContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LangContext.Provider>
  );
}

export const useLang = () => useContext(LangContext);
