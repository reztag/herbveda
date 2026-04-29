import { Routes, Route, useLocation } from 'react-router-dom';
import HomePage from './pages/HomePage';
import CategoryPage from './pages/CategoryPage';
import PlantDetailPage from './pages/PlantDetailPage';
import SearchResultsPage from './pages/SearchResultsPage';
import LoginPage from './pages/LoginPage';
import NearbyNurseries from './pages/NearbyNurseries';
import Identify from './pages/Identify';
import ProtectedRoute from './components/ProtectedRoute';
import AskVedaChat from './components/AskVedaChat';
import Sidebar from './components/Sidebar';

function App() {
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';

  return (
    <div className="min-h-screen bg-[var(--canvas)]">
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <div className="flex h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(224,242,208,0.9),_transparent_28%),linear-gradient(180deg,#fbf7ee_0%,#f7efdf_50%,#fbf5eb_100%)]">
                <Sidebar />
                <main className="relative flex-1 overflow-y-auto">
                  <div className="botanical-noise pointer-events-none absolute inset-0 opacity-30" />
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/nearby-nurseries" element={<NearbyNurseries />} />
                    <Route path="/identify" element={<Identify />} />
                    <Route path="/category/:categoryName" element={<CategoryPage />} />
                    <Route path="/plant/:id" element={<PlantDetailPage />} />
                    <Route path="/search" element={<SearchResultsPage />} />
                  </Routes>
                </main>
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
      {!isLoginPage ? <AskVedaChat /> : null}
    </div>
  );
}

export default App;
