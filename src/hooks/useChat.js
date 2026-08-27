import React, { useEffect, useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import chatApi from '../api/chat.api';
import useChatStore from '../store/chatStore';
import useWorkspaceStore from '../store/workspaceStore';
import socketService from '../services/socket.service';
import useAuthStore from '../store/authStore';

// Clear chat cache on script load (fires once when browser refreshes)
try {
  const keysToRemove = [];
  for (let i = 0; i < sessionStorage.length; i++) {
    const key = sessionStorage.key(i);
    if (key && (key.startsWith('chat_sessions_') || key.startsWith('chat_messages_'))) {
      keysToRemove.push(key);
    }
  }
  for (const key of keysToRemove) {
    sessionStorage.removeItem(key);
  }
  console.log('[useChat Cache] Initialized and cleared chat sessions/messages sessionStorage cache.');
} catch (e) {
  console.error('[useChat Cache] Failed to initialize sessionStorage cache cleaner:', e);
}

// Safe random UUID generator compatible with older browsers
const generateUUID = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

// Map raw incoming socket messages to frontend formats
const mapIncomingMessage = (rawMsg) => {
  console.log('[mapIncomingMessage] Raw input:', rawMsg);

  let msgObj = rawMsg;
  if (typeof rawMsg === 'string') {
    try {
      msgObj = JSON.parse(rawMsg);
      console.log('[mapIncomingMessage] Successfully parsed JSON string to object:', msgObj);
    } catch (e) {
      console.error('[mapIncomingMessage] Failed to parse JSON string:', e);
    }
  }

  if (!msgObj || typeof msgObj !== 'object') {
    msgObj = {};
  }

  let sender = 'ai';
  if (msgObj.senderType) {
    const sType = msgObj.senderType.toLowerCase();
    if (sType === 'user') sender = 'user';
    else if (sType === 'ai') sender = 'ai';
  } else if (msgObj.sender) {
    sender = msgObj.sender.toLowerCase();
  }

  // Dynamic search for any array of objects inside msgObj or dashboardObj
  const findArrayOfObjects = (obj) => {
    if (!obj || typeof obj !== 'object') return null;
    for (const key of Object.keys(obj)) {
      if (['insightFocus', 'kpis', 'follow_up_questions', 'followUpQuestions', 'yAxis', 'yKeys'].includes(key)) continue;
      const val = obj[key];
      if (Array.isArray(val) && val.length > 0 && typeof val[0] === 'object') {
        return val;
      }
    }
    return null;
  };

  let dashboardObj = msgObj.dashboard || msgObj.dashboards || null;
  if (Array.isArray(dashboardObj)) {
    dashboardObj = dashboardObj[0] || null;
  }

  if (dashboardObj && typeof dashboardObj === 'object') {
    dashboardObj = { ...dashboardObj };
    
    // Support singular chart mapping if present
    if (dashboardObj.chart && !dashboardObj.charts) {
      dashboardObj.charts = [
        {
          type: dashboardObj.chart.type,
          title: dashboardObj.chart.title || dashboardObj.title || 'Report Chart',
          xKey: dashboardObj.chart.xAxis || dashboardObj.chart.xKey,
          yKey: dashboardObj.chart.yAxis || dashboardObj.chart.yKey,
          data: dashboardObj.chart.data || dashboardObj.chart_data || dashboardObj.chartData || dashboardObj.data || [],
        }
      ];
    }

    // Ensure every chart in charts list has valid keys and data resolved
    if (dashboardObj.charts && Array.isArray(dashboardObj.charts)) {
      dashboardObj.charts = dashboardObj.charts.map((c) => {
        const xKeyVal = c.xKey || c.xAxis || null;
        const yKeyVal = c.yKey || c.yAxis || null;
        
        let chartData = c.data || dashboardObj.chart_data || dashboardObj.chartData || dashboardObj.data || msgObj.chart_data || msgObj.chartData || msgObj.data || msgObj.dataset || null;
        if (!chartData || chartData.length === 0) {
          chartData = findArrayOfObjects(msgObj) || findArrayOfObjects(dashboardObj) || [];
        }

        return {
          ...c,
          xKey: xKeyVal,
          yKey: yKeyVal,
          data: chartData,
        };
      });
    }

    // Map insightFocus
    if (dashboardObj.insightFocus && !dashboardObj.insights) {
      dashboardObj.insights = dashboardObj.insightFocus;
    }
  }

  const mapped = {
    id: msgObj.id || 'msg-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
    sender,
    text: msgObj.content || msgObj.text || '',
    timestamp: msgObj.sentAt || msgObj.timestamp || new Date().toISOString(),
    senderName: msgObj.senderName || null,
    dashboard: dashboardObj,
    messageType: msgObj.messageType || 'chat',
    clientSideMessageId: msgObj.clientSideMessageId || null,
    followUpQuestions: msgObj.follow_up_questions || msgObj.follow_up_question || msgObj.followUpQuestions || msgObj.followUpQuestion || null,
    sessionId: msgObj.sessionId || null,
  };

  console.log('[mapIncomingMessage] Mapped output:', mapped);
  return mapped;
};

export const useChat = () => {
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.accessToken);
  const {
    sessions,
    currentSessionId,
    messages,
    typingStates,
    setSessions,
    setCurrentSessionId,
    addSession,
    setMessages,
    addMessage,
    setTyping,
    deleteSession: deleteStoreSession,
    updateSession: updateStoreSession,
    markSessionAsActive,
  } = useChatStore();

  // Socket Connection handler
  useEffect(() => {
    if (currentSessionId && token) {
      // Connect to socket server
      socketService.connect();
      // Join active chat session room
      socketService.joinSession(currentSessionId);

      // Listen for incoming messages (AI replies)
      socketService.onMessage((rawMsg) => {
        const mappedMsg = mapIncomingMessage(rawMsg);
        const targetSessionId = mappedMsg.sessionId || currentSessionId;
        
        // Match clientSideMessageId in the target session's messages
        const currentMsgs = useChatStore.getState().messages[targetSessionId] || [];
        const isDuplicate = mappedMsg.clientSideMessageId && currentMsgs.some(
          (m) => m.clientSideMessageId === mappedMsg.clientSideMessageId
        );

        if (!isDuplicate) {
          addMessage(targetSessionId, mappedMsg);
          const updatedMsgs = [...currentMsgs, mappedMsg];
          sessionStorage.setItem(`chat_messages_${targetSessionId}`, JSON.stringify(updatedMsgs));

          // Optimistically update React Query's cached data for 'chat-messages'
          queryClient.setQueryData(['chat-messages', targetSessionId], (oldData) => {
            if (!oldData) return [rawMsg];
            if (Array.isArray(oldData)) {
              return [...oldData, rawMsg];
            }
            if (oldData.messages && Array.isArray(oldData.messages)) {
              return {
                ...oldData,
                messages: [...oldData.messages, rawMsg]
              };
            }
            if (oldData.data && Array.isArray(oldData.data)) {
              return {
                ...oldData,
                data: [...oldData.data, rawMsg]
              };
            }
            if (oldData.data && oldData.data.messages && Array.isArray(oldData.data.messages)) {
              return {
                ...oldData,
                data: {
                  ...oldData.data,
                  messages: [...oldData.data.messages, rawMsg]
                }
              };
            }
            return oldData;
          });
        }
        markSessionAsActive(targetSessionId);
        setTyping(targetSessionId, false);
      });

      // Listen for job enqueued
      socketService.onJobEnqueued(() => {
        setTyping(currentSessionId, true);
      });

      // Listen for errors from backend
      socketService.onError((errorData) => {
        toast.error(errorData?.message || 'An error occurred during communication.');
        setTyping(currentSessionId, false);
      });

      return () => {
        socketService.leaveSession(currentSessionId);
        socketService.offMessage();
        socketService.offJobEnqueued();
        socketService.offError();
      };
    }
  }, [currentSessionId, token, addMessage, setTyping, queryClient]);

  // Session Query
  const activeWorkspace = useWorkspaceStore((state) => state.activeWorkspace);
  const workspaceId = activeWorkspace?.id || '';

  const sessionsQuery = useQuery({
    queryKey: ['chat-sessions', workspaceId],
    queryFn: async () => {
      const cached = sessionStorage.getItem(`chat_sessions_${workspaceId}`);
      if (cached) {
        console.log('[useSessionsQuery] Loading from sessionStorage cache for workspace:', workspaceId);
        return JSON.parse(cached);
      }
      console.log('[useSessionsQuery] Fetching from API for workspace:', workspaceId);
      const data = await chatApi.getSessions(workspaceId);
      sessionStorage.setItem(`chat_sessions_${workspaceId}`, JSON.stringify(data));
      return data;
    },
    enabled: !!workspaceId,
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const sessionsData = sessionsQuery.data;
  useEffect(() => {
    if (sessionsData) {
      let sessionsList = [];
      if (Array.isArray(sessionsData)) {
        sessionsList = sessionsData;
      } else if (sessionsData) {
        if (Array.isArray(sessionsData.sessions)) {
          sessionsList = sessionsData.sessions;
        } else if (Array.isArray(sessionsData.data)) {
          sessionsList = sessionsData.data;
        } else if (sessionsData.data && Array.isArray(sessionsData.data.sessions)) {
          sessionsList = sessionsData.data.sessions;
        }
      }
      setSessions(sessionsList);
      if (sessionsList.length > 0 && !currentSessionId) {
        setCurrentSessionId(sessionsList[0].id);
      }
    }
  }, [sessionsData, currentSessionId]);

  // Messages Query
  const newSessionIds = useChatStore((state) => state.newSessionIds || []);
  const isNewSession = newSessionIds.includes(currentSessionId);

  const isInitialLoadRef = useRef(true);
  const [clickedSessionIds, setClickedSessionIds] = useState([]);

  // Optimistically load from localStorage cache immediately when session switches
  useEffect(() => {
    if (currentSessionId) {
      const cached = sessionStorage.getItem(`chat_messages_${currentSessionId}`);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          const mappedList = parsed.map((m) => mapIncomingMessage(m));
          setMessages(currentSessionId, mappedList);
        } catch (e) {}
      }
    }
  }, [currentSessionId, setMessages]);

  const messagesQuery = useQuery({
    queryKey: ['chat-messages', currentSessionId],
    queryFn: async () => {
      const isClicked = clickedSessionIds.includes(currentSessionId);
      const isDefaultOnLoad = isInitialLoadRef.current;

      if (isInitialLoadRef.current) {
        isInitialLoadRef.current = false;
        if (currentSessionId) {
          setClickedSessionIds((prev) => {
            if (!prev.includes(currentSessionId)) {
              return [...prev, currentSessionId];
            }
            return prev;
          });
        }
      }

      const cached = sessionStorage.getItem(`chat_messages_${currentSessionId}`);
      if (!isClicked && !isDefaultOnLoad && cached) {
        console.log('[messagesQuery] Bypassing API, returning cached messages for:', currentSessionId);
        return JSON.parse(cached);
      }

      console.log('[messagesQuery] Fetching fresh messages from API for:', currentSessionId);
      const data = await chatApi.getSessionMessages(currentSessionId);
      sessionStorage.setItem(`chat_messages_${currentSessionId}`, JSON.stringify(data));
      return data;
    },
    enabled: !!currentSessionId && !isNewSession,
    staleTime: 10000,
  });

  const messagesData = messagesQuery.data;
  useEffect(() => {
    if (messagesData && currentSessionId) {
      let messagesList = [];
      if (Array.isArray(messagesData)) {
        messagesList = messagesData;
      } else if (messagesData) {
        if (Array.isArray(messagesData.messages)) {
          messagesList = messagesData.messages;
        } else if (Array.isArray(messagesData.data)) {
          messagesList = messagesData.data;
        } else if (messagesData.data && Array.isArray(messagesData.data.messages)) {
          messagesList = messagesData.data.messages;
        }
      }
      // Map all messages to frontend formats
      const mappedList = messagesList.map((m) => mapIncomingMessage(m));
      setMessages(currentSessionId, mappedList);
    }
  }, [messagesData, currentSessionId, setMessages]);

  const createSessionMutation = useMutation({
    mutationFn: ({ title, supabaseFileName }) => {
      const activeWorkspace = useWorkspaceStore.getState().activeWorkspace;
      const workspaceId = activeWorkspace?.id || '';
      return chatApi.createSession(title, workspaceId, supabaseFileName);
    },
    onSuccess: (newSession) => {
      let sessionObj = newSession;
      if (newSession) {
        if (newSession.session) {
          sessionObj = newSession.session;
        } else if (newSession.data) {
          sessionObj = newSession.data;
        }
      }
      
      if (sessionObj) {
        sessionObj.title = sessionObj.title || sessionObj.name || 'New Session';
        addSession(sessionObj);
      }

      // Update sessionStorage cache
      const activeWorkspace = useWorkspaceStore.getState().activeWorkspace;
      const workspaceId = activeWorkspace?.id || '';
      if (workspaceId) {
        const currentSessions = useChatStore.getState().sessions;
        sessionStorage.setItem(`chat_sessions_${workspaceId}`, JSON.stringify(currentSessions));
      }

      queryClient.invalidateQueries({ queryKey: ['chat-sessions'] });
      toast.success('New chat session started');
    },
  });

  const deleteSessionMutation = useMutation({
    mutationFn: (sessionId) => chatApi.deleteSession(sessionId),
    onSuccess: (_, sessionId) => {
      deleteStoreSession(sessionId);
      sessionStorage.removeItem(`chat_messages_${sessionId}`);

      // Update sessionStorage cache
      const activeWorkspace = useWorkspaceStore.getState().activeWorkspace;
      const workspaceId = activeWorkspace?.id || '';
      if (workspaceId) {
        const currentSessions = useChatStore.getState().sessions;
        sessionStorage.setItem(`chat_sessions_${workspaceId}`, JSON.stringify(currentSessions));
      }

      queryClient.invalidateQueries({ queryKey: ['chat-sessions'] });
      toast.success('Chat session deleted');
    },
  });

  const updateSessionMutation = useMutation({
    mutationFn: ({ sessionId, title }) => chatApi.updateSession(sessionId, { title }),
    onSuccess: (updatedSession, variables) => {
      let sessionObj = updatedSession;
      if (updatedSession) {
        if (updatedSession.session) {
          sessionObj = updatedSession.session;
        } else if (updatedSession.data) {
          sessionObj = updatedSession.data;
        }
      }

      const targetId = sessionObj?.id || variables.sessionId;
      const targetTitle = sessionObj?.title || sessionObj?.name || variables.title;

      if (targetId) {
        updateStoreSession(targetId, { title: targetTitle });
      }

      // Update sessionStorage cache
      const activeWorkspace = useWorkspaceStore.getState().activeWorkspace;
      const workspaceId = activeWorkspace?.id || '';
      if (workspaceId) {
        const currentSessions = useChatStore.getState().sessions;
        sessionStorage.setItem(`chat_sessions_${workspaceId}`, JSON.stringify(currentSessions));
      }

      queryClient.invalidateQueries({ queryKey: ['chat-sessions'] });
    },
  });

  const activeMessages = currentSessionId ? messages[currentSessionId] || [] : [];

  const handleSendSocketMessage = (sessId, text, options = {}) => {
    const isFileChat = !!options.isFileChat;
    const clientSideMessageId = generateUUID();

    const senderNameVal = useAuthStore.getState().user?.name || 'User';

    const currentMsgs = useChatStore.getState().messages[sessId] || [];
    const newUserMsg = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      text,
      timestamp: new Date().toISOString(),
      senderName: senderNameVal,
      clientSideMessageId,
    };

    // 1. Optimistically append user message to local state and cache
    addMessage(sessId, newUserMsg);
    sessionStorage.setItem(`chat_messages_${sessId}`, JSON.stringify([...currentMsgs, newUserMsg]));
    
    // Update React Query's cache with the user's message optimistically!
    queryClient.setQueryData(['chat-messages', sessId], (oldData) => {
      if (!oldData) return [newUserMsg];
      if (Array.isArray(oldData)) {
        return [...oldData, newUserMsg];
      }
      if (oldData.messages && Array.isArray(oldData.messages)) {
        return {
          ...oldData,
          messages: [...oldData.messages, newUserMsg]
        };
      }
      if (oldData.data && Array.isArray(oldData.data)) {
        return {
          ...oldData,
          data: [...oldData.data, newUserMsg]
        };
      }
      if (oldData.data && oldData.data.messages && Array.isArray(oldData.data.messages)) {
        return {
          ...oldData,
          data: {
            ...oldData.data,
            messages: [...oldData.data.messages, newUserMsg]
          }
        };
      }
      return oldData;
    });

    markSessionAsActive(sessId);
    setTyping(sessId, true);

    // 2. Emit corresponding message event with specified schema
    const payload = {
      sessionId: sessId,
      text,
      sentAt: new Date().toISOString(),
      senderName: useAuthStore.getState().user?.name || 'Admin',
      dataSource: isFileChat ? 'uploaded_dataset' : 'workspace',
      supabaseFilePath: isFileChat ? (options.supabaseFilePath || null) : null,
      clientSideMessageId,
    };

    socketService.connect();
    if (isFileChat) {
      socketService.sendFileMessage(payload);
    } else {
      socketService.sendMessage(payload);
    }
  };

  const handleSelectSession = (sessionId) => {
    setCurrentSessionId(sessionId);
    if (sessionId && !clickedSessionIds.includes(sessionId)) {
      setClickedSessionIds((prev) => [...prev, sessionId]);
      queryClient.invalidateQueries({ queryKey: ['chat-messages', sessionId] });
    }
  };

  return {
    sessions,
    currentSessionId,
    messages: activeMessages,
    isTyping: currentSessionId ? !!typingStates[currentSessionId] : false,
    setCurrentSession: handleSelectSession,
    isLoadingSessions: sessionsQuery.isLoading,
    isLoadingMessages: messagesQuery.isLoading,
    createSession: (arg) => {
      if (typeof arg === 'string') {
        createSessionMutation.mutate({ title: arg });
      } else {
        createSessionMutation.mutate(arg);
      }
    },
    isCreatingSession: createSessionMutation.isPending,
    sendMessage: (text, options = {}) => {
      const activeSession = sessions.find((s) => s.id === currentSessionId);
      const isFileChatSession = activeSession && !!activeSession.supabaseFileName;

      const isFileChat = !!options.isFileChat || isFileChatSession;
      const targetSessionId = isFileChat ? (options.fileId || currentSessionId) : currentSessionId;
      
      const mergedOptions = {
        ...options,
        isFileChat,
        fileId: targetSessionId,
        supabaseFilePath: options.supabaseFilePath || (activeSession?.supabaseFileName || null),
      };

      if (!targetSessionId && !isFileChat) {
        // Auto create session then send message via socket
        createSessionMutation.mutate({ title: 'New Chat' }, {
          onSuccess: (newSession) => {
            handleSendSocketMessage(newSession.id, text, mergedOptions);
          },
        });
      } else if (targetSessionId) {
        handleSendSocketMessage(targetSessionId, text, mergedOptions);
      }
    },
    isSendingMessage: false,
    deleteSession: (sessionId) => deleteSessionMutation.mutate(sessionId),
    updateSession: (sessionId, body) => updateSessionMutation.mutate({ sessionId, ...body }),
  };
};

export default useChat;
