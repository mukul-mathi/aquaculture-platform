import { useState, useEffect } from 'react';
import { getWeatherAdvisory, getWeatherHistory } from '../services/api';
import Navbar from '../components/common/Navbar';

// Default: Bhimavaram, West Godavari
const DEFAULT_LAT = 16.5449;
const DEFAULT_LON = 81.5212;

export default function WeatherPage() {
  const [lat, setLat] = useState(DEFAULT_LAT);
  const [lon, setLon] = useState(DEFAULT_LON);
  const [advisory, setAdvisory] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [locationName, setLocationName] = useState('');

  useEffect(() => { loadHistory(); }, []);

  const fetchAdvisory = async () => {
    setLoading(true);
    try {
      const res = await getWeatherAdvisory(lat, lon);
      setAdvisory(res.data);
    } catch (e) {
      alert('Error fetching weather. Check your API key.');
    }
    setLoading(false);
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation not supported by your browser');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6));
        setLon(pos.coords.longitude.toFixed(6));
        setLocationName('My Current Location');
      },
      () => alert('Unable to retrieve your location')
    );
  };

  const loadHistory = async () => {
    const res = await getWeatherHistory();
    setHistory(res.data);
  };

  return (
    <div>
      <Navbar title="Weather Advisory" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-gray-700 mb-4">Farm Location</h3>

          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="text-sm text-gray-600">Latitude</label>
              <input
                type="number"
                step="0.0001"
                value={lat}
                onChange={e => setLat(e.target.value)}
                className="w-full border rounded p-2 mt-1 text-sm"
                placeholder="e.g. 16.5449"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Longitude</label>
              <input
                type="number"
                step="0.0001"
                value={lon}
                onChange={e => setLon(e.target.value)}
                className="w-full border rounded p-2 mt-1 text-sm"
                placeholder="e.g. 81.5212"
              />
            </div>
          </div>

          {locationName && (
            <p className="text-green-600 text-xs mb-2">📍 {locationName}</p>
          )}

          <button
            onClick={useMyLocation}
            className="w-full bg-gray-100 text-gray-700 py-2 rounded hover:bg-gray-200 mb-3 text-sm border"
          >
            📍 Use My Current Location
          </button>

          <div className="bg-blue-50 rounded p-3 mb-3 text-xs text-blue-700">
            <p className="font-medium mb-1">Quick Locations (West Godavari):</p>
            <div className="grid grid-cols-2 gap-1">
              {[
                { name: 'Bhimavaram', lat: 16.5449, lon: 81.5212 },
                { name: 'Tadepalligudem', lat: 16.8144, lon: 81.5237 },
                { name: 'Narasapuram', lat: 16.4333, lon: 81.6833 },
                { name: 'Palakol', lat: 16.5167, lon: 81.7333 },
              ].map(loc => (
                <button
                  key={loc.name}
                  onClick={() => { setLat(loc.lat); setLon(loc.lon); setLocationName(loc.name); }}
                  className="text-left px-2 py-1 rounded hover:bg-blue-100 truncate"
                >
                  {loc.name}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={fetchAdvisory}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Fetching...' : 'Get Today\'s Advisory'}
          </button>

          {advisory && (
            <div className="mt-4">
              <div className="grid grid-cols-2 gap-3 mb-4">
                {[
                  { label: 'Temperature', value: `${advisory.weather.temperature}°C`, icon: '🌡️' },
                  { label: 'Humidity', value: `${advisory.weather.humidity}%`, icon: '💧' },
                  { label: 'Wind Speed', value: `${advisory.weather.wind_speed} m/s`, icon: '💨' },
                  { label: 'Condition', value: advisory.weather.condition, icon: '⛅' },
                ].map(w => (
                  <div key={w.label} className="bg-blue-50 rounded p-3 text-center">
                    <p className="text-lg">{w.icon}</p>
                    <p className="font-semibold text-sm">{w.value}</p>
                    <p className="text-xs text-gray-500">{w.label}</p>
                  </div>
                ))}
              </div>
              <div className="bg-green-50 border border-green-200 rounded p-4">
                <h4 className="font-semibold text-green-800 mb-2">AI Advisory</h4>
                <p className="text-green-700 text-sm whitespace-pre-line">{advisory.advisory}</p>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-gray-700 mb-4">Recent Weather History</h3>
          {history.length === 0 ? (
            <p className="text-gray-400 text-sm">No history yet.</p>
          ) : (
            <div className="space-y-3">
              {history.map((h, i) => (
                <div key={i} className="border rounded p-3 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>{h.temperature}°C — {h.weather_condition}</span>
                    <span className="text-xs text-gray-400">{new Date(h.logged_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{h.ai_advisory}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
