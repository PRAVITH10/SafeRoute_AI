import React from 'react';
import { Flame, Droplets, Users, AlertTriangle, Clock, MapPin, Radio } from 'lucide-react';
import { motion } from 'motion/react';

interface Alert {
  id: string;
  type: 'fire' | 'flood' | 'protest' | 'accident';
  severity: 'low' | 'medium' | 'high';
  title: string;
  location: string;
  time: string;
  distance: string;
}

const alerts: Alert[] = [
  {
    id: '1',
    type: 'fire',
    severity: 'high',
    title: 'Building fire spreading rapidly',
    location: 'Bellary Road, km 14',
    time: '2 min ago',
    distance: '1.2 km from your route'
  },
  {
    id: '2',
    type: 'flood',
    severity: 'medium',
    title: 'Flash flood warning issued',
    location: 'Outer Ring Road underpass',
    time: '8 min ago',
    distance: '3.5 km from your route'
  },
  {
    id: '3',
    type: 'protest',
    severity: 'medium',
    title: 'Large crowd gathering - road blocked',
    location: 'MG Road junction',
    time: '15 min ago',
    distance: '2.1 km from your route'
  },
  {
    id: '4',
    type: 'accident',
    severity: 'low',
    title: 'Multi-vehicle collision reported',
    location: 'Highway 9 northbound',
    time: '22 min ago',
    distance: '5.8 km from your route'
  }
];

const getIcon = (type: Alert['type']) => {
  switch (type) {
    case 'fire': return Flame;
    case 'flood': return Droplets;
    case 'protest': return Users;
    case 'accident': return AlertTriangle;
  }
};

const getSeverityColor = (severity: Alert['severity']) => {
  switch (severity) {
    case 'high': return 'red';
    case 'medium': return 'orange';
    case 'low': return 'yellow';
  }
};

export function AlertsPanelScreen() {
  return (
    <div className="relative w-full h-full bg-[#0F172A]">
      {/* Background with map mini-view */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/50 to-[#0F172A]">
        {/* Simplified map background */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)
            `,
            backgroundSize: '30px 30px'
          }} />
        </div>
      </div>
      
      {/* Header */}
      <div className="relative z-10 px-6 pt-14 pb-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center">
              <Radio className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Live Alerts</h1>
              <p className="text-sm text-gray-400">Real-time hazard feed</p>
            </div>
          </div>
          <div className="w-3 h-3 bg-red-500 rounded-full shadow-lg shadow-red-500/50 animate-pulse" />
        </div>
      </div>
      
      {/* Simulate Button */}
      <div className="relative z-10 px-6 mb-4">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-4 rounded-2xl shadow-xl shadow-red-500/30 border border-red-400/30"
        >
          <span className="text-base">🎬 Simulate Next Alert (Demo)</span>
        </motion.button>
      </div>
      
      {/* Alerts Feed */}
      <div className="relative z-10 px-6 space-y-3 overflow-y-auto max-h-[calc(100%-220px)] pb-8">
        {alerts.map((alert, index) => {
          const Icon = getIcon(alert.type);
          const severityColor = getSeverityColor(alert.severity);
          
          return (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-slate-800/80 backdrop-blur-lg rounded-2xl border border-slate-700/50 shadow-xl overflow-hidden"
            >
              {/* Severity indicator bar */}
              <div className={`h-1 ${
                severityColor === 'red' ? 'bg-red-500' : 
                severityColor === 'orange' ? 'bg-orange-500' : 
                'bg-yellow-500'
              }`} />
              
              <div className="p-4">
                <div className="flex items-start gap-3">
                  {/* Icon */}
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    severityColor === 'red' ? 'bg-red-500/20' :
                    severityColor === 'orange' ? 'bg-orange-500/20' :
                    'bg-yellow-500/20'
                  }`}>
                    <Icon className={`w-6 h-6 ${
                      severityColor === 'red' ? 'text-red-400' :
                      severityColor === 'orange' ? 'text-orange-400' :
                      'text-yellow-400'
                    }`} />
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-semibold text-white leading-tight">{alert.title}</h3>
                      <span className={`px-2 py-1 rounded-lg text-xs font-medium uppercase flex-shrink-0 ${
                        severityColor === 'red' ? 'bg-red-500/20 text-red-300' :
                        severityColor === 'orange' ? 'bg-orange-500/20 text-orange-300' :
                        'bg-yellow-500/20 text-yellow-300'
                      }`}>
                        {alert.severity}
                      </span>
                    </div>
                    
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                        <span className="truncate">{alert.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>{alert.time}</span>
                        <span className="text-gray-500">•</span>
                        <span className="text-gray-500">{alert.distance}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
