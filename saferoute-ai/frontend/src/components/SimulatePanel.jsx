import React, { useState } from "react";
import { simulateAlert, clearAlerts } from "../utils/api";
import { DEMO_ALERTS } from "../data/demoAlerts";

// Person 4 OWNS the content of this panel (the demo buttons)
// Person 1 can style it further
export default function SimulatePanel({ onNewAlert, onClear }) {
  const [loading, setLoading] = useState(null);
  const [error, setError]     = useState(null);

  const handleFire = async (alertId) => {
    setLoading(alertId);
    setError(null);
    try {
      const alert = await simulateAlert(alertId);
      onNewAlert(alert);
    } catch (e) {
      setError("Backend offline — start FastAPI server first");
    } finally {
      setLoading(null);
    }
  };

  const handleClear = async () => {
    try { await clearAlerts(); } catch {}
    onClear();
    setError(null);
  };

  return (
    <div style={{
      background: "#0F1923",
      borderLeft: "1px solid #1E3445",
      borderBottom: "1px solid #1E3445",
      padding: "12px",
      flexShrink: 0,
    }}>
      <div style={{
        fontFamily: "'Share Tech Mono', monospace",
        fontSize: "10px", color: "#7A9BAD",
        letterSpacing: "2px", marginBottom: "10px",
      }}>
        ▶  DEMO SIMULATION CONTROLS
      </div>

      {DEMO_ALERTS.map((demo) => {
        const isLoading = loading === demo.id;
        return (
          <button
            key={demo.id}
            onClick={() => handleFire(demo.id)}
            disabled={isLoading || loading !== null}
            style={{
              width: "100%", marginBottom: "7px",
              padding: "11px 14px",
              background: isLoading ? "#1A2535" : "#FF3B3B14",
              border: `1px solid ${isLoading ? "#1E3445" : "#FF3B3B66"}`,
              color: isLoading ? "#7A9BAD" : "#FF7070",
              fontFamily: "'Rajdhani', sans-serif",
              fontWeight: 600, fontSize: "13px",
              cursor: isLoading ? "not-allowed" : "pointer",
              borderRadius: "3px",
              textAlign: "left",
              transition: "all 0.15s",
              letterSpacing: "0.5px",
            }}
            onMouseEnter={e => { if (!isLoading) e.target.style.background = "#FF3B3B28"; }}
            onMouseLeave={e => { if (!isLoading) e.target.style.background = "#FF3B3B14"; }}
          >
            {isLoading
              ? "⏳  PARSING ALERT..."
              : demo.buttonLabel}
            {!isLoading && (
              <span style={{ color: "#4A6B7D", fontSize: "11px", display: "block", marginTop: "1px", fontFamily: "'Share Tech Mono'" }}>
                {demo.description}
              </span>
            )}
          </button>
        );
      })}

      {error && (
        <div style={{
          color: "#FF3B3B", fontSize: "11px",
          fontFamily: "'Share Tech Mono', monospace",
          marginTop: "6px", padding: "6px 8px",
          background: "#FF3B3B11", borderRadius: "3px",
        }}>
          ✗ {error}
        </div>
      )}

      <button
        onClick={handleClear}
        style={{
          width: "100%", marginTop: "6px", padding: "7px",
          background: "transparent",
          border: "1px solid #1E3445",
          color: "#7A9BAD",
          fontFamily: "'Share Tech Mono', monospace",
          fontSize: "10px", cursor: "pointer",
          borderRadius: "3px", letterSpacing: "1px",
        }}
        onMouseEnter={e => e.target.style.borderColor = "#FF3B3B44"}
        onMouseLeave={e => e.target.style.borderColor = "#1E3445"}
      >
        ↺  RESET DEMO
      </button>
    </div>
  );
}
