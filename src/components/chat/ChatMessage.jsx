import React from 'react';
import PropTypes from 'prop-types';
import { BrainCircuit, User } from 'lucide-react';
import DashboardCanvas from '../dashboard/DashboardCanvas';
import { formatTime } from '../../utils/dateHelpers';
import useAuthStore from '../../store/authStore';

export const ChatMessage = ({ sender, text, timestamp, dashboard, senderName, followUpQuestions, onSelectFollowUp, onSaveDashboard }) => {
  console.log('[ChatMessage Component Debug] sender:', sender, 'text:', text, 'senderName:', senderName, 'dashboard:', dashboard, 'followUpQuestions:', followUpQuestions);
  const role = useAuthStore((state) => state.user?.role || 'Viewer');
  const isUser = sender === 'user';
  const displayContext = text ? text : 'unable to process response';

  // Check if chart in dashboard has required fields populated when chart.type is not 'none'
  const hasRequiredChartFields = (db) => {
    if (!db) return false;
    
    // Singular chart check
    if (db.chart) {
      const type = db.chart.type;
      if (type && type !== 'none') {
        const xAxis = db.chart.xAxis || db.chart.xKey;
        const yAxis = db.chart.yAxis || db.chart.yKey;
        if (!xAxis || !yAxis) return false;
        if (Array.isArray(yAxis) && yAxis.length === 0) return false;
      }
    }
    
    // Plural charts check
    if (db.charts && Array.isArray(db.charts)) {
      for (const c of db.charts) {
        const type = c.type;
        if (type && type !== 'none') {
          const xAxis = c.xAxis || c.xKey;
          const yAxis = c.yAxis || c.yKey;
          if (!xAxis || !yAxis) return false;
          if (Array.isArray(yAxis) && yAxis.length === 0) return false;
        }
      }
    }
    return true;
  };

  // Check if dashboard has any visual content to render
  const hasDashboardContent = (db) => {
    if (!db) return false;
    const hasKPIs = Array.isArray(db.kpis) && db.kpis.length > 0;
    const hasInsights = Array.isArray(db.insights || db.insightFocus) && (db.insights || db.insightFocus).length > 0;
    
    let hasChart = false;
    if (db.chart && db.chart.type && db.chart.type !== 'none') {
      hasChart = true;
    }
    if (db.charts && Array.isArray(db.charts) && db.charts.some(c => c.type && c.type !== 'none')) {
      hasChart = true;
    }
    return hasKPIs || hasInsights || hasChart;
  };

  const shouldRenderDashboard = dashboard && hasRequiredChartFields(dashboard) && hasDashboardContent(dashboard);

  // Map backend singular chart to frontend plural charts array
  let formattedDashboard = null;
  if (shouldRenderDashboard) {
    formattedDashboard = { ...dashboard };
    if (formattedDashboard.chart && !formattedDashboard.charts) {
      formattedDashboard.charts = [
        {
          type: formattedDashboard.chart.type,
          title: formattedDashboard.chart.title || formattedDashboard.title || 'Report Chart',
          xKey: formattedDashboard.chart.xAxis || formattedDashboard.chart.xKey,
          yKey: formattedDashboard.chart.yAxis || formattedDashboard.chart.yKey,
          data: formattedDashboard.chart.data || formattedDashboard.chart_data || formattedDashboard.chartData || formattedDashboard.data || [],
        }
      ];
    }
    if (formattedDashboard.insightFocus && !formattedDashboard.insights) {
      formattedDashboard.insights = formattedDashboard.insightFocus;
    }
  }

  return (
    <div className={`flex w-full gap-3 md:gap-4 my-4 animate-in fade-in slide-in-from-bottom-2 duration-250 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {/* Bot Icon on AI side */}
      {!isUser && (
        <div className="h-8 w-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 border border-indigo-500/20 shadow-md shadow-indigo-600/10 mt-1 select-none">
          <BrainCircuit className="h-4.5 w-4.5" />
        </div>
      )}

      {/* Message Text Bubble Container */}
      <div className={`flex flex-col gap-1 max-w-[85%] md:max-w-[75%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`rounded-2xl px-4 py-3 text-sm shadow-sm ${
            isUser
              ? 'bg-indigo-600 text-white rounded-tr-none font-medium'
              : 'bg-white border border-slate-100 text-slate-800 rounded-tl-none font-medium leading-relaxed'
          }`}
        >
          {isUser ? (
            <h3 className="text-sm font-medium leading-normal">{text}</h3>
          ) : (
            <h3 className="text-sm font-semibold text-slate-900 leading-normal">{displayContext}</h3>
          )}
        </div>

        {/* Embedded Dashboard Grid */}
        {!isUser && formattedDashboard && (
          <div className="w-full mt-3 border border-slate-100/50 rounded-2xl overflow-hidden shadow-lg bg-white">
            <DashboardCanvas
              dashboard={formattedDashboard}
              id={`chat-canvas-${timestamp}`}
              showSave={role !== 'Viewer'}
              showExport={false}
              onSave={() => onSaveDashboard && onSaveDashboard(formattedDashboard)}
            />
          </div>
        )}

        {/* Suggestion Follow-up Questions Chips */}
        {!isUser && followUpQuestions && followUpQuestions.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-2 animate-in fade-in slide-in-from-bottom-1 duration-300">
            {followUpQuestions.map((question, idx) => (
              <button
                key={idx}
                onClick={() => onSelectFollowUp && onSelectFollowUp(question)}
                className="px-3.5 py-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-100/50 rounded-xl hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all shadow-sm flex items-center gap-1.5 shrink-0"
              >
                <span>{question}</span>
                {/* ArrowRight Icon */}
                <svg className="h-3 w-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            ))}
          </div>
        )}

        {/* Metadata (Sender Name, Time) */}
        <span className="text-[10px] font-bold text-slate-400 mt-1 select-none flex items-center gap-1.5">
          {isUser ? (
            <>
              <span>{senderName || 'User'}</span>
              <span>•</span>
              <span>{formatTime(timestamp)}</span>
            </>
          ) : (
            <span>{formatTime(timestamp)}</span>
          )}
        </span>
      </div>

      {/* User Icon on user side */}
      {isUser && (
        <div className="h-8 w-8 rounded-lg bg-slate-100 border border-slate-200/50 text-slate-600 flex items-center justify-center shrink-0 mt-1 select-none">
          <User className="h-4.5 w-4.5" />
        </div>
      )}
    </div>
  );
};

ChatMessage.propTypes = {
  sender: PropTypes.oneOf(['user', 'ai']).isRequired,
  text: PropTypes.string,
  timestamp: PropTypes.string.isRequired,
  dashboard: PropTypes.object,
  senderName: PropTypes.string,
  followUpQuestions: PropTypes.arrayOf(PropTypes.string),
  onSelectFollowUp: PropTypes.func,
  onSaveDashboard: PropTypes.func,
};

export default ChatMessage;
