/**
 * Export utilities for converting data to CSV and Excel formats
 */

type DataRecord = Record<string, unknown>

/**
 * Convert array of objects to CSV format
 */
export function convertToCSV(data: DataRecord[], headers?: string[]): string {
  if (!data || data.length === 0) return ''

  // Get headers from first object if not provided
  const keys = headers || Object.keys(data[0])
  
  // Create header row
  const headerRow = keys.join(',')
  
  // Create data rows
  const dataRows = data.map(row => {
    return keys.map(key => {
      const value = row[key]
      // Handle values that might contain commas or quotes
      if (value === null || value === undefined) return ''
      const stringValue = String(value)
      if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue.replace(/"/g, '""')}"`
      }
      return stringValue
    }).join(',')
  })
  
  return [headerRow, ...dataRows].join('\n')
}

/**
 * Download CSV file
 */
export function downloadCSV(data: DataRecord[], filename: string, headers?: string[]) {
  const csv = convertToCSV(data, headers)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  
  link.setAttribute('href', url)
  link.setAttribute('download', `${filename}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Download Excel file using HTML table method
 * This creates a simple Excel-compatible XML format
 */
export function downloadExcel(data: DataRecord[], filename: string, headers?: string[]) {
  if (!data || data.length === 0) return

  const keys = headers || Object.keys(data[0])
  
  // Create HTML table
  let htmlTable = '<table><thead><tr>'
  keys.forEach(key => {
    htmlTable += `<th>${key}</th>`
  })
  htmlTable += '</tr></thead><tbody>'
  
  data.forEach(row => {
    htmlTable += '<tr>'
    keys.forEach(key => {
      const value = row[key] === null || row[key] === undefined ? '' : row[key]
      htmlTable += `<td>${value}</td>`
    })
    htmlTable += '</tr>'
  })
  htmlTable += '</tbody></table>'
  
  // Create Excel file using data URI
  const excelData = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
      <head>
        <meta charset="UTF-8">
        <!--[if gte mso 9]>
          <xml>
            <x:ExcelWorkbook>
              <x:ExcelWorksheets>
                <x:ExcelWorksheet>
                  <x:Name>Sheet1</x:Name>
                  <x:WorksheetOptions>
                    <x:DisplayGridlines/>
                  </x:WorksheetOptions>
                </x:ExcelWorksheet>
              </x:ExcelWorksheets>
            </x:ExcelWorkbook>
          </xml>
        <![endif]-->
      </head>
      <body>${htmlTable}</body>
    </html>
  `
  
  const blob = new Blob([excelData], { type: 'application/vnd.ms-excel' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  
  link.setAttribute('href', url)
  link.setAttribute('download', `${filename}.xls`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Format data for export (flattens nested objects)
 */
export function flattenForExport(data: DataRecord[]): DataRecord[] {
  return data.map(item => {
    const flattened: DataRecord = {}
    
    Object.keys(item).forEach(key => {
      const value = item[key]
      
      if (value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {
        // Flatten nested objects
        const objValue = value as Record<string, unknown>
        Object.keys(objValue).forEach(nestedKey => {
          flattened[`${key}_${nestedKey}`] = objValue[nestedKey]
        })
      } else if (value instanceof Date) {
        flattened[key] = value.toLocaleString()
      } else if (Array.isArray(value)) {
        flattened[key] = value.join(', ')
      } else {
        flattened[key] = value
      }
    })
    
    return flattened
  })
}
