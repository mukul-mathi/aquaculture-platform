import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
});

// Disease
export const analyzeDisease = (pondId, file) => {
  const form = new FormData();
  form.append('file', file);
  return API.post(`/disease/analyze?pond_id=${pondId}`, form);
};
export const getDiseaseHistory = (pondId) => API.get(`/disease/history/${pondId}`);

// Feed
export const logFeed = (data) => API.post('/feed/log', data);
export const getFeedSummary = (pondId) => API.get(`/feed/summary/${pondId}`);
export const getFeedLogs = (pondId) => API.get(`/feed/logs/${pondId}`);

// Market
export const fetchOnlinePrices = () => API.get('/market/fetch-online');
export const addMarketPrice = (data) => API.post('/market/price', data);
export const getLatestPrices = () => API.get('/market/latest');
export const getPriceTrend = (species) => API.get(`/market/trend/${species}`);

// Weather
export const getWeatherAdvisory = (lat, lon) => API.get(`/weather/advisory?lat=${lat}&lon=${lon}`);
export const getWeatherHistory = () => API.get('/weather/history');

// News & Tips
export const getLatestNews = () => API.get('/news/latest');
export const getFarmingTips = () => API.get('/news/tips');
export const getDiseaseTreatment = (disease) => API.get(`/news/disease-treatment/${encodeURIComponent(disease)}`);

// Pond & Harvest
export const getPondCycles = () => API.get('/pond/cycles');
export const createCycle = (data) => API.post('/pond/cycles', data);
export const closeCycle = (id) => API.put(`/pond/cycles/${id}/close`);
export const getCycleSummary = (id) => API.get(`/pond/cycles/${id}/summary`);
export const getHarvests = (pondId) => API.get(`/pond/harvests${pondId ? `?pond_id=${pondId}` : ''}`);
export const logHarvest = (data) => API.post('/pond/harvests', data);
export const getPonds = () => API.get('/pond/ponds');

// Water Quality
export const logWater = (data) => API.post('/water/log', data);
export const getWaterLogs = (pondId) => API.get(`/water/logs/${pondId}`);
export const getLatestWater = (pondId) => API.get(`/water/latest/${pondId}`);

// Expenses
export const addExpense = (data) => API.post('/expense/add', data);
export const getExpenses = (pondId) => API.get(`/expense/list?pond_id=${pondId}`);
export const getExpenseSummary = (pondId) => API.get(`/expense/summary/${pondId}`);

// Chat
export const askBot = (message, language, history) => API.post('/chat/ask', { message, language, history });

// Alerts
export const createAlert = (data) => API.post('/alerts/create', data);
export const listAlerts = () => API.get('/alerts/list');
export const deleteAlert = (id) => API.delete(`/alerts/${id}`);
export const checkAlerts = () => API.get('/alerts/check');
