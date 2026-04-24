import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './context/AuthContext'
import CaregiverDashboardPage from './pages/CaregiverDashboardPage'
import DashboardPage from './pages/DashboardPage'
import EmergencyPage from './pages/EmergencyPage'
import HealthMonitoringPage from './pages/HealthMonitoringPage'
import LoginPage from './pages/LoginPage'
import MedicationPage from './pages/MedicationPage'
import SettingsPage from './pages/SettingsPage'
import SignupPage from './pages/SignupPage'

function HomeRedirect() {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-2xl font-bold">Loading...</div>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <Navigate to={user.role === 'caregiver' ? '/caregiver' : '/dashboard'} replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/medications" element={<MedicationPage />} />
        <Route path="/health" element={<HealthMonitoringPage />} />
        <Route path="/emergency" element={<EmergencyPage />} />
        <Route
          path="/caregiver"
          element={
            <ProtectedRoute role="caregiver">
              <CaregiverDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  )
}
