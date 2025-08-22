import React, { useState, useEffect } from 'react'
import { Calendar, Search, Filter, X } from 'lucide-react'

interface FilterOption {
  label: string
  value: string
}

interface FilterConfig {
  field: string
  label: string
  type: 'select' | 'date' | 'text'
  options?: FilterOption[]
  placeholder?: string
}

interface DynamicFiltersProps {
  filters: FilterConfig[]
  onFiltersChange: (filters: Record<string, any>) => void
  className?: string
}

export const DynamicFilters: React.FC<DynamicFiltersProps> = ({
  filters,
  onFiltersChange,
  className = ''
}) => {
  const [filterValues, setFilterValues] = useState<Record<string, any>>({})
  const [isExpanded, setIsExpanded] = useState(false)

  const handleFilterChange = (field: string, value: any) => {
    const newFilters = { ...filterValues, [field]: value }
    setFilterValues(newFilters)
    onFiltersChange(newFilters)
  }

  const clearFilters = () => {
    setFilterValues({})
    onFiltersChange({})
  }

  const hasActiveFilters = Object.values(filterValues).some(value => 
    value !== undefined && value !== null && value !== ''
  )

  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-4 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Filtros</h3>
          {hasActiveFilters && (
            <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
              Activos
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-800"
            >
              <X className="w-4 h-4" />
              Limpiar
            </button>
          )}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800"
          >
            {isExpanded ? 'Ocultar' : 'Mostrar'} filtros
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filters.map((filter) => (
            <div key={filter.field} className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                {filter.label}
              </label>
              
              {filter.type === 'select' && filter.options && (
                <select
                  value={filterValues[filter.field] || ''}
                  onChange={(e) => handleFilterChange(filter.field, e.target.value || null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Todos</option>
                  {filter.options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              )}

              {filter.type === 'date' && (
                <input
                  type="date"
                  value={filterValues[filter.field] || ''}
                  onChange={(e) => handleFilterChange(filter.field, e.target.value || null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              )}

              {filter.type === 'text' && (
                <input
                  type="text"
                  value={filterValues[filter.field] || ''}
                  onChange={(e) => handleFilterChange(filter.field, e.target.value || null)}
                  placeholder={filter.placeholder || `Buscar ${filter.label.toLowerCase()}...`}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
