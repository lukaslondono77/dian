import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Download, FileText, BarChart3, TrendingUp, Users, Calendar, Eye, Filter } from 'lucide-react'

interface Report {
  report_type: string
  bytes: number
  url: string
}

interface ComplianceFile {
  id: number
  format_code: string
  version: string
  bytes: number
  url: string
}

export default function Reports() {
  const [searchParams] = useSearchParams()
  const uploadId = searchParams.get('upload_id')
  const [reports, setReports] = useState<Report[]>([])
  const [complianceFiles, setComplianceFiles] = useState<ComplianceFile[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
      const fetchReports = async () => {
    try {
      let targetUploadId = uploadId
      
      // If no upload_id is specified, use the most recent validated upload
      if (!targetUploadId) {
        try {
          const uploadsResponse = await fetch(`${import.meta.env.VITE_API_BASE}/api/v1/uploads`)
          if (uploadsResponse.ok) {
            const uploadsData = await uploadsResponse.json()
            // Find the most recent validated upload
            const validatedUploads = uploadsData.filter((u: any) => u.status === 'validated')
            if (validatedUploads.length > 0) {
              targetUploadId = validatedUploads[0].id
            }
          }
        } catch (error) {
          console.log('Could not fetch uploads list:', error)
        }
      }

      if (targetUploadId) {
        // Fetch reports for specific upload
        const response = await fetch(`${import.meta.env.VITE_API_BASE}/api/v1/reports/downloads?upload_id=${targetUploadId}`)
        if (response.ok) {
          const data = await response.json()
          setReports(data)
        }
      } else {
        // Fallback to demo data if no uploads available
        setReports([
          {
            report_type: 'diario',
            bytes: 6071,
            url: '#'
          },
          {
            report_type: 'mayor',
            bytes: 5463,
            url: '#'
          },
          {
            report_type: 'balance',
            bytes: 5472,
            url: '#'
          },
          {
            report_type: 'auxiliar',
            bytes: 5483,
            url: '#'
          }
        ])
      }

        // Fetch compliance files only if we have a valid upload
        if (targetUploadId) {
          try {
            const complianceResponse = await fetch(`${import.meta.env.VITE_API_BASE}/api/v1/compliance/downloads?upload_id=${targetUploadId}`)
            if (complianceResponse.ok) {
              const complianceData = await complianceResponse.json()
              setComplianceFiles(complianceData)
            }
          } catch (error) {
            console.log('No compliance files available')
          }
        }
      } catch (error) {
        console.error('Failed to fetch reports:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchReports()
  }, [uploadId])

  const getReportIcon = (type: string) => {
    switch (type) {
      case 'diario':
        return <Calendar className="w-6 h-6" />
      case 'mayor':
        return <BarChart3 className="w-6 h-6" />
      case 'balance':
        return <TrendingUp className="w-6 h-6" />
      case 'auxiliar':
        return <Users className="w-6 h-6" />
      default:
        return <FileText className="w-6 h-6" />
    }
  }

  const getReportTitle = (type: string) => {
    switch (type) {
      case 'diario':
        return 'Libro Diario'
      case 'mayor':
        return 'Libro Mayor'
      case 'balance':
        return 'Balance de Prueba'
      case 'auxiliar':
        return 'Auxiliar por Tercero'
      default:
        return type.charAt(0).toUpperCase() + type.slice(1)
    }
  }

  const getReportDescription = (type: string) => {
    switch (type) {
      case 'diario':
        return 'Daily ledger with all accounting entries'
      case 'mayor':
        return 'General ledger with account balances'
      case 'balance':
        return 'Trial balance with debit and credit totals'
      case 'auxiliar':
        return 'Third-party subsidiary ledger'
      default:
        return 'Financial report'
    }
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const handleDownload = (url: string, filename: string) => {
    if (url === '#') {
      // For demo purposes, show a message
      alert('Download functionality would work with real API integration')
      return
    }
    
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }



  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Financial Reports</h1>
        <p className="text-gray-600">
          View and download your generated financial reports and compliance files
          {uploadId && ` for upload #${uploadId}`}
        </p>
      </div>

      {/* Interactive Reports Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center gap-2 mb-4">
          <Eye className="w-5 h-5 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900">Interactive Reports</h2>
        </div>
        <p className="text-gray-600 mb-4">View and filter data directly in the application</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/libro-diario"
            className="bg-gray-50 rounded-lg p-6 hover:bg-blue-50 transition-colors border border-gray-200 hover:border-blue-300"
          >
            <div className="flex items-center gap-3 mb-3">
              <FileText className="w-6 h-6 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">Libro Diario</h3>
            </div>
            <p className="text-gray-600 text-sm">View daily transactions with advanced filters</p>
          </Link>
          
          <Link
            to="/libro-mayor"
            className="bg-gray-50 rounded-lg p-6 hover:bg-green-50 transition-colors border border-gray-200 hover:border-green-300"
          >
            <div className="flex items-center gap-3 mb-3">
              <BarChart3 className="w-6 h-6 text-green-600" />
              <h3 className="text-lg font-semibold text-gray-900">Libro Mayor</h3>
            </div>
            <p className="text-gray-600 text-sm">View account movements grouped by account</p>
          </Link>
          
          <Link
            to="/balance-prueba"
            className="bg-gray-50 rounded-lg p-6 hover:bg-purple-50 transition-colors border border-gray-200 hover:border-purple-300"
          >
            <div className="flex items-center gap-3 mb-3">
              <BarChart3 className="w-6 h-6 text-purple-600" />
              <h3 className="text-lg font-semibold text-gray-900">Balance de Prueba</h3>
            </div>
            <p className="text-gray-600 text-sm">View trial balance by account level</p>
          </Link>
          
          <Link
            to="/auxiliar-tercero"
            className="bg-gray-50 rounded-lg p-6 hover:bg-orange-50 transition-colors border border-gray-200 hover:border-orange-300"
          >
            <div className="flex items-center gap-3 mb-3">
              <Users className="w-6 h-6 text-orange-600" />
              <h3 className="text-lg font-semibold text-gray-900">Auxiliar por Tercero</h3>
            </div>
            <p className="text-gray-600 text-sm">View movements grouped by account and third party</p>
          </Link>
        </div>
      </div>

      {/* Financial Reports */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Financial Reports</h2>
          <p className="text-sm text-gray-600 mt-1">Standard Colombian accounting reports</p>
        </div>
        <div className="p-6">
          {reports.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No reports available</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {reports.map((report) => (
                <div key={report.report_type} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        {getReportIcon(report.report_type)}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{getReportTitle(report.report_type)}</h3>
                        <p className="text-sm text-gray-600">{getReportDescription(report.report_type)}</p>
                        <p className="text-xs text-gray-500 mt-1">{formatBytes(report.bytes)}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDownload(report.url, `${report.report_type}.xlsx`)}
                      className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200"
                    >
                      <Download className="w-4 h-4 mr-1" />
                      Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Compliance Files */}
      {complianceFiles.length > 0 && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Compliance Files</h2>
            <p className="text-sm text-gray-600 mt-1">DIAN compliance and regulatory files</p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {complianceFiles.map((file) => (
                <div key={file.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <FileText className="w-6 h-6 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Formato {file.format_code}</h3>
                        <p className="text-sm text-gray-600">DIAN compliance file (v{file.version})</p>
                        <p className="text-xs text-gray-500 mt-1">{formatBytes(file.bytes)}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDownload(file.url, `formato_${file.format_code}.txt`)}
                      className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-purple-700 bg-purple-100 hover:bg-purple-200"
                    >
                      <Download className="w-4 h-4 mr-1" />
                      Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Help Section */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-blue-800 mb-2">About These Reports</h3>
        <div className="text-blue-700 space-y-2">
          <p><strong>Libro Diario:</strong> Contains all daily accounting entries with dates, vouchers, accounts, and amounts.</p>
          <p><strong>Libro Mayor:</strong> Shows account balances and movements for each PUC account.</p>
          <p><strong>Balance de Prueba:</strong> Trial balance with total debits and credits for validation.</p>
          <p><strong>Auxiliar por Tercero:</strong> Third-party subsidiary ledger for vendor/customer tracking.</p>
          <p><strong>Formato 1001:</strong> DIAN compliance file for tax reporting requirements.</p>
        </div>
      </div>
    </div>
  )
}
