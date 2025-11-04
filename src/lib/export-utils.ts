import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';

export type ExportFormat = 'csv' | 'excel' | 'pdf';

export interface ExportColumn {
  header: string;
  key: string;
  width?: number;
  formatter?: (value: any) => string;
}

/**
 * Export data to CSV format
 */
export function exportToCSV(
  data: any[],
  columns: ExportColumn[],
  filename: string
): void {
  // Create header row
  const headers = columns.map(col => col.header);
  
  // Create data rows
  const rows = data.map(item => 
    columns.map(col => {
      const value = item[col.key];
      if (col.formatter) {
        return col.formatter(value);
      }
      return value ?? '';
    })
  );
  
  // Combine headers and rows
  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => {
      // Escape commas and quotes
      const cellStr = String(cell ?? '');
      if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
        return `"${cellStr.replace(/"/g, '""')}"`;
      }
      return cellStr;
    }).join(','))
    .join('\n');
  
  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
}

/**
 * Export data to Excel format
 */
export function exportToExcel(
  data: any[],
  columns: ExportColumn[],
  filename: string
): void {
  // Prepare worksheet data
  const worksheetData = [
    columns.map(col => col.header),
    ...data.map(item =>
      columns.map(col => {
        const value = item[col.key];
        if (col.formatter) {
          return col.formatter(value);
        }
        return value ?? '';
      })
    )
  ];
  
  // Create workbook and worksheet
  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
  const workbook = XLSX.utils.book_new();
  
  // Set column widths
  const columnWidths = columns.map(col => ({ wch: col.width || 15 }));
  worksheet['!cols'] = columnWidths;
  
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
  
  // Generate Excel file and download
  XLSX.writeFile(workbook, `${filename}.xlsx`);
}

/**
 * Export data to PDF format
 */
export function exportToPDF(
  data: any[],
  columns: ExportColumn[],
  filename: string,
  title?: string
): void {
  const doc = new jsPDF();
  
  // Add title if provided
  if (title) {
    doc.setFontSize(18);
    doc.text(title, 14, 20);
    doc.setFontSize(11);
    doc.text(`Generated on: ${format(new Date(), 'MMM dd, yyyy HH:mm')}`, 14, 30);
  }
  
  // Prepare table data
  const tableData = data.map(item =>
    columns.map(col => {
      const value = item[col.key];
      if (col.formatter) {
        return col.formatter(value);
      }
      return value ?? '';
    })
  );
  
  const headers = columns.map(col => col.header);
  
  // Add table
  autoTable(doc, {
    head: [headers],
    body: tableData,
    startY: title ? 35 : 20,
    styles: { fontSize: 9 },
    headStyles: { fillColor: [66, 139, 202] },
    alternateRowStyles: { fillColor: [245, 245, 245] },
    margin: { top: title ? 35 : 20 },
  });
  
  // Save PDF
  doc.save(`${filename}.pdf`);
}

/**
 * Export data in the specified format
 */
export function exportData(
  data: any[],
  columns: ExportColumn[],
  filename: string,
  format: ExportFormat,
  title?: string
): void {
  if (data.length === 0) {
    throw new Error('No data to export');
  }
  
  switch (format) {
    case 'csv':
      exportToCSV(data, columns, filename);
      break;
    case 'excel':
      exportToExcel(data, columns, filename);
      break;
    case 'pdf':
      exportToPDF(data, columns, filename, title);
      break;
    default:
      throw new Error(`Unsupported export format: ${format}`);
  }
}

