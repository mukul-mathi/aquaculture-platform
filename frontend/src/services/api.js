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
