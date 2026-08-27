import React, { useState, useRef } from 'react';
import PropTypes from 'prop-types';
import { UploadCloud, FileSpreadsheet, Loader2, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

export const FileUploadZone = ({ onUpload, isUploading, progress }) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const processFile = (file) => {
    if (!file) return;
    const name = file.name.toLowerCase();
    if (!name.endsWith('.csv') && !name.endsWith('.xlsx') && !name.endsWith('.xls')) {
      toast.error('Only CSV or Excel (.xlsx/.xls) spreadsheet datasets are supported.');
      return;
    }
    // Call upload handler
    onUpload(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv, .xlsx, .xls"
        className="hidden"
        onChange={handleChange}
        disabled={isUploading}
      />

      {/* Drag container box */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerFileSelect}
        className={`w-full border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer select-none transition-all min-h-[260px] ${
          isDragActive
            ? 'border-indigo-600 bg-indigo-50/20'
            : 'border-slate-200 hover:border-indigo-500 hover:bg-slate-50/40 bg-white'
        }`}
      >
        {isUploading ? (
          <div className="flex flex-col items-center gap-4 w-full max-w-xs">
            <Loader2 className="h-10 w-10 text-indigo-600 animate-spin" />
            <div className="flex flex-col gap-1 w-full text-center">
              <span className="text-xs font-bold text-slate-700">Uploading dataset...</span>
              <span className="text-[10px] text-slate-400 font-semibold">{progress}% completed</span>
            </div>
            {/* Visual Progress Bar */}
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200/50">
              <div
                className="bg-indigo-600 h-full rounded-full transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="p-4 bg-slate-50 text-slate-400 rounded-2xl border border-slate-200/30 group-hover:text-indigo-500 transition-colors">
              <UploadCloud className="h-8 w-8 text-slate-400" />
            </div>
            <div className="flex flex-col gap-1.5">
              <h3 className="text-sm font-bold text-slate-800">
                Drag & drop dataset or <span className="text-indigo-600 underline">select file</span>
              </h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                SUPPORTS CSV, XLS, XLSX UP TO 10MB
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full border border-indigo-100 bg-indigo-50 text-[10px] font-bold text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI will parse details and extract headers</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

FileUploadZone.propTypes = {
  onUpload: PropTypes.func.isRequired,
  isUploading: PropTypes.bool.isRequired,
  progress: PropTypes.number.isRequired,
};

export default FileUploadZone;
