import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { formatDate } from '../../utils/dateHelpers';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '../ui/Button';

const InteractableDate = ({ dateString }) => {
  const [showAbsolute, setShowAbsolute] = useState(false);
  if (!dateString) return <span>Unknown date</span>;

  const dateObj = new Date(dateString);
  const isValid = !isNaN(dateObj.getTime());
  if (!isValid) return <span>{dateString}</span>;

  // Format relative time
  const getRelativeTime = (d) => {
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSecs < 60) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    // Fall back to standard relative formatted date
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  const relativeText = getRelativeTime(dateObj);
  const absoluteText = dateObj.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        setShowAbsolute(!showAbsolute);
      }}
      className="inline-flex items-center gap-1 hover:text-indigo-600 active:scale-95 transition-all cursor-pointer font-bold select-none border border-slate-100 hover:border-indigo-100 bg-slate-50/50 hover:bg-indigo-50/20 px-2 py-0.5 rounded-md"
      title={`Click to switch format (${showAbsolute ? 'relative' : 'absolute'})`}
    >
      {/* Clock icon */}
      <svg className="h-3 w-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span>{showAbsolute ? absoluteText : relativeText}</span>
    </button>
  );
};

export const UploadedFilesList = ({ files = [], onDeleteFile, onStartQuerying }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const filesArray = Array.isArray(files) ? files : [];
  if (filesArray.length === 0) return null;

  const highlightSupabaseFileName = location.state?.highlightSupabaseFileName;

  const handleStartQuerying = (file) => {
    if (onStartQuerying) {
      onStartQuerying(file);
    } else {
      navigate('/chat', {
        state: {
          supabaseFileName: file.supabaseFilePath || file.supabaseFileName,
          fileName: file.filename || file.name,
          autoPrompt: true, // Instruct chat page to prompt for session name
        }
      });
    }
  };

  return (
    <div className="flex flex-col gap-4 w-full select-none">
      <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
        Previously Uploaded Datasets
      </h3>
      <div className="flex flex-col gap-4">
        {filesArray.map((file) => {
          const filePath = file.supabaseFilePath || file.supabaseFileName;
          const isHighlighted = filePath && filePath === highlightSupabaseFileName;
          
          return (
            <div
              key={file.id}
              className={`bg-white border rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-md transition-all ${
                isHighlighted
                  ? 'border-emerald-500 bg-emerald-50/15 ring-2 ring-emerald-500/20 animate-pulse'
                  : 'border-slate-100'
              }`}
            >
              {/* File info details */}
              <div className="flex gap-4 items-start min-w-0">
                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100/50 shrink-0 flex items-center justify-center">
                  {/* FileSpreadsheet Inline SVG Icon */}
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="flex flex-col gap-1.5 min-w-0">
                  <span className="text-sm font-bold text-slate-800 truncate leading-none">
                    {file.filename || file.name}
                  </span>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 font-semibold leading-none mt-1">
                    <span className="flex items-center gap-1">
                      {/* Code Icon / Format */}
                      <svg className="h-3.5 w-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414a1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                      <span className="uppercase">{file.format || 'CSV'}</span>
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="flex items-center gap-1">
                      {/* HardDrive Inline SVG Icon */}
                      <svg className="h-3.5 w-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
                      </svg>
                      <span>{file.size ? `${file.size} B` : 'Unknown size'}</span>
                    </span>
                    {file.uploadedBy && (
                      <>
                        <span className="text-slate-300">•</span>
                        <span className="flex items-center gap-1">
                          {/* User Icon */}
                          <svg className="h-3.5 w-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          <span>By {file.uploadedBy}</span>
                        </span>
                      </>
                    )}
                    {(file.createdAt || file.uploadedAt) && (
                      <>
                        <span className="text-slate-300">•</span>
                        <span className="flex items-center gap-1 text-slate-400">
                          <InteractableDate dateString={file.createdAt || file.uploadedAt} />
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Action buttons (Querying / Delete) */}
              <div className="flex items-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  className="gap-1.5 text-xs py-2 px-4.5 flex items-center"
                  onClick={() => handleStartQuerying(file)}
                >
                  {/* MessageSquare Inline SVG Icon */}
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <span>Start Querying</span>
                </Button>
                {onDeleteFile && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl border border-transparent hover:border-rose-100 flex items-center justify-center"
                    onClick={() => onDeleteFile(file.id)}
                    title="Delete dataset"
                  >
                    {/* Trash2 Inline SVG Icon */}
                    <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

UploadedFilesList.propTypes = {
  files: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      name: PropTypes.string,
      filename: PropTypes.string,
      size: PropTypes.string,
      uploadedAt: PropTypes.string,
      supabaseFileName: PropTypes.string,
      supabaseFilePath: PropTypes.string,
    })
  ),
  onDeleteFile: PropTypes.func,
  onStartQuerying: PropTypes.func,
};

export default UploadedFilesList;
