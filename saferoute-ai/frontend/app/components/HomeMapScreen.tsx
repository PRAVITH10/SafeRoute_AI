import React from 'react';
import { Search, Navigation, MapPin, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';

export function HomeMapScreen() {
  return (
    <div className="relative w-full h-full bg-[#0F172A]">
      {/* Map Background - Simulated */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950">
        {/* Grid pattern to simulate map */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0" style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px'
          }} />
        </div>
        
        {/* Simulated roads */}
        <div className="absolute top-[20%] left-[10%] w-[200px] h-[2px] bg-slate-600 rotate-45" />
        <div className="absolute top-[40%] left-[30%] w-[150px] h-[2px] bg-slate-600 -rotate-12" />
        <div className="absolute top-[60%] left-[15%] w-[180px] h-[2px] bg-slate-600 rotate-[25deg]" />
        <div className="absolute top-[30%] right-[20%] w-[140px] h-[2px] bg-slate-600 -rotate-45" />
        
        {/* Hazard Markers - Pulsing */}
        <motion.div
          className="absolute top-[35%] left-[45%]"
          animate={{ scale: [1, 1.2, 1], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="relative">
            <div className="absolute inset-0 w-8 h-8 bg-red-500 rounded-full blur-lg opacity-60" />
            <div className="relative w-8 h-8 bg-gradient-to-br from-red-500 to-orange-600 rounded-full flex items-center justify-center shadow-lg">
              <AlertTriangle className="w-4 h-4 text-white" />
            </div>
          </div>
        </motion.div>
        
        <motion.div
          className="absolute top-[55%] left-[65%]"
          animate={{ scale: [1, 1.2, 1], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
        >
          <div className="relative">
            <div className="absolute inset-0 w-7 h-7 bg-orange-500 rounded-full blur-lg opacity-60" />
            <div className="relative w-7 h-7 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center shadow-lg">
              <AlertTriangle className="w-3 h-3 text-white" />
            </div>
          </div>
        </motion.div>
        
        <motion.div
          className="absolute top-[70%] left-[30%]"
          animate={{ scale: [1, 1.2, 1], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 2, repeat: Infinity, delay: 1 }}
        >
          <div className="relative">
            <div className="absolute inset-0 w-6 h-6 bg-yellow-500 rounded-full blur-lg opacity-60" />
            <div className="relative w-6 h-6 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
              <AlertTriangle className="w-3 h-3 text-white" />
            </div>
          </div>
        </motion.div>
        
        {/* Current Location - Blue Dot */}
        <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2">
          <div className="relative">
            <div className="absolute inset-0 w-16 h-16 bg-blue-500 rounded-full blur-xl opacity-40" />
            <div className="relative w-5 h-5 bg-blue-500 rounded-full border-4 border-white shadow-lg" />
          </div>
        </div>
      </div>
      
      {/* Top Search Bar */}
      <div className="absolute top-12 left-4 right-4 z-10">
        <div className="bg-slate-800/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-700/50">
          <div className="flex items-center gap-3 px-4 py-4">
            <Search className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Where do you need to go?"
              className="flex-1 bg-transparent text-white placeholder:text-gray-400 outline-none"
            />
            <Navigation className="w-5 h-5 text-blue-400" />
          </div>
        </div>
      </div>
      
      {/* Bottom Safety Status Panel */}
      <div className="absolute bottom-0 left-0 right-0 z-10 p-4 pb-8">
        <div className="bg-slate-800/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-700/50 overflow-hidden">
          {/* Safety Status */}
          <div className="px-6 pt-5 pb-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-emerald-500 rounded-full shadow-lg shadow-emerald-500/50" />
                <span className="text-sm text-gray-300">City Safety Status</span>
              </div>
              <span className="text-2xl font-bold text-white">87%</span>
            </div>
            
            <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden mb-4">
              <div className="h-full w-[87%] bg-gradient-to-r from-emerald-500 to-green-400 rounded-full" />
            </div>
            
            <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
              <MapPin className="w-4 h-4" />
              <span>No major alerts in your area</span>
            </div>
          </div>
          
          {/* Start Safe Route Button */}
          <div className="px-6 pb-6">
            <button className="w-full bg-gradient-to-r from-red-500 to-orange-600 hover:from-red-600 hover:to-orange-700 text-white font-bold py-5 rounded-2xl shadow-xl shadow-red-500/30 transition-all active:scale-95">
              <span className="text-lg">Start Safe Route</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
