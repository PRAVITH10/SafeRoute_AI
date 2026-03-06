import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Navigation, Search, ArrowRight, Shield, LogOut, ChevronDown, AlertTriangle, Clock, User } from 'lucide-react';

// Popular Bangalore locations with coordinates
const BANGALORE_LOCATIONS = [
  { name: 'Koramangala', lat: 12.9352, lng: 77.6245 },
  { name: 'Indiranagar', lat: 12.9784, lng: 77.6408 },
  { name: 'Whitefield', lat: 12.9698, lng: 77.7500 },
  { name: 'Electronic City', lat: 12.8458, lng: 77.6712 },
  { name: 'Hebbal', lat: 13.0358, lng: 77.5970 },
  { name: 'MG Road', lat: 12.9758, lng: 77.6065 },
  { name: 'Jayanagar', lat: 12.9308, lng: 77.5838 },
  { name: 'Malleshwaram', lat: 13.0035, lng: 77.5647 },
  { name: 'BTM Layout', lat: 12.9166, lng: 77.6101 },
  { name: 'HSR Layout', lat: 12.9116, lng: 77.6389 },
  { name: 'Marathahalli', lat: 12.9591, lng: 77.6974 },
  { name: 'Banashankari', lat: 12.9255, lng: 77.5468 },
  { name: 'Yelahanka', lat: 13.1007, lng: 77.5963 },
  { name: 'JP Nagar', lat: 12.9063, lng: 77.5857 },
  { name: 'Rajajinagar', lat: 12.9914, lng: 77.5521 },
  { name: 'Kempegowda Airport', lat: 13.1986, lng: 77.7066 },
  { name: 'Majestic/City Railway', lat: 12.9766, lng: 77.5713 },
  { name: 'Cubbon Park', lat: 12.9763, lng: 77.5929 },
  { name: 'Lalbagh', lat: 12.9507, lng: 77.5848 },
  { name: 'Kormangala 5th Block', lat: 12.9340, lng: 77.6130 },
];

interface Location {
  name: string;
  lat: number;
  lng: number;
}

export default function LocationPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [source, setSource] = useState<Location | null>(null);
  const [destination, setDestination] = useState<Location | null>(null);
  const [sourceSearch, setSourceSearch] = useState('');
  const [destSearch, setDestSearch] = useState('');
  const [showSourceDropdown, setShowSourceDropdown] = useState(false);
  const [showDestDropdown, setShowDestDropdown] = useState(false);
  const [recentSearches] = useState<Location[]>([
    BANGALORE_LOCATIONS[0],
    BANGALORE_LOCATIONS[3],
    BANGALORE_LOCATIONS[5],
  ]);

  useEffect(() => {
    const userData = localStorage.getItem('saferoute_user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const filteredSourceLocations = BANGALORE_LOCATIONS.filter(loc =>
    loc.name.toLowerCase().includes(sourceSearch.toLowerCase())
  );

  const filteredDestLocations = BANGALORE_LOCATIONS.filter(loc =>
    loc.name.toLowerCase().includes(destSearch.toLowerCase())
  );

  const handleFindRoute = () => {
    if (source && destination) {
      // Store selected locations
      localStorage.setItem('saferoute_source', JSON.stringify(source));
      localStorage.setItem('saferoute_destination', JSON.stringify(destination));
      navigate('/results');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('saferoute_user');
    navigate('/');
  };

  const swapLocations = () => {
    const temp = source;
    setSource(destination);
    setDestination(temp);
    setSourceSearch(destination?.name || '');
    setDestSearch(temp?.name || '');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-green-500/10 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 bg-slate-800/50 backdrop-blur-xl border-b border-slate-700/50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">SafeRoute AI</h1>
              <p className="text-xs text-gray-400">Emergency Evacuation System</p>
            </div>
          </div>
          
          {user && (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-slate-700/50 rounded-xl">
                <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <span className="text-white text-sm font-medium">{user.name}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-gray-400 hover:text-white hover:bg-slate-700/50 rounded-xl transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="text-sm">Logout</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-4xl mx-auto px-6 py-12">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl font-bold text-white mb-3">Plan Your Safe Route</h2>
          <p className="text-gray-400">Enter your source and destination to find the safest evacuation path in Bangalore</p>
        </motion.div>

        {/* Location Input Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-slate-800/60 backdrop-blur-xl rounded-3xl border border-slate-700/50 p-8 shadow-2xl"
        >
          {/* Alert Banner */}
          <div className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3 mb-8">
            <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" />
            <p className="text-sm text-amber-200">
              <strong>Active Alerts:</strong> 3 hazards detected in Bangalore. Routes will automatically avoid danger zones.
            </p>
          </div>

          <div className="space-y-6">
            {/* Source Input */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-bold">A</span>
                </div>
                Source Location
              </label>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={sourceSearch}
                  onChange={(e) => {
                    setSourceSearch(e.target.value);
                    setShowSourceDropdown(true);
                    if (!e.target.value) setSource(null);
                    const match = BANGALORE_LOCATIONS.find(
                      loc => loc.name.toLowerCase() === e.target.value.toLowerCase()
                    );
                    if (match) setSource(match);
                  }}
                  onFocus={() => setShowSourceDropdown(true)}
                  placeholder="Search for source location..."
                  className="w-full pl-12 pr-4 py-4 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-lg"
                />
                {source && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full">Selected</span>
                  </div>
                )}
              </div>
              
              <AnimatePresence>
                {showSourceDropdown && sourceSearch && filteredSourceLocations.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute z-20 w-full mt-2 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl overflow-hidden max-h-60 overflow-y-auto"
                  >
                    {filteredSourceLocations.map((loc) => (
                      <button
                        key={loc.name}
                        onClick={() => {
                          setSource(loc);
                          setSourceSearch(loc.name);
                          setShowSourceDropdown(false);
                        }}
                        className="w-full px-4 py-3 text-left hover:bg-slate-700/50 flex items-center gap-3 transition-colors"
                      >
                        <MapPin className="w-4 h-4 text-blue-400" />
                        <span className="text-white">{loc.name}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Swap Button */}
            <div className="flex justify-center">
              <motion.button
                whileHover={{ scale: 1.1, rotate: 180 }}
                whileTap={{ scale: 0.9 }}
                onClick={swapLocations}
                className="w-12 h-12 bg-slate-700/50 hover:bg-slate-600/50 border border-slate-600 rounded-full flex items-center justify-center text-gray-400 hover:text-white transition-colors"
              >
                <ChevronDown className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Destination Input */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-bold">B</span>
                </div>
                Destination Location
              </label>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={destSearch}
                  onChange={(e) => {
                    setDestSearch(e.target.value);
                    setShowDestDropdown(true);
                    if (!e.target.value) setDestination(null);
                    const match = BANGALORE_LOCATIONS.find(
                      loc => loc.name.toLowerCase() === e.target.value.toLowerCase()
                    );
                    if (match) setDestination(match);
                  }}
                  onFocus={() => setShowDestDropdown(true)}
                  placeholder="Search for destination..."
                  className="w-full pl-12 pr-4 py-4 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all text-lg"
                />
                {destination && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full">Selected</span>
                  </div>
                )}
              </div>
              
              <AnimatePresence>
                {showDestDropdown && destSearch && filteredDestLocations.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute z-20 w-full mt-2 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl overflow-hidden max-h-60 overflow-y-auto"
                  >
                    {filteredDestLocations.map((loc) => (
                      <button
                        key={loc.name}
                        onClick={() => {
                          setDestination(loc);
                          setDestSearch(loc.name);
                          setShowDestDropdown(false);
                        }}
                        className="w-full px-4 py-3 text-left hover:bg-slate-700/50 flex items-center gap-3 transition-colors"
                      >
                        <MapPin className="w-4 h-4 text-green-400" />
                        <span className="text-white">{loc.name}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Find Route Button */}
            <motion.button
              onClick={handleFindRoute}
              disabled={!source || !destination}
              whileHover={{ scale: source && destination ? 1.02 : 1 }}
              whileTap={{ scale: source && destination ? 0.98 : 1 }}
              className={`w-full py-5 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all mt-4 ${
                source && destination
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg shadow-green-500/30'
                  : 'bg-slate-700 text-gray-400 cursor-not-allowed'
              }`}
            >
              <Navigation className="w-6 h-6" />
              Find Safest Route
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          </div>

          {/* Quick Stats */}
          {source && destination && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-6 pt-6 border-t border-slate-700/50"
            >
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">
                    {Math.round(
                      6371 * 2 * Math.asin(Math.sqrt(
                        Math.pow(Math.sin((destination.lat - source.lat) * Math.PI / 360), 2) +
                        Math.cos(source.lat * Math.PI / 180) * Math.cos(destination.lat * Math.PI / 180) *
                        Math.pow(Math.sin((destination.lng - source.lng) * Math.PI / 360), 2)
                      ))
                    )} km
                  </div>
                  <div className="text-sm text-gray-400">Estimated Distance</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-400 flex items-center justify-center gap-1">
                    <Clock className="w-5 h-5" />
                    ~25 min
                  </div>
                  <div className="text-sm text-gray-400">Safe Route ETA</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-amber-400">3</div>
                  <div className="text-sm text-gray-400">Hazards Avoided</div>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Recent Searches */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-8"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Popular Destinations</h3>
          <div className="grid grid-cols-3 gap-4">
            {recentSearches.map((loc, i) => (
              <motion.button
                key={loc.name}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                onClick={() => {
                  setDestination(loc);
                  setDestSearch(loc.name);
                }}
                className="flex items-center gap-3 px-4 py-3 bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700/50 hover:border-slate-600 rounded-xl transition-all"
              >
                <div className="w-8 h-8 bg-slate-700 rounded-lg flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-green-400" />
                </div>
                <span className="text-white text-sm font-medium">{loc.name}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </main>

      {/* Click outside to close dropdowns */}
      {(showSourceDropdown || showDestDropdown) && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => {
            setShowSourceDropdown(false);
            setShowDestDropdown(false);
          }}
        />
      )}
    </div>
  );
}
