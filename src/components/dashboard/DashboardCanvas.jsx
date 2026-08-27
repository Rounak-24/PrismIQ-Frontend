import React from 'react';
import PropTypes from 'prop-types';
import KPIGrid from './KPIGrid';
import ChartRenderer from '../charts/ChartRenderer';
import Button from '../ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Lightbulb, Save } from 'lucide-react';

export const DashboardCanvas = ({
  dashboard,
  id = 'dashboard-canvas-element',
  showSave = false,
  onSave,
  isSaving = false,
}) => {
  if (!dashboard) return null;

  // Adapt singular chart and insightFocus backend schema keys to frontend plural values
  const formattedDashboard = { ...dashboard };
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

  // Ensure every chart in charts array has a valid data array populated
  if (formattedDashboard.charts) {
    formattedDashboard.charts = formattedDashboard.charts.map((c) => {
      if (!c.data || c.data.length === 0) {
        return {
          ...c,
          data: formattedDashboard.chart_data || formattedDashboard.chartData || formattedDashboard.data || [],
        };
      }
      return c;
    });
  }

  const getCombinedChartData = () => {
    if (!formattedDashboard.charts || formattedDashboard.charts.length === 0) return [];
    return formattedDashboard.charts[0]?.data || [];
  };

  return (
    <div id={id} className="flex flex-col gap-6 w-full text-slate-800 bg-slate-50/50 p-6 rounded-2xl border border-slate-100/50">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-black text-slate-900 tracking-tight">{formattedDashboard.title}</h2>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">AI-POWERED REPORT SUMMARY</span>
        </div>
        <div className="flex items-center gap-3">
          {showSave && onSave && (
            <Button
              variant="primary"
              className="gap-2 text-xs"
              onClick={onSave}
              isLoading={isSaving}
            >
              <Save className="h-4 w-4" />
              <span>Save Dashboard</span>
            </Button>
          )}
        </div>
      </div>

      {formattedDashboard.kpis && formattedDashboard.kpis.length > 0 && (
        <KPIGrid kpis={formattedDashboard.kpis} />
      )}

      {formattedDashboard.charts && formattedDashboard.charts.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
          {formattedDashboard.charts.map((chart, index) => (
            <ChartRenderer
              key={chart.title || index}
              type={chart.type}
              title={chart.title}
              xKey={chart.xKey}
              yKey={chart.yKey}
              data={chart.data}
            />
          ))}
        </div>
      )}

      {formattedDashboard.insights && formattedDashboard.insights.length > 0 && (
        <Card className="border-indigo-100/60 bg-indigo-50/10 shadow-sm shadow-indigo-100/5 mt-2">
          <CardHeader className="flex flex-row items-center gap-2.5 py-4 border-b border-indigo-100/30">
            <div className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg">
              <Lightbulb className="h-4 w-4" />
            </div>
            <CardTitle className="text-sm font-bold text-indigo-950">AI Executive Insights</CardTitle>
          </CardHeader>
          <CardContent className="py-4 px-6">
            <ul className="list-disc pl-5 flex flex-col gap-2.5 text-slate-600 leading-relaxed text-xs font-medium">
              {formattedDashboard.insights.map((insight, idx) => (
                <li key={idx} className="marker:text-indigo-500">
                  {insight}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

DashboardCanvas.propTypes = {
  dashboard: PropTypes.shape({
    title: PropTypes.string.isRequired,
    kpis: PropTypes.arrayOf(PropTypes.object),
    charts: PropTypes.arrayOf(PropTypes.object),
    insights: PropTypes.arrayOf(PropTypes.string),
  }),
  id: PropTypes.string,
  showSave: PropTypes.bool,
  onSave: PropTypes.func,
  isSaving: PropTypes.bool,
};

export default DashboardCanvas;
