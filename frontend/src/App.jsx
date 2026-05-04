import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/common/Sidebar';
import Dashboard from './pages/Dashboard';
import DiseasePage from './pages/DiseasePage';
import FeedPage from './pages/FeedPage';
import MarketPage from './pages/MarketPage';
import WeatherPage from './pages/WeatherPage';
import NewsPage from './pages/NewsPage';
import PondPage from './pages/PondPage';
import WaterPage from './pages/WaterPage';
import ExpensePage from './pages/ExpensePage';
import ChatPage from './pages/ChatPage';
import AlertsPage from './pages/AlertsPage';
import { LangProvider } from './context/LangContext';

export default function App() {
  return (
    <LangProvider>
      <BrowserRouter>
        <div className="flex h-screen bg-gray-100">
          <Sidebar />
          <main className="flex-1 overflow-auto p-4 md:p-6 mt-12 md:mt-0">
            <Routes>
              <Route path="/"        element={<Dashboard />} />
              <Route path="/disease" element={<DiseasePage />} />
              <Route path="/feed"    element={<FeedPage />} />
              <Route path="/market"  element={<MarketPage />} />
              <Route path="/weather" element={<WeatherPage />} />
              <Route path="/news"    element={<NewsPage />} />
              <Route path="/pond"    element={<PondPage />} />
              <Route path="/water"   element={<WaterPage />} />
              <Route path="/expense" element={<ExpensePage />} />
              <Route path="/chat"    element={<ChatPage />} />
              <Route path="/alerts"  element={<AlertsPage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </LangProvider>
  );
}
