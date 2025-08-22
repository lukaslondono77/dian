import { useState, useEffect } from 'react'
import { Calendar, Search, Download, FileText, Filter, RefreshCw, Users } from 'lucide-react'
import { DynamicFilters } from '../components/DynamicFilters'

interface AuxiliarTerceroEntry {
  account_code: string
  tercero_nit: string | null
  debit: number
  credit: number
}

export default function AuxiliarTercero() {
  const [data, setData] = useState<AuxiliarTerceroEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [filters, setFilters] = useState({
    from_date: '',
    to_date: '',
    account: '',
    tercero_nit: ''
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
      if (filters.account) params.append('account', filters.account)
      if (filters.tercero_nit) params.append('tercero_nit', filters.tercero_nit)

      const response = await fetch(`${import.meta.env.VITE_API_BASE}/api/v1/reports/auxiliar-tercero?${params}`)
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
      if (filters.account) params.append('account', filters.account)
      if (filters.tercero_nit) params.append('tercero_nit', filters.tercero_nit)
      params.append('download', format)

      const response = await fetch(`${import.meta.env.VITE_API_BASE}/api/v1/reports/auxiliar-tercero?${params}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `auxiliar-tercero.${format}`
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
      account: '',
      tercero_nit: ''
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

  // Agrupar por cuenta para mostrar resumen
  const accountSummary = data.reduce((acc, entry) => {
    const key = entry.account_code
    if (!acc[key]) {
      acc[key] = { debit: 0, credit: 0 }
    }
    acc[key].debit += entry.debit
    acc[key].credit += entry.credit
    return acc
  }, {} as Record<string, { debit: number; credit: number }>)

  useEffect(() => {
    fetchFilterOptions()
  }, [])

  useEffect(() => {
    fetchData()
  }, [filters])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Auxiliar por Tercero</h1>
        <p className="text-gray-600">Visualiza los movimientos agrupados por cuenta y tercero</p>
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
            field: 'account',
            label: 'Cuenta',
            type: 'select',
            options: filterOptions.account_codes?.map((c: string) => ({ label: c, value: c })) || []
          },
          {
            field: 'tercero_nit',
            label: 'NIT Tercero',
            type: 'select',
            options: filterOptions.tercero_nits?.map((n: string) => ({ label: n, value: n })) || []
          }
        ]}
        onFiltersChange={(newFilters) => {
          setFilters({
            from_date: newFilters.from_date || '',
            to_date: newFilters.to_date || '',
            account: newFilters.account || '',
            tercero_nit: newFilters.tercero_nit || ''
          })
        }}
        className="mb-6"
      />

      {/* Resumen */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="text-sm text-gray-600">Total Registros</div>
          <div className="text-2xl font-bold text-gray-900">{data.length}</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="text-sm text-gray-600">Cuentas Únicas</div>
          <div className="text-2xl font-bold text-blue-600">{Object.keys(accountSummary).length}</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="text-sm text-gray-600">Total Débitos</div>
          <div className="text-2xl font-bold text-red-600">{formatCurrency(totalDebit)}</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="text-sm text-gray-600">Total Créditos</div>
          <div className="text-2xl font-bold text-green-600">{formatCurrency(totalCredit)}</div>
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
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cuenta</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">NIT Tercero</th>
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
                    <td className="px-4 py-3 text-sm text-gray-900 font-mono">{entry.account_code}</td>
                    <td className="px-4 py-3 text-sm text-gray-900 font-mono">{entry.tercero_nit || '-'}</td>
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

      {/* Resumen por cuenta */}
      {Object.keys(accountSummary).length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumen por Cuenta</h3>
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cuenta</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Total Débito</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Total Crédito</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Saldo</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {Object.entries(accountSummary).map(([account, totals]) => {
                    const accountBalance = totals.debit - totals.credit
                    return (
                      <tr key={account} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-900 font-mono font-semibold">{account}</td>
                        <td className="px-4 py-3 text-sm text-right font-mono">
                          {totals.debit > 0 ? formatCurrency(totals.debit) : '-'}
                        </td>
                        <td className="px-4 py-3 text-sm text-right font-mono">
                          {totals.credit > 0 ? formatCurrency(totals.credit) : '-'}
                        </td>
                        <td className={`px-4 py-3 text-sm text-right font-mono font-semibold ${accountBalance >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {formatCurrency(Math.abs(accountBalance))} {accountBalance >= 0 ? '(D)' : '(C)'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
