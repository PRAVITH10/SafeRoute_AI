import React, { useState } from 'react';
import { Navigation, Clock, Gauge, Shield, Flame, ArrowRight } from 'lucide-react';

export function RouteResultsScreen() {
  const [selectedRoute, setSelectedRoute] = useState<'fastest' | 'safest'>('safest');
  
  return (
    <div className="relative w-full h-full bg-[#0F172A]">
      {/* Map Background with Routes */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950">
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0" style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px'
          }} />
        </div>
        
        {/* Fastest Route - Green */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 390 844">
          <path
            d="M 100 700 Q 150 600, 180 500 T 220 300 T 250 150"
            stroke="#10B981"
            strokeWidth="4"
            fill="none"
            opacity={selectedRoute === 'fastest' ? '1' : '0.3'}
            strokeDasharray="8 4"
          />
        </svg>
        
        {/* Safest Route - Orange */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 390 844">
          <path
            d="M 100 700 Q 80 620, 90 540 T 140 380 T 200 220 T 280 140"
            stroke="#F97316"
            strokeWidth="6"
            fill="none"
            opacity={selectedRoute === 'safest' ? '1' : '0.5'}
          />
        </svg>
        
        {/* Hazard on fastest route */}
        <div className="absolute top-[40%] left-[52%]">
          <div className="relative">
            <div className="absolute inset-0 w-10 h-10 bg-red-500 rounded-full blur-lg opacity-60" />
            <div className="relative w-10 h-10 bg-gradient-to-br from-red-500 to-red-700 rounded-full flex items-center justify-center shadow-lg border-2 border-red-300">
              <Flame className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>
        
        {/* Start marker */}
        <div className="absolute top-[85%] left-[25%]">
          <div className="w-8 h-8 bg-blue-500 rounded-full border-4 border-white shadow-lg" />
        </div>
        
        {/* End marker */}
        <div className="absolute top-[15%] right-[25%]">
          <div className="w-8 h-8 bg-green-500 rounded-full border-4 border-white shadow-lg" />
        </div>
      </div>
      
      {/* Top Route Toggle */}
      <div className="absolute top-12 left-4 right-4 z-10">
        <div className="flex gap-2">
          <button
            onClick={() => setSelectedRoute('fastest')}
            className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
              selectedRoute === 'fastest'
                ? 'bg-green-500 text-white shadow-lg shadow-green-500/30'
                : 'bg-slate-800/80 backdrop-blur text-gray-400'
            }`}
          >
            Fastest
          </button>
          <button
            onClick={() => setSelectedRoute('safest')}
            className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
              selectedRoute === 'safest'
                ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30'
                : 'bg-slate-800/80 backdrop-blur text-gray-400'
            }`}
          >
            Safest
          </button>
        </div>
      </div>
      
      {/* Bottom Route Comparison Card */}
      <div className="absolute bottom-0 left-0 right-0 z-10 p-4 pb-8">
        <div className="bg-slate-800/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-700/50">
          {/* Route Stats */}
          <div className="px-6 pt-6 pb-4">
            <div className="grid grid-cols-2 gap-4 mb-5">
              {/* Fastest Route */}
              <div className={`p-4 rounded-xl border-2 transition-all ${
                selectedRoute === 'fastest' 
                  ? 'bg-green-500/10 border-green-500' 
                  : 'bg-slate-900/50 border-slate-700'
              }`}>
                <div className="text-xs text-gray-400 mb-2">Fastest Route</div>
                <div className="flex items-center gap-2 mb-1">
                  <Clock className="w-4 h-4 text-green-400" />
                  <span className="text-lg font-bold text-white">28 min</span>
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <Gauge className="w-4 h-4 text-green-400" />
                  <span className="text-sm text-gray-300">18 km</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-yellow-500" />
                  <span className="text-sm font-medium text-yellow-500">Safety: 62%</span>
                </div>
              </div>
              
              {/* Safest Route */}
              <div className={`p-4 rounded-xl border-2 transition-all ${
                selectedRoute === 'safest' 
                  ? 'bg-orange-500/10 border-orange-500' 
                  : 'bg-slate-900/50 border-slate-700'
              }`}>
                <div className="text-xs text-gray-400 mb-2">Safest Route</div>
                <div className="flex items-center gap-2 mb-1">
                  <Clock className="w-4 h-4 text-orange-400" />
                  <span className="text-lg font-bold text-white">35 min</span>
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <Gauge className="w-4 h-4 text-orange-400" />
                  <span className="text-sm text-gray-300">22 km</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-green-500" />
                  <span className="text-sm font-medium text-green-500">Safety: 94%</span>
                </div>
              </div>
            </div>
            
            {/* Hazard Warning */}
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-5">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Flame className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-white mb-1">Avoiding Active Fire</div>
                  <div className="text-xs text-gray-400">Reported on Bellary Road near km 14</div>
                </div>
              </div>
            </div>
            
            {/* Follow Button */}
            <button className="w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold py-5 rounded-2xl shadow-xl shadow-orange-500/30 transition-all active:scale-95 flex items-center justify-center gap-2">
              <span className="text-lg">Follow Safest Route</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
