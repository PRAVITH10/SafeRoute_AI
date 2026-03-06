import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { Flame, Droplets, Users, Construction, X, AlertTriangle, Navigation } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getRoute, getHazards, type Hazard as APIHazard, type RouteResponse } from '../services/api';

// Bangalore center coordinates
const BANGALORE_CENTER: [number, number] = [12.9716, 77.5946];

interface Location {
  name: string;
  lat: number;
  lng: number;
}

interface MapViewProps {
  source: Location | null;
  destination: Location | null;
  onRouteCalculated?: (data: RouteResponse) => void;
}

interface Hazard {
  id: string;
  type: 'fire' | 'flood' | 'protest' | 'construction' | 'blocked';
  lat: number;
  lng: number;
  severity: 'low' | 'medium' | 'high';
  title: string;
  location: string;
}

// Fallback hazards (used when backend is unavailable)
const fallbackHazards: Hazard[] = [
  { id: '1', type: 'fire', lat: 13.0358, lng: 77.5970, severity: 'high', title: 'Building Fire', location: 'Hebbal, Bellary Road' },
  { id: '2', type: 'flood', lat: 12.9352, lng: 77.6245, severity: 'medium', title: 'Flash Flood Warning', location: 'Koramangala, Outer Ring Road' },
  { id: '3', type: 'protest', lat: 12.9758, lng: 77.6065, severity: 'medium', title: 'Large Crowd Gathering', location: 'MG Road Junction' },
  { id: '4', type: 'construction', lat: 12.9098, lng: 77.6500, severity: 'low', title: 'Road Work in Progress', location: 'HSR Layout' },
  { id: '5', type: 'blocked', lat: 13.1986, lng: 77.7066, severity: 'medium', title: 'Road Blocked - Accident', location: 'Kempegowda International Airport Road' },
];

// Intermediate waypoints for safer routing (avoiding hazards)
const safeWaypoints: [number, number][] = [
  [12.9450, 77.6100], // Indiranagar safe zone
  [12.9850, 77.5800], // Cunningham Road
  [13.0000, 77.5750], // Sadashivanagar
  [13.0200, 77.5850], // Sankey Road
  [12.9550, 77.5650], // Basavanagudi
  [12.9400, 77.5500], // South Bangalore
  [13.0500, 77.5500], // North safe corridor
];

// Custom marker icons
const createHazardIcon = (type: string, severity: string) => {
  const colors: Record<string, string> = {
    high: '#EF4444',
    medium: '#F97316', 
    low: '#EAB308'
  };
  const icons: Record<string, string> = {
    fire: '🔥',
    flood: '🌊',
    protest: '👥',
    construction: '🚧',
    blocked: '⛔'
  };
  
  return L.divIcon({
    className: 'custom-hazard-marker',
    html: `
      <div style="
        background: ${colors[severity]};
        width: 36px;
        height: 36px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 3px solid white;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        font-size: 18px;
      ">
        ${icons[type]}
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });
};

const startIcon = L.divIcon({
  className: 'custom-start-marker',
  html: `
    <div style="
      background: #3B82F6;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 4px 12px rgba(59,130,246,0.5);
    "></div>
  `,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

// Component to update map view when source/destination changes
function MapController({ source, destination }: { source: Location | null; destination: Location | null }) {
  const map = useMap();
  
  useEffect(() => {
    if (source && destination) {
      const bounds = L.latLngBounds(
        [source.lat, source.lng],
        [destination.lat, destination.lng]
      );
      map.fitBounds(bounds, { padding: [50, 50] });
    } else if (source) {
      map.setView([source.lat, source.lng], 14);
    } else if (destination) {
      map.setView([destination.lat, destination.lng], 14);
    }
  }, [source, destination, map]);
  
  return null;
}

const endIcon = L.divIcon({
  className: 'custom-end-marker',
  html: `
    <div style="
      background: #22C55E;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 4px 12px rgba(34,197,94,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <span style="color: white; font-size: 14px;">📍</span>
    </div>
  `,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

export function MapView({ source, destination, onRouteCalculated }: MapViewProps) {
  const [selectedHazard, setSelectedHazard] = useState<Hazard | null>(null);
  const [hazards, setHazards] = useState<Hazard[]>(fallbackHazards);
  const [safestRoute, setSafestRoute] = useState<[number, number][]>([]);
  const [directRoute, setDirectRoute] = useState<[number, number][]>([]);

  // Fetch hazards from backend (with fallback)
  useEffect(() => {
    let cancelled = false;
    getHazards(50)
      .then((apiHazards) => {
        if (!cancelled && apiHazards.length > 0) {
          // Map API hazards to local Hazard shape
          const mapped: Hazard[] = apiHazards.map((h) => ({
            id: h.id,
            type: h.type,
            lat: h.lat,
            lng: h.lng,
            severity: h.severity,
            title: h.title,
            location: h.location,
          }));
          setHazards(mapped);
        }
      })
      .catch(() => {
        // keep fallbackHazards
      });
    return () => { cancelled = true; };
  }, []);

  // Fetch route from backend when source/destination change
  useEffect(() => {
    if (!source || !destination) {
      setSafestRoute([]);
      setDirectRoute([]);
      return;
    }

    let cancelled = false;

    getRoute(source.lat, source.lng, destination.lat, destination.lng)
      .then((data) => {
        if (cancelled) return;
        setSafestRoute(data.safest_route);
        setDirectRoute(data.direct_route);
        onRouteCalculated?.(data);
      })
      .catch(() => {
        if (cancelled) return;
        // Fallback: generate simple client-side routes
        const start: [number, number] = [source.lat, source.lng];
        const end: [number, number] = [destination.lat, destination.lng];
        const midLat = (source.lat + destination.lat) / 2;
        const safeLng = Math.min(source.lng, destination.lng) - 0.02;
        setSafestRoute([start, [source.lat, safeLng], [midLat, safeLng], [destination.lat, safeLng], end]);
        setDirectRoute([start, [midLat, (source.lng + destination.lng) / 2], end]);
      });

    return () => { cancelled = true; };
  }, [source, destination]);

  // Calculate map center
  const mapCenter = useMemo((): [number, number] => {
    if (source && destination) {
      return [(source.lat + destination.lat) / 2, (source.lng + destination.lng) / 2];
    }
    return BANGALORE_CENTER;
  }, [source, destination]);

  const getHazardIcon = (type: Hazard['type']) => {
    switch (type) {
      case 'fire': return Flame;
      case 'flood': return Droplets;
      case 'protest': return Users;
      case 'construction': return Construction;
      case 'blocked': return X;
    }
  };

  const getHazardColor = (severity: Hazard['severity']) => {
    switch (severity) {
      case 'high': return 'from-red-500 to-red-700';
      case 'medium': return 'from-orange-500 to-orange-700';
      case 'low': return 'from-yellow-500 to-yellow-700';
    }
  };

  return (
    <div className="relative w-full h-full bg-[#1a1f2e] overflow-hidden">
      {/* OpenStreetMap with Leaflet */}
      <MapContainer
        center={mapCenter}
        zoom={12}
        className="w-full h-full z-0"
        zoomControl={false}
        attributionControl={false}
      >
        {/* OpenStreetMap Tiles */}
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        
        {/* Map Controller to handle recentering */}
        <MapController source={source} destination={destination} />
        
        {/* Direct Route (dark red solid - potentially blocked) */}
        {source && destination && (
          <Polyline
            positions={directRoute}
            pathOptions={{
              color: '#991B1B',
              weight: 4,
              opacity: 0.9
            }}
          />
        )}
        
        {/* Safest Route (green solid) */}
        {source && destination && safestRoute.length > 0 && (
          <Polyline
            positions={safestRoute}
            pathOptions={{
              color: '#22C55E',
              weight: 5,
              opacity: 0.9
            }}
          />
        )}
        
        {/* Start Point Marker */}
        {source && (
          <Marker position={[source.lat, source.lng]} icon={startIcon}>
            <Popup>
              <div className="text-sm font-medium">
                <strong>Start:</strong> {source.name}<br/>
                <span className="text-gray-600">Your departure point</span>
              </div>
            </Popup>
          </Marker>
        )}
        
        {/* End Point Marker */}
        {destination && (
          <Marker position={[destination.lat, destination.lng]} icon={endIcon}>
            <Popup>
              <div className="text-sm font-medium">
                <strong>Destination:</strong> {destination.name}<br/>
                <span className="text-gray-600">Your arrival point</span>
              </div>
            </Popup>
          </Marker>
        )}
        
        {/* Hazard Markers */}
        {hazards.map((hazard) => (
          <Marker
            key={hazard.id}
            position={[hazard.lat, hazard.lng]}
            icon={createHazardIcon(hazard.type, hazard.severity)}
            eventHandlers={{
              click: () => setSelectedHazard(hazard)
            }}
          >
            <Popup>
              <div className="text-sm">
                <strong className="text-red-600">{hazard.title}</strong><br/>
                <span className="text-gray-600">{hazard.location}</span><br/>
                <span className={`text-xs uppercase font-bold ${
                  hazard.severity === 'high' ? 'text-red-500' :
                  hazard.severity === 'medium' ? 'text-orange-500' : 'text-yellow-600'
                }`}>
                  {hazard.severity} severity
                </span>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      
      {/* Map Attribution */}
      <div className="absolute bottom-2 right-2 bg-white/80 backdrop-blur-sm px-2 py-1 rounded text-[10px] text-gray-600 z-10">
        © <a href="https://www.openstreetmap.org/copyright" target="_blank" className="text-blue-600">OpenStreetMap</a> contributors
      </div>
      
      {/* City Label */}
      <div className="absolute top-4 right-4 bg-slate-900/80 backdrop-blur-sm px-3 py-2 rounded-lg border border-slate-700 z-10">
        <p className="text-white text-sm font-medium">📍 Bangalore, Karnataka</p>
        <p className="text-gray-400 text-xs">Live hazard monitoring</p>
      </div>
      
      {/* Hazard Info Popup */}
      {selectedHazard && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-900/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-700 p-6 min-w-[320px] z-50"
        >
          <button
            onClick={() => setSelectedHazard(null)}
            className="absolute top-3 right-3 text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-start gap-4">
            {(() => {
              const Icon = getHazardIcon(selectedHazard.type);
              const colorClass = getHazardColor(selectedHazard.severity);
              return (
                <div className={`w-12 h-12 bg-gradient-to-br ${colorClass} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              );
            })()}
            
            <div>
              <h3 className="font-bold text-white text-lg mb-1">{selectedHazard.title}</h3>
              <p className="text-gray-400 text-sm mb-2">{selectedHazard.location}</p>
              <div className={`inline-block px-3 py-1 rounded-lg text-xs font-medium uppercase ${
                selectedHazard.severity === 'high' ? 'bg-red-500/20 text-red-300' :
                selectedHazard.severity === 'medium' ? 'bg-orange-500/20 text-orange-300' :
                'bg-yellow-500/20 text-yellow-300'
              }`}>
                {selectedHazard.severity} severity
              </div>
            </div>
          </div>
          
          <div className="mt-4 pt-4 border-t border-slate-700">
            <p className="text-gray-400 text-xs">
              Coordinates: {selectedHazard.lat.toFixed(4)}°N, {selectedHazard.lng.toFixed(4)}°E
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
