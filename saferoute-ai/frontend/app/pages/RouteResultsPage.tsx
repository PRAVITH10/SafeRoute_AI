import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapView } from '../components/MapView';
import { RiskAnalysisPanel } from '../components/RiskAnalysisPanel';
import { LiveAlertsPanel } from '../components/LiveAlertsPanel';
import { RefreshCw, Shield, Navigation, Clock, Zap, HelpCircle, X, Lightbulb, Info, MapPin, ArrowLeft, User, LogOut, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { updateRoute, type RouteResponse } from '../services/api';

interface Location {
  name: string;
  lat: number;
  lng: number;
}

export default function RouteResultsPage() {
  const navigate = useNavigate();
  const [isUpdating, setIsUpdating] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);
  const [hoveredTip, setHoveredTip] = useState<string | null>(null);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  
  // Get source and destination from localStorage
  const [source, setSource] = useState<Location | null>(null);
  const [destination, setDestination] = useState<Location | null>(null);

  // Dynamic route data from backend
  const [etaMinutes, setEtaMinutes] = useState<number | null>(null);
  const [safetyScore, setSafetyScore] = useState<number | null>(null);
  const [activeHazards, setActiveHazards] = useState<number>(5);

  useEffect(() => {
    const sourceData = localStorage.getItem('saferoute_source');
    const destData = localStorage.getItem('saferoute_destination');
    const userData = localStorage.getItem('saferoute_user');
    
    if (sourceData) setSource(JSON.parse(sourceData));
    if (destData) setDestination(JSON.parse(destData));
    if (userData) setUser(JSON.parse(userData));
    
    // If no source/destination, redirect back to location page
    if (!sourceData || !destData) {
      navigate('/location');
    }
  }, [navigate]);

  // Callback when MapView finishes calculating a route
  const handleRouteCalculated = useCallback((data: RouteResponse) => {
    setEtaMinutes(Math.round(data.eta_minutes));
    setSafetyScore(Math.round(data.safety_score));
    // Count risk segments above threshold as "active hazards near route"
    const highRiskSegments = data.risk_segments?.filter((s) => s.risk > 0.3).length ?? 0;
    setActiveHazards(Math.max(highRiskSegments, 1));
  }, []);
  
  // Calculate ETA — prefer backend value, fallback to client-side haversine
  const calculateETA = () => {
    if (etaMinutes !== null) return `${etaMinutes} min`;
    if (!source || !destination) return '--';
    const R = 6371;
    const dLat = (destination.lat - source.lat) * Math.PI / 180;
    const dLng = (destination.lng - source.lng) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(source.lat * Math.PI / 180) * Math.cos(destination.lat * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;
    const timeInMinutes = Math.round((distance / 25) * 60 * 1.3);
    return `${timeInMinutes} min`;
  };
  
  const handleLiveUpdate = () => {
    if (!source || !destination || isUpdating) return;
    setIsUpdating(true);
    updateRoute(source.lat, source.lng, destination.lat, destination.lng)
      .then((data) => {
        handleRouteCalculated(data);
      })
      .catch(() => {
        // Silently keep existing data on error
      })
      .finally(() => {
        setIsUpdating(false);
      });
  };

  const handleLogout = () => {
    localStorage.removeItem('saferoute_user');
    localStorage.removeItem('saferoute_source');
    localStorage.removeItem('saferoute_destination');
    navigate('/');
  };

  const handleChangRoute = () => {
    navigate('/location');
  };
  
  const tips = [
    { icon: '🗺️', title: 'Explore the Map', desc: 'Click hazard markers to see details. Green route is your safest path.' },
    { icon: '⚡', title: 'Live Updates', desc: 'Data refreshes automatically. Click "Live Update" for manual refresh.' },
    { icon: '📊', title: 'Risk Analysis', desc: 'Check the right panel for real-time safety scores and hazard breakdown.' },
    { icon: '🚨', title: 'Alert Feed', desc: 'Left panel shows live alerts sorted by severity and proximity.' },
  ];

  if (!source || !destination) {
    return (
      <div className="w-full h-screen bg-[#0F172A] flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }
  
  return (
    <div className="w-full h-screen bg-[#0F172A] flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700/50 px-6 py-4 shadow-xl">
        <div className="flex items-center justify-between">
          {/* Left: Back + Logo + Live Update */}
          <div className="flex items-center gap-4">
            {/* Back Button */}
            <motion.button
              onClick={handleChangRoute}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-gray-300 hover:text-white transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm">Change Route</span>
            </motion.button>
            
            <div className="w-px h-8 bg-slate-700" />
            
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">SafeRoute AI</h1>
                <p className="text-xs text-gray-400">Emergency Evacuation System</p>
              </div>
            </div>
            
            {/* Live Update Button */}
            <motion.button
              onClick={handleLiveUpdate}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
                isUpdating 
                  ? 'bg-blue-500/20 text-blue-300 border border-blue-500/50' 
                  : 'bg-slate-800 text-gray-300 border border-slate-700 hover:border-blue-500/50 hover:text-blue-300'
              }`}
            >
              <RefreshCw className={`w-4 h-4 ${isUpdating ? 'animate-spin' : ''}`} />
              <span className="text-sm">Live Update</span>
              {isUpdating && (
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
              )}
            </motion.button>

            {/* Live Alerts Button */}
            <motion.button
              onClick={() => setShowAlerts(!showAlerts)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
                showAlerts
                  ? 'bg-orange-500/20 text-orange-300 border border-orange-500/50'
                  : 'bg-slate-800 text-gray-300 border border-slate-700 hover:border-orange-500/50 hover:text-orange-300'
              }`}
            >
              <Bell className={`w-4 h-4 ${showAlerts ? 'animate-pulse' : ''}`} />
              <span className="text-sm">Live Alerts</span>              <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-[10px] text-white font-bold">{activeHazards}</span>
              </div>
            </motion.button>
          </div>
          
          {/* Center: Route Info */}
          <div className="flex items-center gap-3 bg-slate-800/80 rounded-xl px-4 py-2 border border-slate-700">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full" />
              <span className="text-blue-300 font-medium text-sm">{source.name}</span>
            </div>
            <div className="text-gray-500">→</div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full" />
              <span className="text-green-300 font-medium text-sm">{destination.name}</span>
            </div>
            <div className="w-px h-4 bg-slate-700 mx-2" />
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-orange-400" />
              <span className="text-sm font-bold text-white">{calculateETA()}</span>
            </div>
          </div>
          
          {/* Right: Status + User + Help */}
          <div className="flex items-center gap-3">
            <div 
              className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 rounded-lg border border-emerald-500/30 cursor-help transition-all hover:bg-emerald-500/20"
              onMouseEnter={() => setHoveredTip('status')}
              onMouseLeave={() => setHoveredTip(null)}
            >
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium text-emerald-400">System Active</span>
            </div>
            
            <div 
              className="flex items-center gap-2 px-4 py-2 bg-orange-500/10 rounded-lg border border-orange-500/30 cursor-help transition-all hover:bg-orange-500/20"
              onMouseEnter={() => setHoveredTip('hazards')}
              onMouseLeave={() => setHoveredTip(null)}
            >              <Zap className="w-4 h-4 text-orange-400" />
              <span className="text-sm font-medium text-orange-400">{activeHazards} Active Hazards</span>
            </div>

            {/* User Info */}
            {user && (
              <div className="flex items-center gap-2 px-3 py-2 bg-slate-800/50 rounded-xl">
                <div className="w-7 h-7 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                  <User className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="text-white text-sm">{user.name}</span>
              </div>
            )}
            
            {/* Help Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowHelp(!showHelp)}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                showHelp 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-slate-800 text-gray-400 border border-slate-700 hover:text-blue-400 hover:border-blue-500/50'
              }`}
              title="Help & Tips"
            >
              <HelpCircle className="w-5 h-5" />
            </motion.button>

            {/* Logout */}
            <motion.button
              onClick={handleLogout}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-10 h-10 rounded-xl flex items-center justify-center bg-slate-800 text-gray-400 border border-slate-700 hover:text-red-400 hover:border-red-500/50 transition-all"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
        
        {/* Tooltips */}
        <AnimatePresence>
          {hoveredTip === 'status' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute top-16 right-36 bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-xs text-gray-300 shadow-xl z-50"
            >
              <Info className="w-3 h-3 inline mr-1 text-emerald-400" />
              All monitoring systems are operational
            </motion.div>
          )}
          {hoveredTip === 'hazards' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute top-16 right-48 bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-xs text-gray-300 shadow-xl z-50"
            >              <Info className="w-3 h-3 inline mr-1 text-orange-400" />
              {activeHazards} hazards detected near your route
            </motion.div>
          )}
        </AnimatePresence>
      </header>
      
      {/* Help Panel */}
      <AnimatePresence>
        {showHelp && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-slate-800/95 backdrop-blur-sm border-b border-slate-700 overflow-hidden"
          >
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-yellow-400" />
                  Quick Tips
                </h3>
                <button 
                  onClick={() => setShowHelp(false)}
                  className="text-gray-400 hover:text-white text-xs"
                >
                  Close
                </button>
              </div>
              <div className="grid grid-cols-4 gap-4">
                {tips.map((tip, i) => (
                  <motion.div
                    key={tip.title}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-slate-700/50 rounded-xl p-3 border border-slate-600/50 hover:border-blue-500/50 transition-colors"
                  >
                    <div className="text-2xl mb-2">{tip.icon}</div>
                    <h4 className="text-white font-medium text-sm mb-1">{tip.title}</h4>
                    <p className="text-gray-400 text-xs leading-relaxed">{tip.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Center: Map View */}
        <div className="flex-1 relative">
          <MapView source={source} destination={destination} onRouteCalculated={handleRouteCalculated} />

          {/* Live Alerts Floating Panel */}
          <AnimatePresence>
            {showAlerts && (
              <motion.div
                initial={{ opacity: 0, x: -320 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -320 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="absolute top-0 left-0 bottom-0 w-80 z-20 shadow-2xl"
              >
                <div className="relative h-full">
                  <LiveAlertsPanel />
                  <button
                    onClick={() => setShowAlerts(false)}
                    className="absolute top-3 right-3 w-7 h-7 bg-slate-700 hover:bg-slate-600 rounded-full flex items-center justify-center text-gray-400 hover:text-white transition-colors z-30"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          {/* Map Controls Overlay */}
          <div className="absolute bottom-6 left-6 flex flex-col gap-3">
            <button className="w-12 h-12 bg-slate-900/90 backdrop-blur-sm hover:bg-slate-800 border border-slate-700/50 rounded-xl flex items-center justify-center text-white transition-colors shadow-lg">
              <span className="text-xl">+</span>
            </button>
            <button className="w-12 h-12 bg-slate-900/90 backdrop-blur-sm hover:bg-slate-800 border border-slate-700/50 rounded-xl flex items-center justify-center text-white transition-colors shadow-lg">
              <span className="text-xl">−</span>
            </button>
          </div>
          
          {/* Route Info Card */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur-sm rounded-xl px-4 py-2 border border-slate-700/50 shadow-lg z-10">
            <div className="flex items-center gap-3 text-sm">
              <span className="text-blue-400 font-medium">{source.name}</span>
              <span className="text-gray-500">→</span>
              <span className="text-green-400 font-medium">{destination.name}</span>
              <div className="w-px h-4 bg-slate-700" />
              <span className="text-white font-bold">{calculateETA()}</span>
            </div>
          </div>
          
          {/* Route Action Button */}
          <div className="absolute bottom-6 right-6">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-6 py-3 font-bold rounded-xl shadow-lg transition-colors bg-green-500 hover:bg-green-600 text-white"
            >
              <div className="flex items-center gap-2">
                <Navigation className="w-5 h-5" />
                <span>Start Navigation</span>
              </div>
            </motion.button>
          </div>
          
          {/* Quick Legend */}
          <div className="absolute top-6 left-6 bg-slate-900/90 backdrop-blur-sm rounded-xl p-3 border border-slate-700/50">
            <p className="text-xs text-gray-400 mb-2 font-medium">Route Legend</p>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-5 h-0.5 bg-green-500 rounded"></div>
                <span className="text-xs text-green-400 font-medium">Safest Route</span>
              </div>              <div className="flex items-center gap-2">
                <div className="w-5 h-0.5 bg-red-900 rounded"></div>
                <span className="text-xs text-gray-400">Blocked</span>
              </div>
            </div>
          </div>
          
          {/* Rerouting notification */}
          {isUpdating && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-6 left-1/2 -translate-x-1/2 bg-blue-500/90 backdrop-blur-xl px-6 py-3 rounded-full text-white font-medium shadow-xl border border-blue-400/30"
            >
              <div className="flex items-center gap-3">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Updating routes with new hazard data...</span>
              </div>
            </motion.div>
          )}
        </div>
        
        {/* Right Panel: Risk Analysis */}
        <div className="w-96 flex-shrink-0">
          <RiskAnalysisPanel />
        </div>
      </div>
    </div>
  );
}
