import { useState, useEffect } from 'react'
import { Calendar, Search, Download, FileText, Filter, RefreshCw, BarChart3 } from 'lucide-react'
import { DynamicFilters } from '../components/DynamicFilters'

interface BalancePruebaEntry {
  code: string
  name: string
  debit: number
  credit: number
}

export default function BalancePrueba() {
  const [data, setData] = useState<BalancePruebaEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [filters, setFilters] = useState({
    from_date: '',
    to_date: '',
    level: 4
  })
  const [filterOptions, setFilterOptions] = useState<any>({})
  const [loadingFilters, setLoadingFilters] = useState(false)

  const fetchFilterOptions = async () => {
    setLoadingFilters(true)
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE}/api/v1/reports/filters`)
      if (response.ok) {
        const options = await response.json()
        setFilterOptions(options)
      }
    } catch (error) {
      console.error('Error fetching filter options:', error)
    } finally {
      setLoadingFilters(false)
    }
  }

  const fetchData = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filters.from_date) params.append('from_date', filters.from_date)
      if (filters.to_date) params.append('to_date', filters.to_date)
      params.append('level', filters.level.toString())

      const response = await fetch(`${import.meta.env.VITE_API_BASE}/api/v1/reports/balance-prueba?${params}`)
      if (response.ok) {
        const result = await response.json()
        setData(result)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const downloadReport = async (format: 'xlsx' | 'pdf') => {
    try {
      const params = new URLSearchParams()
      if (filters.from_date) params.append('from_date', filters.from_date)
      if (filters.to_date) params.append('to_date', filters.to_date)
      params.append('level', filters.level.toString())
      params.append('download', format)

      const response = await fetch(`${import.meta.env.VITE_API_BASE}/api/v1/reports/balance-prueba?${params}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `balance-prueba.${format}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }
    } catch (error) {
      console.error('Error downloading report:', error)
    }
  }

  const clearFilters = () => {
    setFilters({
      from_date: '',
      to_date: '',
      level: 4
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 2
    }).format(amount)
  }

  const totalDebit = data.reduce((sum, entry) => sum + entry.debit, 0)
  const totalCredit = data.reduce((sum, entry) => sum + entry.credit, 0)
  const balance = totalDebit - totalCredit

  useEffect(() => {
    fetchFilterOptions()
  }, [])

  useEffect(() => {
    fetchData()
  }, [filters])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Balance de Prueba</h1>
        <p className="text-gray-600">Visualiza el balance agrupado por nivel de cuenta contable</p>
      </div>

      {/* Filtros Dinámicos */}
      <DynamicFilters
        filters={[
          {
            field: 'from_date',
            label: 'Fecha Desde',
            type: 'date'
          },
          {
            field: 'to_date',
            label: 'Fecha Hasta',
            type: 'date'
          },
          {
            field: 'level',
            label: 'Nivel de Agrupación',
            type: 'select',
            options: [
              { label: 'Nivel 1 (Clase)', value: '1' },
              { label: 'Nivel 2 (Grupo)', value: '2' },
              { label: 'Nivel 3 (Cuenta)', value: '3' },
              { label: 'Nivel 4 (Subcuenta)', value: '4' },
              { label: 'Nivel 5 (Auxiliar)', value: '5' }
            ]
          }
        ]}
        onFiltersChange={(newFilters) => {
          setFilters({
            from_date: newFilters.from_date || '',
            to_date: newFilters.to_date || '',
            level: newFilters.level ? parseInt(newFilters.level) : 4
          })
        }}
        className="mb-6"
      />

      {/* Resumen */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="text-sm text-gray-600">Total Cuentas</div>
          <div className="text-2xl font-bold text-gray-900">{data.length}</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="text-sm text-gray-600">Total Débitos</div>
          <div className="text-2xl font-bold text-red-600">{formatCurrency(totalDebit)}</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="text-sm text-gray-600">Total Créditos</div>
          <div className="text-2xl font-bold text-green-600">{formatCurrency(totalCredit)}</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="text-sm text-gray-600">Balance</div>
          <div className={`text-2xl font-bold ${balance >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>
            {formatCurrency(Math.abs(balance))} {balance >= 0 ? '(Débito)' : '(Crédito)'}
          </div>
        </div>
      </div>

      {/* Botones de descarga */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={() => downloadReport('xlsx')}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
        >
          <Download className="w-4 h-4" />
          Descargar Excel
        </button>
        <button
          onClick={() => downloadReport('pdf')}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
        >
          <FileText className="w-4 h-4" />
          Descargar PDF
        </button>
      </div>

      {/* Tabla de datos */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Código</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Total Débito</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Total Crédito</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Saldo</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {data.map((entry, index) => {
                const accountBalance = entry.debit - entry.credit
                return (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900 font-mono">{entry.code}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{entry.name}</td>
                    <td className="px-4 py-3 text-sm text-right font-mono">
                      {entry.debit > 0 ? formatCurrency(entry.debit) : '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-right font-mono">
                      {entry.credit > 0 ? formatCurrency(entry.credit) : '-'}
                    </td>
                    <td className={`px-4 py-3 text-sm text-right font-mono ${accountBalance >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {formatCurrency(Math.abs(accountBalance))} {accountBalance >= 0 ? '(D)' : '(C)'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        
        {data.length === 0 && !loading && (
          <div className="text-center py-8 text-gray-500">
            No se encontraron registros con los filtros aplicados
          </div>
        )}
      </div>
    </div>
  )
}
