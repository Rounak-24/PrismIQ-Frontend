import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import useChat from '../../hooks/useChat';
import useDashboard from '../../hooks/useDashboard';
import ChatSessionList from '../../components/chat/ChatSessionList';
import ChatPanel from '../../components/chat/ChatPanel';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import { History, MessageSquare, FileDatabase, RefreshCw } from 'lucide-react';
import Button from '../../components/ui/Button';
import useAuthStore from '../../store/authStore';
import useChatStore from '../../store/chatStore';
import useWorkspaceStore from '../../store/workspaceStore';
import { useQueryClient } from '@tanstack/react-query';

export const ChatPage = () => {
  const role = useAuthStore((state) => state.user?.role || 'Viewer');
  const activeWorkspace = useWorkspaceStore((state) => state.activeWorkspace);
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    return () => {
      // Delete cached messages when the user leaves the chat page
      setTimeout(() => {
        if (!window.location.pathname.startsWith('/chat')) {
          console.log('[ChatPage Cleanup] Clearing chat messages cache...');
          // 1. Clear Zustand messages store
          useChatStore.getState().clearAllMessages();
          // 2. Clear React Query 'chat-messages' queries cache
          queryClient.removeQueries({ queryKey: ['chat-messages'] });
          // 3. Clear sessionStorage cache
          const keysToRemove = [];
          for (let i = 0; i < sessionStorage.length; i++) {
            const key = sessionStorage.key(i);
            if (key && key.startsWith('chat_messages_')) {
              keysToRemove.push(key);
            }
          }
          for (const key of keysToRemove) {
            sessionStorage.removeItem(key);
          }
        }
      }, 50);
    };
  }, [queryClient]);

  const {
    sessions,
    currentSessionId,
    messages,
    isTyping,
    createSession,
    sendMessage,
    deleteSession,
    updateSession,
    setCurrentSession,
    isLoadingSessions,
    isLoadingMessages,
  } = useChat();

  const { saveDashboard, isSaving } = useDashboard();
  
  // Prompt Modal and Delete Modal States
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [targetDeleteId, setTargetDeleteId] = useState(null);
  const [showHistoryMobile, setShowHistoryMobile] = useState(false);
  
  const [isPromptOpen, setIsPromptOpen] = useState(false);
  const [sessionName, setSessionName] = useState('');
  const [fileToQuery, setFileToQuery] = useState(null);

  const [isNewChatModalOpen, setIsNewChatModalOpen] = useState(false);
  const [newChatNameVal, setNewChatNameVal] = useState('');

  // Save Dashboard Modal states
  const [showSaveDashboardModal, setShowSaveDashboardModal] = useState(false);
  const [dashboardToSave, setDashboardToSave] = useState(null);
  const [saveDashboardTitle, setSaveDashboardTitle] = useState('');

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isRefreshingMessages, setIsRefreshingMessages] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    const workspaceId = activeWorkspace?.id || '';
    if (workspaceId) {
      sessionStorage.removeItem(`chat_sessions_${workspaceId}`);
    }
    await queryClient.invalidateQueries({ queryKey: ['chat-sessions'] });
    setIsRefreshing(false);
  };

  const handleRefreshMessages = async () => {
    if (!currentSessionId) return;
    setIsRefreshingMessages(true);
    // Clear sessionStorage cache for messages of active session
    sessionStorage.removeItem(`chat_messages_${currentSessionId}`);
    // Clear typing status
    useChatStore.getState().setTyping(currentSessionId, false);
    // Invalidate messages query
    await queryClient.invalidateQueries({ queryKey: ['chat-messages', currentSessionId] });
    setIsRefreshingMessages(false);
  };

  // Check navigation redirect state for auto-prompting querying files
  useEffect(() => {
    if (location.state && location.state.autoPrompt && location.state.supabaseFileName) {
      setFileToQuery({
        supabaseFileName: location.state.supabaseFileName,
        fileName: location.state.fileName,
      });
      setSessionName(`Query: ${location.state.fileName}`);
      setIsPromptOpen(true);
      
      // Clear react router navigation state on capture
      navigate('/chat', { replace: true, state: {} });
    }
  }, [location, navigate]);

  const handleDeleteClick = (sessionId) => {
    setTargetDeleteId(sessionId);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = () => {
    if (targetDeleteId) {
      deleteSession(targetDeleteId);
    }
    setShowDeleteModal(false);
    setTargetDeleteId(null);
  };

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
    
    // Map charts to backend expected schema format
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

  const handleCreateFileSession = (e) => {
    e.preventDefault();
    if (sessionName.trim() && fileToQuery) {
      createSession({
        title: sessionName.trim(),
        supabaseFileName: fileToQuery.supabaseFileName,
      });
      setIsPromptOpen(false);
      setFileToQuery(null);
    }
  };

  const handleTriggerNewChatName = () => {
    setNewChatNameVal('New Session');
    setIsNewChatModalOpen(true);
  };

  const handleCreateNewChatSubmit = (e) => {
    e.preventDefault();
    if (newChatNameVal.trim()) {
      createSession(newChatNameVal.trim());
      setIsNewChatModalOpen(false);
      setNewChatNameVal('');
    }
  };

  if (isLoadingSessions) {
    return <LoadingSpinner fullPage />;
  }

  // Find the active session object to retrieve metadata details
  const activeSessionObj = Array.isArray(sessions) ? sessions.find((s) => s.id === currentSessionId) : null;

  return (
    <div className="flex h-[calc(100vh-8.5rem)] rounded-2xl border border-slate-100 bg-white overflow-hidden shadow-sm relative">
      
      {/* Session History Sidebar Panel */}
      <div
        className={`w-64 border-r border-slate-100 shrink-0 md:block ${
          showHistoryMobile ? 'fixed inset-y-16 left-0 z-20 w-64 bg-white shadow-xl animate-in slide-in-from-left duration-200' : 'hidden'
        }`}
      >
        <ChatSessionList
          sessions={sessions}
          currentSessionId={currentSessionId}
          onSelectSession={(id) => {
            setCurrentSession(id);
            setShowHistoryMobile(false);
          }}
          onCreateSession={handleTriggerNewChatName}
          onDeleteSession={handleDeleteClick}
          onUpdateSession={updateSession}
          onRefreshSessions={handleRefresh}
          isRefreshingSessions={isRefreshing}
        />
      </div>

      {/* Main chat window container */}
      <div className="flex-1 flex flex-col min-w-0 bg-slate-50/10">
        {/* Top Chat Bar header */}
        <div className="h-14 bg-white border-b border-slate-100 px-6 flex items-center justify-between shrink-0 select-none">
          <div className="flex items-center gap-2.5 min-w-0">
            <MessageSquare className="h-5 w-5 text-indigo-600 shrink-0" />
            <h2 className="text-sm font-black text-slate-800 shrink-0">Conversational Analytics</h2>
            
            {/* File Scoped Context Indicator */}
            {activeSessionObj?.supabaseFileName && (
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full border border-emerald-100 bg-emerald-50 text-[10px] font-bold text-emerald-700 animate-pulse shrink-0 truncate max-w-[200px] md:max-w-sm">
                <FileDatabase className="h-3 w-3 text-emerald-600" />
                <span className="truncate">Scoped to: {activeSessionObj.title}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Refresh Button */}
            <Button
              variant="outline"
              size="sm"
              className="p-2 gap-1.5 text-xs font-bold flex items-center"
              onClick={handleRefreshMessages}
              disabled={isRefreshingMessages || isLoadingMessages}
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshingMessages ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </Button>

            {/* Mobile History Toggle Button */}
            <Button
              variant="outline"
              size="sm"
              className="md:hidden p-2"
              onClick={() => setShowHistoryMobile(!showHistoryMobile)}
            >
              <History className="h-4.5 w-4.5" />
            </Button>
          </div>
        </div>

        {/* Chat Feed Renderer */}
        <div className="flex-1 min-h-0 p-4 md:p-6">
          <ChatPanel
            messages={messages}
            onSend={sendMessage}
            isTyping={isTyping}
            onSaveDashboard={handleTriggerSaveModal}
          />
        </div>
      </div>

      {/* Enter Session Name Modal (for querying files) */}
      <Modal isOpen={isPromptOpen} onClose={() => setIsPromptOpen(false)} title="Initialize File Query Session">
        <form onSubmit={handleCreateFileSession} className="flex flex-col gap-4">
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 flex items-start gap-2.5">
            <FileDatabase className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-black text-slate-700">Target File Scoped Context</span>
              <span className="text-[10px] font-semibold text-slate-400 truncate max-w-xs">{fileToQuery?.fileName}</span>
            </div>
          </div>

          <Input
            type="text"
            label="Conversational Session Name"
            placeholder="e.g. Q3 Sales Trends Analysis"
            value={sessionName}
            onChange={(e) => setSessionName(e.target.value)}
            required
            autoFocus
          />

          <div className="flex items-center justify-end gap-3 border-t border-slate-50 pt-4 mt-2">
            <Button variant="ghost" type="button" onClick={() => setIsPromptOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              <span>Start Analysis</span>
            </Button>
          </div>
        </form>
      </Modal>

      {/* Enter New Session Name Modal */}
      <Modal isOpen={isNewChatModalOpen} onClose={() => setIsNewChatModalOpen(false)} title="Start New Discussion">
        <form onSubmit={handleCreateNewChatSubmit} className="flex flex-col gap-4">
          <Input
            type="text"
            label="Discussion Session Name"
            placeholder="e.g. Google Search Ads ROI Deep-Dive"
            value={newChatNameVal}
            onChange={(e) => setNewChatNameVal(e.target.value)}
            required
            autoFocus
          />

          <div className="flex items-center justify-end gap-3 border-t border-slate-50 pt-4 mt-2">
            <Button variant="ghost" type="button" onClick={() => setIsNewChatModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              <span>Create Session</span>
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Session Delete dialog */}
      <ConfirmDialog
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Discussion?"
        description="This will permanently delete this conversational history and charts."
      />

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

export default ChatPage;
