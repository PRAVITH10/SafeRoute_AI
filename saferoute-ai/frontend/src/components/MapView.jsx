import React from "react";
import { MapContainer, TileLayer, Polyline, CircleMarker, Circle, Popup } from "react-leaflet";
import {
  ALL_ROUTES, ROUTE_COLORS, ROUTE_LABELS,
  START_POINT, END_POINT, CITY_CENTER
} from "../data/routes";

const SEVERITY_RING = {
  critical: "#FF3B3B",
  high:     "#FF7B00",
  medium:   "#FFB800",
  low:      "#00A8FF",
};

// Person 3: The routing logic lives in routes.js (the coordinate arrays)
// This component just renders whatever route index is passed in
export default function MapView({ alerts, routeIndex, isRerouting }) {
  const route      = ALL_ROUTES[routeIndex];
  const colorKey   = ["safe", "rerouting", "danger"][routeIndex];
  const routeColor = ROUTE_COLORS[colorKey];
  const routeLabel = ROUTE_LABELS[routeIndex];

  return (
    <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>

      {/* REROUTING FLASH OVERLAY */}
      {isRerouting && (
        <div style={{
          position: "absolute", inset: 0,
          background: "rgba(255,59,59,0.07)",
          zIndex: 999,
          display: "flex", alignItems: "center", justifyContent: "center",
          pointerEvents: "none",
        }}>
          <div style={{
            background: "#FF3B3B",
            color: "#fff",
            padding: "18px 48px",
            fontFamily: "'Rajdhani', sans-serif",
            fontSize: "26px", fontWeight: 700,
            letterSpacing: "5px",
            boxShadow: "0 0 60px #FF3B3B88",
          }}>
            ⚡ REROUTING FOR YOUR SAFETY...
          </div>
        </div>
      )}

      {/* ROUTE STATUS BADGE */}
      <div style={{
        position: "absolute", bottom: 20, left: 20, zIndex: 998,
        background: "#0D1117DD",
        border: `1px solid ${routeColor}`,
        padding: "8px 18px",
        fontFamily: "'Share Tech Mono', monospace",
        fontSize: "12px",
        color: routeColor,
        letterSpacing: "1px",
        backdropFilter: "blur(4px)",
      }}>
        {routeLabel}
      </div>

      <MapContainer
        center={[CITY_CENTER.lat, CITY_CENTER.lng]}
        zoom={13}
        style={{ height: "100%", width: "100%" }}
        zoomControl={false}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="" />

        {/* Active route polyline */}
        <Polyline
          positions={route}
          pathOptions={{ color: routeColor, weight: 5, opacity: 0.95, lineCap: "round" }}
        />

        {/* Start point — blue dot */}
        <CircleMarker
          center={[START_POINT.lat, START_POINT.lng]}
          radius={10}
          pathOptions={{ color: "#00A8FF", fillColor: "#00A8FF", fillOpacity: 1, weight: 2 }}
        >
          <Popup><strong>{START_POINT.label}</strong></Popup>
        </CircleMarker>

        {/* End point — green dot */}
        <CircleMarker
          center={[END_POINT.lat, END_POINT.lng]}
          radius={10}
          pathOptions={{ color: "#00FF88", fillColor: "#00FF88", fillOpacity: 1, weight: 2 }}
        >
          <Popup><strong>{END_POINT.label}</strong></Popup>
        </CircleMarker>

        {/* Danger zones — one per active alert */}
        {alerts.map((alert, i) =>
          alert.lat ? (
            <React.Fragment key={`alert-${i}`}>
              {/* Danger radius circle */}
              <Circle
                center={[alert.lat, alert.lng]}
                radius={(alert.radius_km || 0.5) * 1000}
                pathOptions={{
                  color: SEVERITY_RING[alert.severity] || "#FF3B3B",
                  fillColor: SEVERITY_RING[alert.severity] || "#FF3B3B",
                  fillOpacity: 0.12,
                  weight: 2,
                  dashArray: "6 4",
                }}
              />
              {/* Center marker */}
              <CircleMarker
                center={[alert.lat, alert.lng]}
                radius={9}
                pathOptions={{
                  color: SEVERITY_RING[alert.severity] || "#FF3B3B",
                  fillColor: SEVERITY_RING[alert.severity] || "#FF3B3B",
                  fillOpacity: 1,
                  weight: 2,
                }}
              >
                <Popup>
                  <div style={{ fontFamily: "sans-serif", minWidth: "160px" }}>
                    <strong>{alert.event_type?.toUpperCase()}</strong><br />
                    📍 {alert.location}<br />
                    ⚠ Severity: {alert.severity}<br />
                    🎯 Confidence: {Math.round((alert.confidence || 0) * 100)}%
                  </div>
                </Popup>
              </CircleMarker>
            </React.Fragment>
          ) : null
        )}
      </MapContainer>
    </div>
  );
}
