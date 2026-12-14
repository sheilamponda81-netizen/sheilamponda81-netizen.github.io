import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { RequireAuth } from './components/RequireAuth';
import { Loading } from './components/Status';
import { AuthProvider } from './context/AuthProvider';
import { I18nProvider } from './i18n/I18nProvider';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';

// Public pages most visitors need are in the main bundle; the rest load on demand.
const DistrictPage = lazy(() => import('./pages/DistrictPage'));
const StationPage = lazy(() => import('./pages/StationPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));

/**
 * HashRouter is used so deep links (e.g. /#/station/abc) work on GitHub Pages,
 * which cannot rewrite unknown paths to index.html.
 */
export default function App() {
  return (
    <I18nProvider>
      <AuthProvider>
        <HashRouter>
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="district/:districtId" element={<DistrictPage />} />
                <Route path="station/:stationId" element={<StationPage />} />
                <Route path="login" element={<LoginPage />} />
                <Route path="dashboard" element={<RequireAuth role="staff"><DashboardPage /></RequireAuth>} />
                <Route path="admin" element={<RequireAuth role="admin"><AdminPage /></RequireAuth>} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </Suspense>
        </HashRouter>
      </AuthProvider>
    </I18nProvider>
  );
}
