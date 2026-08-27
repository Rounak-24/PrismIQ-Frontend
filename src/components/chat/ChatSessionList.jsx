import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { MessageSquare, PlusCircle, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '../ui/Button';

export const ChatSessionList = ({
  sessions = [],
  currentSessionId,
  onSelectSession,
  onCreateSession,
  onDeleteSession,
  onUpdateSession,
  onRefreshSessions,
  isRefreshingSessions = false,
}) => {
  const navigate = useNavigate();
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [editingSessionId, setEditingSessionId] = useState(null);
  const [editTitleVal, setEditTitleVal] = useState('');

  const handleStartRename = (session) => {
    setEditingSessionId(session.id);
    setEditTitleVal(session.title);
    setActiveMenuId(null);
  };

  const handleRenameSubmit = (sessionId) => {
    if (editTitleVal.trim()) {
      onUpdateSession(sessionId, { title: editTitleVal.trim() });
    }
    setEditingSessionId(null);
  };

  const handleInputKeyDown = (e, sessionId) => {
    if (e.key === 'Enter') {
      handleRenameSubmit(sessionId);
    } else if (e.key === 'Escape') {
      setEditingSessionId(null);
    }
  };

  const handleNavigateToFile = (supabaseFileName) => {
    navigate('/upload', {
      state: {
        highlightSupabaseFileName: supabaseFileName
      }
    });
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 border-r border-slate-100 w-full shrink-0 select-none">
      {/* Start session action */}
      <div className="p-4 border-b border-slate-100 bg-white shrink-0 flex items-center gap-2">
        <Button
          variant="outline"
          className="flex-1 flex items-center justify-center gap-2 border-indigo-200 text-indigo-700 bg-indigo-50/20 hover:bg-indigo-50/50 text-xs font-bold uppercase tracking-wider"
          onClick={() => onCreateSession('New Session')}
        >
          <PlusCircle className="h-4 w-4" />
          <span>New Discussion</span>
        </Button>
        {onRefreshSessions && (
          <Button
            variant="outline"
            className="p-2 border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800 flex items-center justify-center"
            onClick={onRefreshSessions}
            disabled={isRefreshingSessions}
            title="Refresh discussions list"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshingSessions ? 'animate-spin' : ''}`} />
          </Button>
        )}
      </div>

      {/* List content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1 bg-slate-50/50">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-3 py-2 block">
          Recent Inquiries
        </span>
        {sessions.length === 0 ? (
          <div className="text-center py-8 text-xs font-medium text-slate-400">
            No inquiries yet.
          </div>
        ) : (
          sessions.map((session) => {
            const isSelected = currentSessionId === session.id;
            const isEditing = editingSessionId === session.id;

            return (
              <div
                key={session.id}
                className={`group relative flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-bold cursor-pointer transition-all hover:bg-white hover:shadow-sm ${
                  isSelected
                    ? 'bg-white border border-slate-200/50 text-indigo-600 shadow-sm'
                    : 'border border-transparent text-slate-600'
                }`}
                onClick={() => {
                  if (!isEditing) {
                    onSelectSession(session.id);
                  }
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <MessageSquare
                    className={`h-4 w-4 shrink-0 ${
                      isSelected ? 'text-indigo-600' : 'text-slate-400 group-hover:text-indigo-500'
                    }`}
                  />
                  {isEditing ? (
                    <input
                      type="text"
                      className="flex-1 min-w-0 bg-slate-50 border border-slate-200 rounded-lg px-2 py-0.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                      value={editTitleVal}
                      onChange={(e) => setEditTitleVal(e.target.value)}
                      onKeyDown={(e) => handleInputKeyDown(e, session.id)}
                      onBlur={() => handleRenameSubmit(session.id)}
                      onClick={(e) => e.stopPropagation()}
                      autoFocus
                    />
                  ) : (
                    <div className="flex items-center gap-1.5 min-w-0 flex-1">
                      <span className="truncate leading-none">{session.title}</span>
                      {session.supabaseFileName && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleNavigateToFile(session.supabaseFileName);
                          }}
                          className="p-1 rounded text-emerald-600 hover:bg-emerald-50 shrink-0 flex items-center justify-center"
                          title="View scoped dataset source file"
                        >
                          {/* FileSpreadsheet small inline SVG Icon */}
                          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {!isEditing && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMenuId(activeMenuId === session.id ? null : session.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all ml-1.5"
                    title="Session Actions"
                  >
                    {/* MoreVertical SVG Icon */}
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <circle cx="12" cy="12" r="1" />
                      <circle cx="12" cy="5" r="1" />
                      <circle cx="12" cy="19" r="1" />
                    </svg>
                  </button>
                )}

                {/* Dropdown Menu actions */}
                {activeMenuId === session.id && (
                  <>
                    {/* Click outside shield overlay */}
                    <div
                      className="fixed inset-0 z-10"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenuId(null);
                      }}
                    />
                    {/* Dropdown list */}
                    <div
                      className="absolute right-2 top-8 bg-white border border-slate-100 rounded-xl shadow-lg py-1.5 z-20 w-36 select-none"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => handleStartRename(session)}
                        className="w-full text-left px-3 py-1.5 hover:bg-slate-50 flex items-center text-slate-700 hover:text-slate-900"
                      >
                        {/* Edit icon */}
                        <svg className="h-3.5 w-3.5 mr-2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                        <span>Rename</span>
                      </button>
                      <button
                        onClick={() => {
                          setActiveMenuId(null);
                          onDeleteSession(session.id);
                        }}
                        className="w-full text-left px-3 py-1.5 hover:bg-rose-50/50 flex items-center text-rose-600 font-bold"
                      >
                        {/* Trash2 icon */}
                        <svg className="h-3.5 w-3.5 mr-2 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        <span>Delete</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

ChatSessionList.propTypes = {
  sessions: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
      created: PropTypes.string.isRequired,
      supabaseFileName: PropTypes.string,
    })
  ),
  currentSessionId: PropTypes.string,
  onSelectSession: PropTypes.func.isRequired,
  onCreateSession: PropTypes.func.isRequired,
  onDeleteSession: PropTypes.func.isRequired,
  onUpdateSession: PropTypes.func.isRequired,
  onRefreshSessions: PropTypes.func,
  isRefreshingSessions: PropTypes.bool,
};

export default ChatSessionList;
