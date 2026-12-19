import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '@/auth/ProtectedRoute';
import { RoleGuard } from '@/auth/RoleGuard';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { AdminDashboardPage } from '@/pages/dashboard/AdminDashboardPage';
import { BuilderDashboardPage } from '@/pages/dashboard/BuilderDashboardPage';
import { BuyerDashboardPage } from '@/pages/dashboard/BuyerDashboardPage';
import { DealerDashboardPage } from '@/pages/dashboard/DealerDashboardPage';
import { OwnerDashboardPage } from '@/pages/dashboard/OwnerDashboardPage';
import { HomePage } from '@/pages/public/HomePage';
import { NotFoundPage } from '@/pages/public/NotFoundPage';
import { PlotDetailPage } from '@/pages/public/PlotDetailPage';
import { PlotSearchPage } from '@/pages/public/PlotSearchPage';
import { ProjectDetailPage } from '@/pages/public/ProjectDetailPage';
import { UnauthorizedPage } from '@/pages/public/UnauthorizedPage';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        <Route path="/plots/search" element={<PlotSearchPage />} />
        <Route path="/plots/:slug" element={<PlotDetailPage />} />
        <Route path="/projects/:slug" element={<ProjectDetailPage />} />

        <Route
          path="/dashboard/buyer"
          element={
            <ProtectedRoute>
              <RoleGuard allowedRoles={['BUYER']}>
                <BuyerDashboardPage />
              </RoleGuard>
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/owner"
          element={
            <ProtectedRoute>
              <RoleGuard allowedRoles={['OWNER']}>
                <OwnerDashboardPage />
              </RoleGuard>
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/dealer"
          element={
            <ProtectedRoute>
              <RoleGuard allowedRoles={['DEALER']}>
                <DealerDashboardPage />
              </RoleGuard>
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/builder"
          element={
            <ProtectedRoute>
              <RoleGuard allowedRoles={['BUILDER']}>
                <BuilderDashboardPage />
              </RoleGuard>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <RoleGuard allowedRoles={['SUPER_ADMIN']}>
                <AdminDashboardPage />
              </RoleGuard>
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
