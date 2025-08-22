import { useState } from 'react'
import { FileText, Download, Calendar, AlertCircle, CheckCircle } from 'lucide-react'

interface ComplianceFile {
  id: number
  format_code: string
  version: string
  bytes: number
  url: string
  created_at: string
}

export default function Compliance() {
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [generating, setGenerating] = useState(false)
  const [complianceFiles, setComplianceFiles] = useState<ComplianceFile[]>([])

  const handleGenerate = async () => {
    if (!fromDate || !toDate) {
      alert('Please select both start and end dates')
      return
    }

    setGenerating(true)
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE}/api/v1/compliance/1001/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from_date: fromDate,
          to_date: toDate,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setComplianceFiles(prev => [...prev, {
          id: data.id,
          format_code: '1001',
          version: 'v_demo',
          bytes: 2048,
          url: data.download_url,
          created_at: new Date().toISOString()
        }])
      } else {
        alert('Failed to generate compliance file')
      }
    } catch (error) {
      console.error('Error generating compliance file:', error)
      alert('Error generating compliance file')
    } finally {
      setGenerating(false)
    }
  }

  const handleDownload = (url: string, filename: string) => {
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">DIAN Compliance</h1>
        <p className="text-gray-600">Generate and download DIAN compliance files for tax reporting</p>
      </div>

      {/* Generate Form */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Generate Formato 1001</h2>
          <p className="text-sm text-gray-600 mt-1">Select date range for compliance file generation</p>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                From Date
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                To Date
              </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="mt-6">
            <button
              onClick={handleGenerate}
              disabled={generating || !fromDate || !toDate}
              className="w-full bg-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {generating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Generating...
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4 mr-2" />
                  Generate Formato 1001
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Compliance Files */}
      {complianceFiles.length > 0 && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Generated Files</h2>
            <p className="text-sm text-gray-600 mt-1">Your compliance files ready for download</p>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {complianceFiles.map((file) => (
                <div key={file.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <FileText className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">Formato {file.format_code}</h3>
                      <p className="text-sm text-gray-500">
                        Version {file.version} • {formatBytes(file.bytes)} • {new Date(file.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDownload(file.url, `formato_${file.format_code}_${file.created_at.split('T')[0]}.txt`)}
                    className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-purple-700 bg-purple-100 hover:bg-purple-200"
                  >
                    <Download className="w-4 h-4 mr-1" />
                    Download
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Information */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-blue-800 mb-4">About Formato 1001</h3>
        <div className="text-blue-700 space-y-3">
          <div className="flex items-start space-x-3">
            <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium">DIAN Compliance Requirement</p>
              <p className="text-sm">Formato 1001 is required by DIAN for tax reporting and compliance purposes.</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <Calendar className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium">Date Range Selection</p>
              <p className="text-sm">Select the period for which you need to generate the compliance file.</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium">Important Notes</p>
              <p className="text-sm">Ensure all accounting data for the selected period has been uploaded and processed before generating compliance files.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Help Section */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-800 mb-2">Need Help?</h3>
        <p className="text-gray-600 mb-4">
          If you need assistance with DIAN compliance or have questions about the generated files, please contact your accounting team.
        </p>
        <div className="text-sm text-gray-500">
          <p><strong>Supported Formats:</strong> TXT (DIAN standard)</p>
          <p><strong>File Size:</strong> Typically 1-5 KB per period</p>
          <p><strong>Processing Time:</strong> Usually 1-2 minutes</p>
        </div>
      </div>
    </div>
  )
}


