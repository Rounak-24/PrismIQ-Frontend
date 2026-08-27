import React, { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Download, FileSpreadsheet, FileText, Image, ChevronDown } from 'lucide-react';
import Button from '../ui/Button';
import { exportToCSV, exportToExcel, exportToPNG, exportToPDF } from '../../utils/exportHelpers';

export const ExportMenu = ({ elementId, csvData = [], filename = 'report' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleExportCSV = () => {
    exportToCSV(csvData, `${filename}.csv`);
    setIsOpen(false);
  };

  const handleExportExcel = () => {
    exportToExcel(csvData, `${filename}.xlsx`);
    setIsOpen(false);
  };

  const handleExportPNG = () => {
    if (elementId) {
      exportToPNG(elementId, `${filename}.png`);
    }
    setIsOpen(false);
  };

  const handleExportPDF = () => {
    if (elementId) {
      exportToPDF(elementId, `${filename}.pdf`);
    }
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        variant="outline"
        className="flex items-center gap-2"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Download className="h-4 w-4" />
        <span>Export</span>
        <ChevronDown className="h-4 w-4 opacity-50" />
      </Button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-100 bg-white p-1.5 shadow-lg z-20 flex flex-col gap-0.5 animate-in fade-in slide-in-from-top-2 duration-150">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 py-1.5 border-b border-slate-50 mb-1 select-none">
            Download Format
          </span>
          {csvData && csvData.length > 0 && (
            <>
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-lg text-left transition-colors"
              >
                <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                <span>Export to CSV</span>
              </button>
              <button
                onClick={handleExportExcel}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-lg text-left transition-colors border-b border-slate-50 pb-2 mb-1"
              >
                <FileSpreadsheet className="h-4 w-4 text-teal-600" />
                <span>Export to Excel</span>
              </button>
            </>
          )}
          {elementId && (
            <>
              <button
                onClick={handleExportPNG}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-lg text-left transition-colors"
              >
                <Image className="h-4 w-4 text-indigo-600" />
                <span>Download PNG Image</span>
              </button>
              <button
                onClick={handleExportPDF}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-lg text-left transition-colors"
              >
                <FileText className="h-4 w-4 text-rose-600" />
                <span>Download PDF Report</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

ExportMenu.propTypes = {
  elementId: PropTypes.string,
  csvData: PropTypes.arrayOf(PropTypes.object),
  filename: PropTypes.string,
};

export default ExportMenu;
