import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Flame, Droplets, Users, Construction, X, Clock, MapPin, Radio, Filter, Eye, Bell } from 'lucide-react';
import { getAlerts, type Alert as APIAlert } from '../services/api';

interface Alert {
  id: string;
  type: 'fire' | 'flood' | 'protest' | 'construction' | 'blocked';
  severity: 'low' | 'medium' | 'high';
  title: string;
  location: string;
  time: string;
  distance: string;
}

const fallbackAlerts: Alert[] = [
  { id: '1', type: 'fire', severity: 'high', title: 'Building fire spreading rapidly', location: 'Bellary Road, km 14', time: '2 min ago', distance: '1.2 km' },
  { id: '2', type: 'flood', severity: 'medium', title: 'Flash flood warning issued', location: 'Outer Ring Road underpass', time: '8 min ago', distance: '3.5 km' },
  { id: '3', type: 'protest', severity: 'high', title: 'Large crowd - road blocked', location: 'MG Road junction', time: '15 min ago', distance: '2.1 km' },
  { id: '4', type: 'construction', severity: 'low', title: 'Road work in progress', location: 'Highway 9 northbound', time: '1 hour ago', distance: '5.8 km' },
  { id: '5', type: 'blocked', severity: 'medium', title: 'Accident - road closed', location: 'Airport Road exit 5', time: '35 min ago', distance: '4.2 km' },
];

const getIcon = (type: Alert['type']) => {
  switch (type) {
    case 'fire': return Flame;
    case 'flood': return Droplets;
    case 'protest': return Users;
    case 'construction': return Construction;
    case 'blocked': return X;
  }
};

const getSeverityColor = (severity: Alert['severity']) => {
  switch (severity) {
    case 'high': return { bg: 'bg-red-500', text: 'text-red-300', border: 'border-red-500' };
    case 'medium': return { bg: 'bg-orange-500', text: 'text-orange-300', border: 'border-orange-500' };
    case 'low': return { bg: 'bg-yellow-500', text: 'text-yellow-300', border: 'border-yellow-500' };
  }
};

export function LiveAlertsPanel() {
  const [filter, setFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>(fallbackAlerts);

  // Fetch alerts from backend
  useEffect(() => {
    let cancelled = false;
    getAlerts(20)
      .then((apiAlerts) => {
        if (!cancelled && apiAlerts.length > 0) {
          const mapped: Alert[] = apiAlerts.map((a) => ({
            id: a.id,
            type: a.type,
            severity: a.severity,
            title: a.title,
            location: a.location,
            time: a.time,
            distance: a.distance,
          }));
          setAlerts(mapped);
        }
      })
      .catch(() => {
        // keep fallbackAlerts
      });
    return () => { cancelled = true; };
  }, []);

  const filteredAlerts = filter === 'all' 
    ? alerts 
    : alerts.filter((a: Alert) => a.severity === filter);
  
  return (
    <div className="h-full bg-slate-900/50 backdrop-blur-sm border-r border-slate-700/50 p-6 overflow-y-auto">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center">
              <Radio className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Live Alerts</h2>
              <p className="text-xs text-gray-400">Real-time hazard feed</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-gray-500" />
            <span className="text-xs text-gray-400">{filteredAlerts.length}</span>
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          </div>
        </div>
        
        {/* Filter Buttons */}
        <div className="flex gap-2">
          {(['all', 'high', 'medium', 'low'] as const).map((level) => (
            <button
              key={level}
              onClick={() => setFilter(level)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filter === level
                  ? level === 'high' ? 'bg-red-500/20 text-red-400 border border-red-500/50'
                  : level === 'medium' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/50'
                  : level === 'low' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50'
                  : 'bg-blue-500/20 text-blue-400 border border-blue-500/50'
                  : 'bg-slate-800 text-gray-400 border border-slate-700 hover:border-slate-600'
              }`}
            >
              {level === 'all' ? 'All' : level.charAt(0).toUpperCase() + level.slice(1)}
            </button>
          ))}
        </div>
        
        {/* Simulate Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-4 rounded-xl shadow-xl shadow-red-500/20 border border-red-400/30"
        >
          <span className="text-sm">🎬 Simulate Next Alert</span>
        </motion.button>
        
        {/* Alerts List */}
        <div className="space-y-3 mt-6">
          {filteredAlerts.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-3">
                <Filter className="w-6 h-6 text-gray-500" />
              </div>
              <p className="text-gray-400 text-sm">No {filter} severity alerts</p>
              <button 
                onClick={() => setFilter('all')}
                className="text-blue-400 text-xs mt-2 hover:underline"
              >
                Show all alerts
              </button>
            </div>
          ) : (
          filteredAlerts.map((alert, index) => {
            const Icon = getIcon(alert.type);
            const colors = getSeverityColor(alert.severity);
            const isExpanded = expandedId === alert.id;
            
            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => setExpandedId(isExpanded ? null : alert.id)}
                className="bg-slate-800/80 backdrop-blur-lg rounded-xl border border-slate-700/50 shadow-lg overflow-hidden hover:border-slate-600 transition-all cursor-pointer group">
                {/* Severity bar */}
                <div className={`h-1 ${colors.bg}`} />
                
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    {/* Icon */}
                    <div className={`w-10 h-10 ${colors.bg}/20 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                      <Icon className={`w-5 h-5 ${colors.text}`} />
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-semibold text-white text-sm leading-tight">{alert.title}</h3>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-medium uppercase ${colors.bg}/20 ${colors.text} flex-shrink-0`}>
                          {alert.severity}
                        </span>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs text-gray-400">
                          <MapPin className="w-3 h-3 flex-shrink-0" />
                          <span className="truncate">{alert.location}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <Clock className="w-3 h-3 flex-shrink-0" />
                          <span>{alert.time}</span>
                          <span>•</span>
                          <span>{alert.distance} away</span>
                        </div>
                      </div>
                      
                      {/* Expanded content */}
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="mt-3 pt-3 border-t border-slate-700"
                        >
                          <div className="flex gap-2">
                            <button className="flex-1 bg-blue-500/20 text-blue-400 text-xs py-2 rounded-lg hover:bg-blue-500/30 transition-colors flex items-center justify-center gap-1">
                              <Eye className="w-3 h-3" />
                              View on Map
                            </button>
                            <button className="flex-1 bg-slate-700 text-gray-300 text-xs py-2 rounded-lg hover:bg-slate-600 transition-colors">
                              Avoid Route
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })
          )}
        </div>
        
        {/* Helper text */}
        <p className="text-xs text-gray-500 text-center pt-2">
          Click an alert for more options
        </p>
      </div>
    </div>
  );
}
