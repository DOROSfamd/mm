import { Suspense, lazy, useEffect, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from '@/src/components/common/ErrorBoundary';
import { AdminLayout } from '@/src/components/layout/AdminLayout';
import { PublicLayout } from '@/src/components/layout/PublicLayout';
import { AdminCrmProvider } from '@/src/contexts/AdminCrmContext';
import { AuthProvider, useAuth } from '@/src/contexts/AuthContext';
import { LanguageProvider } from '@/src/contexts/LanguageContext';
import { StudioDataProvider } from '@/src/contexts/StudioDataContext';

const HomePage = lazy(() => import('@/src/pages/HomePage').then((m) => ({ default: m.HomePage })));
const ServicesPage = lazy(() => import('@/src/pages/ServicesPage').then((m) => ({ default: m.ServicesPage })));
const ServiceDetailPage = lazy(() => import('@/src/pages/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage })));
const TeamPage = lazy(() => import('@/src/pages/TeamPage').then((m) => ({ default: m.TeamPage })));
const SpecialistDetailPage = lazy(() => import('@/src/pages/SpecialistDetailPage').then((m) => ({ default: m.SpecialistDetailPage })));
const GalleryPage = lazy(() => import('@/src/pages/GalleryPage').then((m) => ({ default: m.GalleryPage })));
const AboutPage = lazy(() => import('@/src/pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('@/src/pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const BookingPage = lazy(() => import('@/src/pages/BookingPage').then((m) => ({ default: m.BookingPage })));

const AdminLoginPage = lazy(() => import('@/src/pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })));
const AdminDashboardPage = lazy(() => import('@/src/pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));
const AdminBookingsPage = lazy(() => import('@/src/pages/admin/AdminBookingsPage').then((m) => ({ default: m.AdminBookingsPage })));
const AdminCalendarPage = lazy(() => import('@/src/pages/admin/AdminCalendarPage').then((m) => ({ default: m.AdminCalendarPage })));
const AdminClientsPage = lazy(() => import('@/src/pages/admin/AdminClientsPage').then((m) => ({ default: m.AdminClientsPage })));
const AdminServicesPage = lazy(() => import('@/src/pages/admin/AdminServicesPage').then((m) => ({ default: m.AdminServicesPage })));
const AdminMastersPage = lazy(() => import('@/src/pages/admin/AdminMastersPage').then((m) => ({ default: m.AdminMastersPage })));
const AdminGalleryPage = lazy(() => import('@/src/pages/admin/AdminGalleryPage').then((m) => ({ default: m.AdminGalleryPage })));
const AdminQuickRepliesPage = lazy(() => import('@/src/pages/admin/AdminQuickRepliesPage').then((m) => ({ default: m.AdminQuickRepliesPage })));
const AdminSettingsPage = lazy(() => import('@/src/pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage })));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function PageFallback() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center bg-[#FAF7F4] text-sm text-[#706460]">
      Загрузка…
    </div>
  );
}

function ProtectedAdmin({ children }: { children: ReactNode }) {
  const { authReady, isOwner } = useAuth();
  if (!authReady) return <PageFallback />;
  if (!isOwner) return <Navigate to="/admin/login" replace />;
  return (
    <AdminCrmProvider>
      <AdminLayout>{children}</AdminLayout>
    </AdminCrmProvider>
  );
}

function PublicRoute({ children }: { children: ReactNode }) {
  return <PublicLayout>{children}</PublicLayout>;
}

const routerBasename =
  import.meta.env.BASE_URL && import.meta.env.BASE_URL !== '/'
    ? import.meta.env.BASE_URL.replace(/\/$/, '')
    : '/';

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <StudioDataProvider>
            <BrowserRouter basename={routerBasename}>
              <ScrollToTop />
              <Suspense fallback={<PageFallback />}>
                <Routes>
                  {/* Public Website Routes */}
                  <Route path="/" element={<PublicRoute><HomePage /></PublicRoute>} />
                  <Route path="/services" element={<PublicRoute><ServicesPage /></PublicRoute>} />
                  <Route path="/services/:slug" element={<PublicRoute><ServiceDetailPage /></PublicRoute>} />
                  <Route path="/team" element={<PublicRoute><TeamPage /></PublicRoute>} />
                  <Route path="/team/:slug" element={<PublicRoute><SpecialistDetailPage /></PublicRoute>} />
                  <Route path="/gallery" element={<PublicRoute><GalleryPage /></PublicRoute>} />
                  <Route path="/about" element={<PublicRoute><AboutPage /></PublicRoute>} />
                  <Route path="/contact" element={<PublicRoute><ContactPage /></PublicRoute>} />
                  <Route path="/booking" element={<PublicRoute><BookingPage /></PublicRoute>} />

                  {/* Admin Login & Protected Control Center */}
                  <Route path="/admin/login" element={<AdminLoginPage />} />
                  <Route path="/admin" element={<ProtectedAdmin><AdminDashboardPage /></ProtectedAdmin>} />
                  <Route path="/admin/bookings" element={<ProtectedAdmin><AdminBookingsPage /></ProtectedAdmin>} />
                  <Route path="/admin/calendar" element={<ProtectedAdmin><AdminCalendarPage /></ProtectedAdmin>} />
                  <Route path="/admin/clients" element={<ProtectedAdmin><AdminClientsPage /></ProtectedAdmin>} />
                  <Route path="/admin/services" element={<ProtectedAdmin><AdminServicesPage /></ProtectedAdmin>} />
                  <Route path="/admin/masters" element={<ProtectedAdmin><AdminMastersPage /></ProtectedAdmin>} />
                  <Route path="/admin/gallery" element={<ProtectedAdmin><AdminGalleryPage /></ProtectedAdmin>} />
                  <Route path="/admin/quick-replies" element={<ProtectedAdmin><AdminQuickRepliesPage /></ProtectedAdmin>} />
                  <Route path="/admin/settings" element={<ProtectedAdmin><AdminSettingsPage /></ProtectedAdmin>} />

                  {/* Fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </StudioDataProvider>
        </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
