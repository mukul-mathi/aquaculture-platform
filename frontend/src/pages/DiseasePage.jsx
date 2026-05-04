import { useState } from 'react';
import { analyzeDisease, getDiseaseHistory } from '../services/api';
import Navbar from '../components/common/Navbar';

export default function DiseasePage() {
  const [pondId, setPondId] = useState(1);
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true);
    try {
      const res = await analyzeDisease(pondId, file);
      setResult(res.data);
    } catch (e) {
      alert('Error analyzing image');
    }
    setLoading(false);
  };

  const loadHistory = async () => {
    const res = await getDiseaseHistory(pondId);
    setHistory(res.data);
  };

  const severityColor = (s) => ({
    High: 'text-red-600', Medium: 'text-yellow-600', Low: 'text-green-600'
  }[s] || 'text-gray-600');

  return (
    <div>
      <Navbar title="Disease Detection" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-gray-700 mb-4">Upload Image for Analysis</h3>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-600">Pond ID</label>
              <input type="number" value={pondId} onChange={e => setPondId(e.target.value)}
                className="w-full border rounded p-2 mt-1" />
            </div>
            <div>
              <label className="text-sm text-gray-600">Upload Photo</label>
              <input type="file" accept="image/*" onChange={e => setFile(e.target.files[0])}
                className="w-full border rounded p-2 mt-1" />
            </div>
            <button onClick={handleAnalyze} disabled={loading || !file}
              className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50">
              {loading ? 'Analyzing...' : 'Analyze with AI'}
            </button>
          </div>
          {result && (
            <div className="mt-4 p-4 bg-gray-50 rounded border">
              <p className="font-semibold text-gray-700">{result.disease_name}</p>
              <p className={`text-sm font-medium ${severityColor(result.severity)}`}>
                Severity: {result.severity}
              </p>
              <p className="text-sm text-gray-600 mt-2 whitespace-pre-line">{result.ai_response}</p>
            </div>
          )}
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-gray-700">Detection History</h3>
            <button onClick={loadHistory} className="text-sm text-blue-600 hover:underline">Load</button>
          </div>
          {history.length === 0 ? (
            <p className="text-gray-400 text-sm">No history yet. Click Load.</p>
          ) : (
            <div className="space-y-3">
              {history.map((h, i) => (
                <div key={i} className="border rounded p-3 text-sm">
                  <p className="font-medium">{h.disease_name}</p>
                  <p className={severityColor(h.severity)}>Severity: {h.severity}</p>
                  <p className="text-gray-400 text-xs">{new Date(h.detected_at).toLocaleString()}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
