import React, { useState, useEffect } from "react";
import MapView from "./components/MapView";
import AlertFeed from "./components/AlertFeed";
import Header from "./components/Header";
import SimulatePanel from "./components/SimulatePanel";
import { getAlerts } from "./utils/api";

export default function App() {
  const [alerts, setAlerts]               = useState([]);
  const [routeIndex, setRouteIndex]       = useState(0); // 0=normal 1=reroute1 2=reroute2
  const [isRerouting, setIsRerouting]     = useState(false);
  const [status, setStatus]               = useState("connecting");

  // Poll backend every 2 seconds for new alerts
  useEffect(() => {
    const poll = setInterval(async () => {
      try {
        const data = await getAlerts();
        if (data.length > alerts.length) {
          setAlerts(data);
          animateReroute(data.length);
        }
        setStatus("live");
      } catch {
        setStatus("offline");
      }
    }, 2000);
    return () => clearInterval(poll);
  }, [alerts.length]);

  const animateReroute = (count) => {
    setIsRerouting(true);
    setTimeout(() => {
      setRouteIndex(Math.min(count, 2));
      setIsRerouting(false);
    }, 1500);
  };

  const handleNewAlert = (alert) => {
    setAlerts(prev => {
      const next = [...prev, alert];
      animateReroute(next.length);
      return next;
    });
  };

  const handleClear = () => {
    setAlerts([]);
    setRouteIndex(0);
    setIsRerouting(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      <Header status={status} alertCount={alerts.length} />
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        <MapView alerts={alerts} routeIndex={routeIndex} isRerouting={isRerouting} />
        <div style={{ display: "flex", flexDirection: "column", width: "360px", minWidth: "360px" }}>
          <SimulatePanel onNewAlert={handleNewAlert} onClear={handleClear} />
          <AlertFeed alerts={alerts} />
        </div>
      </div>
    </div>
  );
}
