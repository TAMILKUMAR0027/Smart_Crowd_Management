import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';

import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';

import EventsPage from './pages/EventsPage';
import LocationPage from './pages/location/LocationPage';
import LocationDistrictPage from './pages/location/LocationDistrictPage';
import LocationPlacePage from './pages/location/LocationPlacePage';
import ReportsPage from './pages/ReportsPage';
import MapsPage from './pages/MapsPage';
import SubscribePage from './pages/SubscribePage';
import LiveCamPage from './pages/LiveCamPage';
import AdminRoute from './components/admin/AdminRoute';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminCamerasPage from './pages/admin/AdminCamerasPage';
import AdminGateControlPage from './pages/admin/AdminGateControlPage';
import AdminAlertsPage from './pages/admin/AdminAlertsPage';

import EntryPortalPage from './pages/EntryPortalPage';

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-body">
      <Header />
      {children}
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <>
      <Routes>
        {/* Entry Portal is completely distinct from the main layout */}
        <Route path="/" element={<EntryPortalPage />} />
        
        {/* Public + user routes under Layout */}
        <Route
          path="/home"
          element={
            <Layout>
              <HomePage />
            </Layout>
          }
        />
        <Route
          path="/dashboard"
          element={
            <Layout>
              <DashboardPage />
            </Layout>
          }
        />

        <Route
          path="/events"
          element={
            <Layout>
              <EventsPage />
            </Layout>
          }
        />
        <Route
          path="/events/live"
          element={
            <Layout>
              <EventsPage />
            </Layout>
          }
        />
        <Route
          path="/location"
          element={
            <Layout>
              <LocationPage />
            </Layout>
          }
        />
        <Route
          path="/location/district/:districtId"
          element={
            <Layout>
              <LocationDistrictPage />
            </Layout>
          }
        />
        <Route
          path="/location/place/:placeId"
          element={
            <Layout>
              <LocationPlacePage />
            </Layout>
          }
        />
        <Route
          path="/reports"
          element={
            <Layout>
              <ReportsPage />
            </Layout>
          }
        />
        <Route
          path="/map"
          element={
            <Layout>
              <MapsPage />
            </Layout>
          }
        />
        <Route
          path="/subscribe"
          element={<SubscribePage />}
        />
        <Route
          path="/live-mobile-cam"
          element={
            <Layout>
              <LiveCamPage />
            </Layout>
          }
        />

        {/* Admin routes (separate layout with sidebar) */}
        <Route path="/admin/login" element={<EntryPortalPage />} />
        <Route
          path="/admin/dashboard"
          element={
            <AdminRoute>
              <AdminDashboardPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/cameras"
          element={
            <AdminRoute>
              <AdminCamerasPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/gate-control"
          element={
            <AdminRoute>
              <AdminGateControlPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/alerts"
          element={
            <AdminRoute>
              <AdminAlertsPage />
            </AdminRoute>
          }
        />
      </Routes>
    </>
  );
}
