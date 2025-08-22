import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Upload, FileText, CheckCircle, Clock, AlertCircle, Download, BarChart3 } from 'lucide-react'

interface Upload {
  id: number
  status: string
  filename: string
  created_at: string
  bytes: number
}

interface Report {
  report_type: string
  bytes: number
  url: string
}

export default function Dashboard() {
  const [uploads, setUploads] = useState<Upload[]>([])
  const [recentReports, setRecentReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch recent uploads
        const uploadsResponse = await fetch(`${import.meta.env.VITE_API_BASE}/api/v1/uploads`)
        if (uploadsResponse.ok) {
          const uploadsData = await uploadsResponse.json()
          // Get the 5 most recent uploads
          const recentUploads = uploadsData.slice(0, 5).map((upload: any) => ({
            id: upload.id,
            status: upload.status,
            filename: upload.filename,
            created_at: upload.created_at,
            bytes: upload.bytes
          }))
          setUploads(recentUploads)
        }

        // Fetch recent reports (if any uploads exist)
        if (uploads.length > 0) {
          const mostRecentUpload = uploads[0]
          const reportsResponse = await fetch(`${import.meta.env.VITE_API_BASE}/api/v1/reports/downloads?upload_id=${mostRecentUpload.id}`)
          if (reportsResponse.ok) {
            const reportsData = await reportsResponse.json()
            setRecentReports(reportsData)
          }
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'validated':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'processing':
        return <Clock className="w-5 h-5 text-blue-500" />
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />
      default:
        return <Clock className="w-5 h-5 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'validated':
        return 'bg-green-100 text-green-800'
      case 'processing':
        return 'bg-blue-100 text-blue-800'
      case 'error':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome to monoDian - Colombian Accounting Compliance System</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/upload"
          className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow cursor-pointer border border-gray-200"
        >
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Upload className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">Upload Files</h3>
              <p className="text-gray-600">Upload accounting files for processing</p>
            </div>
          </div>
        </Link>

        <Link
          to="/reports"
          className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow cursor-pointer border border-gray-200"
        >
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <FileText className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">View Reports</h3>
              <p className="text-gray-600">Access financial reports and exports</p>
            </div>
          </div>
        </Link>

        <Link
          to="/compliance"
          className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow cursor-pointer border border-gray-200"
        >
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <BarChart3 className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">Compliance</h3>
              <p className="text-gray-600">Generate DIAN compliance files</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Recent Uploads */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Recent Uploads</h2>
        </div>
        <div className="p-6">
          {uploads.length === 0 ? (
            <div className="text-center py-8">
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No uploads yet</p>
              <Link
                to="/upload"
                className="mt-2 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                Upload your first file
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {uploads.map((upload) => (
                <div key={upload.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-4">
                    {getStatusIcon(upload.status)}
                    <div>
                      <h3 className="font-medium text-gray-900">{upload.filename}</h3>
                      <p className="text-sm text-gray-500">
                        {formatBytes(upload.bytes)} • {new Date(upload.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(upload.status)}`}>
                      {upload.status}
                    </span>
                    {upload.status === 'validated' && (
                      <Link
                        to={`/reports?upload_id=${upload.id}`}
                        className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200"
                      >
                        <Download className="w-4 h-4 mr-1" />
                        Reports
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Reports */}
      {recentReports.length > 0 && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Available Reports</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {recentReports.map((report) => (
                <div key={report.report_type} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-gray-900 capitalize">{report.report_type}</h3>
                      <p className="text-sm text-gray-500">{formatBytes(report.bytes)}</p>
                    </div>
                    <Download className="w-5 h-5 text-gray-400" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}


