import { useEffect, useState } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { Upload, BarChart3, FileText, Settings, CheckCircle, AlertCircle } from 'lucide-react'
import UploadPage from './pages/Upload'
import Dashboard from './pages/Dashboard'
import Compliance from './pages/Compliance'
import Reports from './pages/Reports'
import LibroDiario from './pages/LibroDiario'
import LibroMayor from './pages/LibroMayor'
import BalancePrueba from './pages/BalancePrueba'
import AuxiliarTercero from './pages/AuxiliarTercero'

function App() {
  const [status, setStatus] = useState('loading')
  const location = useLocation()
  
  useEffect(() => {
    fetch(import.meta.env.VITE_API_BASE + '/api/health')
      .then(r => r.json())
      .then(() => setStatus('ok'))
      .catch(() => setStatus('error'))
  }, [])

  const navItems = [
    { path: '/', label: 'Dashboard', icon: BarChart3 },
    { path: '/upload', label: 'Upload Files', icon: Upload },
    { path: '/reports', label: 'Reports', icon: FileText },
    { path: '/compliance', label: 'Compliance', icon: FileText },
  ]

  const reportItems = [
    { path: '/libro-diario', label: 'Libro Diario', icon: FileText },
    { path: '/libro-mayor', label: 'Libro Mayor', icon: BarChart3 },
    { path: '/balance-prueba', label: 'Balance de Prueba', icon: BarChart3 },
    { path: '/auxiliar-tercero', label: 'Auxiliar por Tercero', icon: FileText },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-2xl font-bold text-blue-600">monoDian</h1>
              </div>
              <nav className="ml-10 flex space-x-8">
                {navItems.map((item) => {
                  const Icon = item.icon
                  const isActive = location.pathname === item.path
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                        isActive
                          ? 'border-blue-500 text-gray-900'
                          : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                      }`}
                    >
                      <Icon className="w-4 h-4 mr-2" />
                      {item.label}
                    </Link>
                  )
                })}
              </nav>
              
              {/* Report Submenu */}
              {location.pathname.startsWith('/libro-') || location.pathname.startsWith('/balance-') || location.pathname.startsWith('/auxiliar-') ? (
                <nav className="ml-6 flex space-x-6">
                  {reportItems.map((item) => {
                    const Icon = item.icon
                    const isActive = location.pathname === item.path
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                          isActive
                            ? 'border-green-500 text-gray-900'
                            : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                        }`}
                      >
                        <Icon className="w-4 h-4 mr-2" />
                        {item.label}
                      </Link>
                    )
                  })}
                </nav>
              ) : null}
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-sm text-gray-500">
                {status === 'ok' ? (
                  <CheckCircle className="w-4 h-4 text-green-500 mr-1" />
                ) : status === 'error' ? (
                  <AlertCircle className="w-4 h-4 text-red-500 mr-1" />
                ) : (
                  <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mr-1" />
                )}
                API Status: {status}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/compliance" element={<Compliance />} />
          <Route path="/libro-diario" element={<LibroDiario />} />
          <Route path="/libro-mayor" element={<LibroMayor />} />
          <Route path="/balance-prueba" element={<BalancePrueba />} />
          <Route path="/auxiliar-tercero" element={<AuxiliarTercero />} />
        </Routes>
      </main>
    </div>
  )
}

export default App


