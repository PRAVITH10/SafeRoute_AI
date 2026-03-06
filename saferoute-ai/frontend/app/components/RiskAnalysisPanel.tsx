import React, { useState, useEffect } from 'react';
import { Shield, TrendingUp, AlertTriangle, CheckCircle, Activity, Info, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getRiskAnalysis, type RiskMetric, type RiskAnalysis } from '../services/api';

const fallbackMetrics: RiskMetric[] = [
  { category: 'Fire Risk', score: 23, status: 'warning', trend: 'up' },
  { category: 'Flood Risk', score: 45, status: 'warning', trend: 'up' },
  { category: 'Traffic Risk', score: 12, status: 'safe', trend: 'down' },
  { category: 'Civil Unrest', score: 67, status: 'danger', trend: 'up' },
  { category: 'Infrastructure', score: 8, status: 'safe', trend: 'stable' },
];

export function RiskAnalysisPanel() {
  const [overallSafetyScore, setOverallSafetyScore] = useState(87);
  const [riskMetrics, setRiskMetrics] = useState<RiskMetric[]>(fallbackMetrics);
  const [hazardCounts, setHazardCounts] = useState({ high: 2, medium: 2, low: 1 });
  const [hoveredMetric, setHoveredMetric] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('--');

  // Fetch risk analysis from backend
  useEffect(() => {
    let cancelled = false;
    getRiskAnalysis()
      .then((data) => {
        if (cancelled) return;
        setOverallSafetyScore(data.overall_safety);
        if (data.metrics && data.metrics.length > 0) {
          setRiskMetrics(data.metrics);
        }
        if (data.hazard_counts) {
          setHazardCounts(data.hazard_counts);
        }
        setLastUpdated('just now');
      })
      .catch(() => {
        // keep fallback values
        setLastUpdated('unavailable');
      });
    return () => { cancelled = true; };
  }, []);
  
  const getMetricTip = (category: string) => {
    switch(category) {
      case 'Fire Risk': return 'Based on active fires, dry conditions, and fire dept response times';
      case 'Flood Risk': return 'Based on weather forecasts, drainage capacity, and flood history';
      case 'Traffic Risk': return 'Based on congestion levels, accident reports, and road conditions';
      case 'Civil Unrest': return 'Based on protest activity, crowd sizes, and police advisories';
      case 'Infrastructure': return 'Based on road closures, construction, and utility outages';
      default: return '';
    }
  };
  
  return (
    <div className="h-full bg-slate-900/50 backdrop-blur-sm border-l border-slate-700/50 p-6 overflow-y-auto">
      <div className="space-y-6">
        {/* Overall Safety Score */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700/50 shadow-xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center">
              <Shield className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Overall Safety</h2>
              <p className="text-xs text-gray-400">City-wide risk assessment</p>
            </div>
          </div>
          
          <div className="relative">
            <div className="flex items-end justify-center mb-3">
              <motion.span
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-6xl font-bold text-white"
              >
                {overallSafetyScore}
              </motion.span>
              <span className="text-2xl text-gray-400 mb-2">%</span>
            </div>
            
            <div className="w-full h-3 bg-slate-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${overallSafetyScore}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full bg-gradient-to-r from-emerald-500 to-green-400 rounded-full"
              />
            </div>
            
            <div className="flex items-center justify-center gap-2 mt-3">
              <div className={`w-2 h-2 rounded-full animate-pulse ${overallSafetyScore >= 70 ? 'bg-emerald-500' : overallSafetyScore >= 40 ? 'bg-orange-500' : 'bg-red-500'}`} />
              <span className={`text-sm font-medium ${overallSafetyScore >= 70 ? 'text-emerald-400' : overallSafetyScore >= 40 ? 'text-orange-400' : 'text-red-400'}`}>
                {overallSafetyScore >= 70 ? 'Relatively Safe' : overallSafetyScore >= 40 ? 'Moderate Risk' : 'High Risk'}
              </span>
            </div>
          </div>
        </div>
        
        {/* Risk Breakdown */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700/50 shadow-xl">
          <div className="flex items-center gap-3 mb-5">
            <Activity className="w-5 h-5 text-orange-400" />
            <h3 className="font-bold text-white">Risk Analysis</h3>
          </div>
          
          <div className="space-y-4">
            {riskMetrics.map((metric, index) => (
              <motion.div
                key={metric.category}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="space-y-2 group"
                onMouseEnter={() => setHoveredMetric(metric.category)}
                onMouseLeave={() => setHoveredMetric(null)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-300">{metric.category}</span>
                    <HelpCircle className="w-3 h-3 text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity cursor-help" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-bold ${
                      metric.status === 'safe' ? 'text-green-400' :
                      metric.status === 'warning' ? 'text-orange-400' :
                      'text-red-400'
                    }`}>
                      {metric.score}%
                    </span>
                    {metric.trend === 'up' && (
                      <TrendingUp className="w-3 h-3 text-red-400" />
                    )}
                    {metric.trend === 'down' && (
                      <TrendingUp className="w-3 h-3 text-green-400 rotate-180" />
                    )}
                  </div>
                </div>
                
                {/* Tooltip */}
                <AnimatePresence>
                  {hoveredMetric === metric.category && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="text-xs text-gray-400 bg-slate-700/50 rounded-lg px-3 py-2 flex items-start gap-2"
                    >
                      <Info className="w-3 h-3 text-blue-400 flex-shrink-0 mt-0.5" />
                      {getMetricTip(metric.category)}
                    </motion.div>
                  )}
                </AnimatePresence>
                
                <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${metric.score}%` }}
                    transition={{ duration: 0.8, delay: index * 0.1 }}
                    className={`h-full rounded-full ${
                      metric.status === 'safe' ? 'bg-gradient-to-r from-green-500 to-emerald-400' :
                      metric.status === 'warning' ? 'bg-gradient-to-r from-orange-500 to-yellow-400' :
                      'bg-gradient-to-r from-red-500 to-orange-500'
                    }`}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
        
        {/* Active Hazards Summary */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700/50 shadow-xl">
          <div className="flex items-center gap-3 mb-4">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            <h3 className="font-bold text-white">Active Hazards</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3">
              <div className="text-2xl font-bold text-red-400">{hazardCounts.high}</div>
              <div className="text-xs text-gray-400">High Severity</div>
            </div>
            
            <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-3">
              <div className="text-2xl font-bold text-orange-400">{hazardCounts.medium}</div>
              <div className="text-xs text-gray-400">Medium</div>
            </div>
            
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-3">
              <div className="text-2xl font-bold text-yellow-400">{hazardCounts.low}</div>
              <div className="text-xs text-gray-400">Low Severity</div>
            </div>
            
            <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-3 flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-400" />
            </div>
          </div>
        </div>
        
        {/* Real-time Updates */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-4 border border-slate-700/50">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
            <span>Last updated: {lastUpdated}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
