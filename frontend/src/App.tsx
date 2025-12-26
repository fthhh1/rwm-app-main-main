import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginPage from './pages/LoginPage';
import AdminLayout from './layouts/AdminLayout';
import StaffLayout from './layouts/StaffLayout';
import AdminDashboard from './pages/admin/Dashboard';
import AdminEmployees from './pages/admin/Employees';
import AdminShifts from './pages/admin/Shifts';
import AdminLeave from './pages/admin/Leave';
import AdminLaborAllocation from './pages/admin/LaborAllocation';
import AdminRealtime from './pages/admin/Realtime';
import AdminSettings from './pages/admin/Settings';
import StaffShifts from './pages/staff/Shifts';
import StaffLeaveRequest from './pages/staff/LeaveRequest';
import StaffShiftTrading from './pages/staff/ShiftTrading';
import StaffNotifications from './pages/staff/Notifications';
import StaffProfile from './pages/staff/Profile';
import MuhasebeLayout from './layouts/MuhasebeLayout';
import MuhasebeDashboard from './pages/muhasebe/Dashboard';
import KadroluCalisanlar from './pages/muhasebe/KadroluCalisanlar';
import Ekstracilar from './pages/muhasebe/Ekstracilar';

function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles: string[] }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Yükleniyor...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    if (user.role === 'MUHASEBE') {
      return <Navigate to="/muhasebe/dashboard" replace />;
    }
    return <Navigate to={user.role === 'ADMIN' || user.role === 'MANAGER' ? '/admin/dashboard' : '/staff/shifts'} replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Yükleniyor...</div>;
  }

  return (
    <Routes>
      <Route path="/login" element={!user ? <LoginPage /> : <Navigate to={
        user.role === 'ADMIN' || user.role === 'MANAGER' ? '/admin/dashboard' :
        user.role === 'MUHASEBE' ? '/muhasebe/dashboard' :
        '/staff/shifts'
      } replace />} />
      
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'SUPERVISOR']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="employees" element={<AdminEmployees />} />
        <Route path="shifts" element={<AdminShifts />} />
        <Route path="leave" element={<AdminLeave />} />
        <Route path="labor-allocation" element={<AdminLaborAllocation />} />
        <Route path="realtime" element={<AdminRealtime />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="" element={<Navigate to="dashboard" replace />} />
      </Route>

      <Route
        path="/staff/*"
        element={
          <ProtectedRoute allowedRoles={['STAFF', 'ADMIN', 'MANAGER', 'SUPERVISOR']}>
            <StaffLayout />
          </ProtectedRoute>
        }
      >
        <Route path="shifts" element={<StaffShifts />} />
        <Route path="leave-request" element={<StaffLeaveRequest />} />
        <Route path="shift-trading" element={<StaffShiftTrading />} />
        <Route path="notifications" element={<StaffNotifications />} />
        <Route path="profile" element={<StaffProfile />} />
        <Route path="" element={<Navigate to="shifts" replace />} />
      </Route>

      <Route
        path="/muhasebe/*"
        element={
          <ProtectedRoute allowedRoles={['MUHASEBE', 'ADMIN']}>
            <MuhasebeLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<MuhasebeDashboard />} />
        <Route path="kadrolu-calisanlar" element={<KadroluCalisanlar />} />
        <Route path="ekstracilar" element={<Ekstracilar />} />
        <Route path="" element={<Navigate to="dashboard" replace />} />
      </Route>

      <Route path="/" element={<Navigate to={user ? (
        user.role === 'ADMIN' || user.role === 'MANAGER' ? '/admin/dashboard' :
        user.role === 'MUHASEBE' ? '/muhasebe/dashboard' :
        '/staff/shifts'
      ) : '/login'} replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

