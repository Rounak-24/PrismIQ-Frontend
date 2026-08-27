import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { SendHorizontal, Sparkles } from 'lucide-react';
import Button from '../ui/Button';

export const ChatInput = ({ onSend, disabled }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (!text.trim() || disabled) return;
    onSend(text.trim());
    setText('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const suggestions = [
    'Show Q2 campaign overview',
    'Get social channels spend split',
    'Display customer audience segments',
  ];

  const handleSuggestionClick = (suggestion) => {
    if (disabled) return;
    onSend(suggestion);
  };

  return (
    <div className="flex flex-col gap-3 w-full bg-white border-t border-slate-100 p-4 shrink-0">
      {/* Suggestions Pills */}
      <div className="flex flex-wrap gap-2 select-none">
        {suggestions.map((s, idx) => (
          <button
            key={idx}
            onClick={() => handleSuggestionClick(s)}
            disabled={disabled}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 text-[10px] font-bold text-slate-500 bg-white hover:bg-slate-50 hover:text-indigo-600 transition-all disabled:opacity-50"
          >
            <Sparkles className="h-3 w-3 text-indigo-500" />
            <span>{s}</span>
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="flex gap-2 items-center relative">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder="Ask AI assistant for marketing intelligence report..."
          className="flex-1 h-12 rounded-xl border border-slate-200 bg-slate-50/30 px-4 py-3 text-sm ring-offset-white placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all pr-14"
        />
        <Button
          type="submit"
          variant="primary"
          size="icon"
          disabled={!text.trim() || disabled}
          className="h-9 w-9 rounded-lg absolute right-1.5 top-1/2 -translate-y-1/2"
        >
          <SendHorizontal className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
};

ChatInput.propTypes = {
  onSend: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
};

export default ChatInput;
