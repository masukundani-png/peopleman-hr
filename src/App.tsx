import { Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { ViewAsProvider } from './demo/ViewAs'
import RequireAuth from './auth/RequireAuth'
import AppLayout from './components/AppLayout'
import ErrorBoundary from './components/ErrorBoundary'
import Dashboard from './pages/Dashboard'
import Employees from './pages/Employees'
import Leave from './pages/Leave'
import Recruitment from './pages/Recruitment'
import Performance from './pages/Performance'
import AuditLog from './pages/AuditLog'
import Reports from './pages/Reports'
import Login from './pages/Login'
import ModulePage from './pages/ModulePage'
import NotFound from './pages/NotFound'
import { navigation } from './navigation'

export default function App() {
  return <ErrorBoundary>
    <AuthProvider><ViewAsProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/employees" element={<Employees />} />
          <Route path="/leave" element={<Leave />} />
          <Route path="/recruitment" element={<Recruitment />} />
          <Route path="/performance" element={<Performance />} />
          <Route path="/audit" element={<AuditLog />} />
          <Route path="/reports" element={<Reports />} />
          {navigation.filter(n => !['/', '/employees', '/leave', '/recruitment', '/performance', '/audit', '/reports'].includes(n.path)).map(n =>
            <Route key={n.path} path={n.path} element={<ModulePage label={n.label} description={n.description} />} />)}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </ViewAsProvider></AuthProvider>
  </ErrorBoundary>
}
