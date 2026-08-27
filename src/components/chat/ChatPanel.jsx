import React, { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import { BrainCircuit } from 'lucide-react';

export const ChatPanel = ({ messages = [], onSend, isTyping = false, onSaveDashboard }) => {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  return (
    <div className="flex flex-col h-full bg-slate-50/50 rounded-2xl border border-slate-100 overflow-hidden relative">
      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4 flex flex-col">
        {messages.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 select-none">
            <div className="p-4 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-2xl mb-4 shadow-sm animate-bounce">
              <BrainCircuit className="h-8 w-8" />
            </div>
            <h3 className="text-sm font-bold text-slate-800 mb-1">Prism.IQ Assistant</h3>
            <p className="text-xs text-slate-400 max-w-sm font-semibold leading-relaxed">
              Ask me to show metrics. You can type suggestions or ask custom queries like "Google vs Facebook spend".
            </p>
          </div>
        ) : (
          [...messages]
            .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
            .map((msg) => (
              <ChatMessage
              key={msg.id}
              sender={msg.sender}
              text={msg.text}
              timestamp={msg.timestamp}
              dashboard={msg.dashboard}
              senderName={msg.senderName}
              followUpQuestions={msg.followUpQuestions}
              onSelectFollowUp={onSend}
              onSaveDashboard={onSaveDashboard}
            />
          ))
        )}

        {/* AI Pulsing Loader */}
        {isTyping && (
          <div className="flex w-full gap-3 md:gap-4 my-4 animate-in fade-in duration-200">
            <div className="h-8 w-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md border border-indigo-500/20">
              <BrainCircuit className="h-4.5 w-4.5" />
            </div>
            <div className="flex flex-col gap-1">
              <div className="rounded-2xl px-4 py-3 bg-white border border-slate-100 flex items-center gap-1 h-9 rounded-tl-none">
                <span className="h-2 w-2 rounded-full bg-slate-300 animate-bounce [animation-delay:-0.3s]" />
                <span className="h-2 w-2 rounded-full bg-slate-300 animate-bounce [animation-delay:-0.15s]" />
                <span className="h-2 w-2 rounded-full bg-slate-300 animate-bounce" />
              </div>
              <span className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-wider animate-pulse">
                AI is compiling report...
              </span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input controls */}
      <ChatInput onSend={onSend} disabled={isTyping} />
    </div>
  );
};

ChatPanel.propTypes = {
  messages: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      sender: PropTypes.oneOf(['user', 'ai']).isRequired,
      text: PropTypes.string,
      timestamp: PropTypes.string.isRequired,
      dashboard: PropTypes.object,
      senderName: PropTypes.string,
      followUpQuestions: PropTypes.arrayOf(PropTypes.string),
    })
  ),
  onSend: PropTypes.func.isRequired,
  isTyping: PropTypes.bool,
  onSaveDashboard: PropTypes.func,
};

export default ChatPanel;
