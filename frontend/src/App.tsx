import { HashRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ui';
import { HomePage } from './pages/HomePage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { CreateAuctionPage } from './pages/CreateAuctionPage';
import { AuctionDetailPage } from './pages/AuctionDetailPage';
import { DashboardPage } from './pages/DashboardPage';
import { AdminPage } from './pages/AdminPage';

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/auctions/:id" element={<AuctionDetailPage />} />
              <Route
                path="/create"
                element={
                  <ProtectedRoute>
                    <CreateAuctionPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </main>
          <footer className="border-t border-line py-8">
            <div className="container-page flex flex-col items-center justify-between gap-2 text-xs text-muted sm:flex-row">
              <span className="font-display text-sm text-ink">Hammer Auction House</span>
              <span>Public ascending auctions · demo build</span>
            </div>
          </footer>
        </div>
      </AuthProvider>
    </HashRouter>
  );
}
