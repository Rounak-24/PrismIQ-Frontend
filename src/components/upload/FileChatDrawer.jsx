import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import useChat from '../../hooks/useChat';
import useChatStore from '../../store/chatStore';
import { X, FileSpreadsheet, RefreshCw } from 'lucide-react';
import ChatPanel from '../chat/ChatPanel';
import LoadingSpinner from '../shared/LoadingSpinner';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import useDashboard from '../../hooks/useDashboard';
import { useQueryClient } from '@tanstack/react-query';

export const FileChatDrawer = ({ file, isOpen, onClose }) => {
  const { sendMessage, messages, isTyping, isLoadingMessages } = useChat();
  const setCurrentSessionId = useChatStore((state) => state.setCurrentSessionId);
  const fileId = file?.id;
  const conversationId = file?.conversationId;

  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { saveDashboard, isSaving } = useDashboard();
  const [showSaveDashboardModal, setShowSaveDashboardModal] = useState(false);
  const [dashboardToSave, setDashboardToSave] = useState(null);
  const [saveDashboardTitle, setSaveDashboardTitle] = useState('');

  const handleTriggerSaveModal = (dashboard) => {
    setDashboardToSave(dashboard);
    setSaveDashboardTitle(dashboard.title || 'My Dashboard');
    setShowSaveDashboardModal(true);
  };

  const handleConfirmSaveDashboard = (e) => {
    e.preventDefault();
    if (dashboardToSave && saveDashboardTitle.trim()) {
      handleSaveDashboard(dashboardToSave, saveDashboardTitle.trim());
    }
  };

  const handleSaveDashboard = (dashboard, customTitle) => {
    const title = customTitle || dashboard.title;
    
    const chartsMapped = (dashboard.charts || []).map((c) => ({
      type: c.type,
      title: c.title,
      xKey: c.xKey,
      yKey: Array.isArray(c.yKey) ? c.yKey[0] : c.yKey,
      data: c.data || [],
    }));

    const chartData = dashboard.charts?.[0]?.data || dashboard.data || [];

    saveDashboard(
      {
        title,
        kpis: dashboard.kpis || [],
        charts: chartsMapped,
        insights: dashboard.insights || [],
        chart_data: chartData,
      },
      {
        onSuccess: () => {
          setShowSaveDashboardModal(false);
          setDashboardToSave(null);
        },
      }
    );
  };

  const handleRefresh = async () => {
    if (!conversationId) return;
    setIsRefreshing(true);
    useChatStore.getState().setTyping(conversationId, false);
    sessionStorage.removeItem(`chat_messages_${conversationId}`);
    await queryClient.invalidateQueries({ queryKey: ['chat-messages', conversationId] });
    setIsRefreshing(false);
  };

  // Set currentSessionId to the conversationId so that useChat hook joins this socket room
  useEffect(() => {
    if (conversationId && isOpen) {
      setCurrentSessionId(conversationId);
    }
    return () => {
      if (isOpen) {
        setCurrentSessionId(null);
      }
    };
  }, [conversationId, isOpen, setCurrentSessionId]);

  const handleSend = (text) => {
    if (file && conversationId) {
      sendMessage(text, {
        isFileChat: true,
        fileId: conversationId,
        supabaseFilePath: file.supabaseFilePath || file.supabaseFileName,
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden select-none">
      {/* Backdrop overlay */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/30 backdrop-blur-sm transition-opacity duration-300 animate-in fade-in"
      />

      {/* Slide-over panel */}
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10 md:pl-16">
        <div className="w-screen max-w-2xl bg-slate-50 shadow-2xl flex flex-col h-full border-l border-slate-100 animate-in slide-in-from-right duration-300">
          
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white shadow-sm shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-10 w-10 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center shrink-0 shadow-sm">
                <FileSpreadsheet className="h-5.5 w-5.5" />
              </div>
              <div className="flex flex-col min-w-0">
                <h2 className="text-sm font-black text-slate-800 tracking-tight leading-none truncate">
                  Querying: {file?.filename || file?.name}
                </h2>
                <span className="text-[9px] text-slate-400 font-bold tracking-wider mt-1.5 uppercase leading-none">
                  FILE CHAT ASSISTANT
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Refresh Button */}
              <Button
                variant="outline"
                size="sm"
                className="p-2 gap-1.5 text-xs font-bold flex items-center"
                onClick={handleRefresh}
                disabled={isRefreshing || isLoadingMessages}
              >
                <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Refresh</span>
              </Button>
              <button
                onClick={onClose}
                className="text-slate-400 hover:text-slate-800 hover:bg-slate-100 p-2 rounded-xl transition-all border border-transparent hover:border-slate-200/50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Chat Content Body */}
          <div className="flex-1 min-h-0 relative bg-slate-50">
            {isLoadingMessages ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <LoadingSpinner />
              </div>
            ) : (
              <div className="h-full flex flex-col p-4 md:p-6 bg-slate-50">
                <ChatPanel 
                  messages={messages} 
                  onSend={handleSend} 
                  isTyping={isTyping} 
                  onSaveDashboard={handleTriggerSaveModal}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Save Dashboard Modal */}
      {showSaveDashboardModal && (
        <Modal
          isOpen={showSaveDashboardModal}
          onClose={() => {
            setShowSaveDashboardModal(false);
            setDashboardToSave(null);
          }}
          title="Save Dashboard Layout"
        >
          <form onSubmit={handleConfirmSaveDashboard} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="save-dashboard-title" className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Dashboard Title
              </label>
              <Input
                id="save-dashboard-title"
                type="text"
                value={saveDashboardTitle}
                onChange={(e) => setSaveDashboardTitle(e.target.value)}
                placeholder="e.g. Q4 Sales Conversion Report"
                required
                autoFocus
              />
            </div>
            <div className="flex justify-end gap-3 mt-2 border-t border-slate-50 pt-4">
              <Button
                variant="outline"
                type="button"
                onClick={() => {
                  setShowSaveDashboardModal(false);
                  setDashboardToSave(null);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                type="submit"
                isLoading={isSaving}
              >
                <span>Save</span>
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

FileChatDrawer.propTypes = {
  file: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string,
    filename: PropTypes.string,
    supabaseFilePath: PropTypes.string,
    supabaseFileName: PropTypes.string,
  }),
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default FileChatDrawer;
