import React from "react";

// Person 1: Style these alert cards for maximum visual drama
const SEVERITY_COLOR = {
  critical: "#FF3B3B",
  high:     "#FF7B00",
  medium:   "#FFB800",
  low:      "#00A8FF",
};

const EVENT_ICON = {
  flood:    "🌊",
  fire:     "🔥",
  accident: "💥",
  protest:  "📢",
  collapse: "🏚",
  unknown:  "⚠️",
};

export default function AlertFeed({ alerts }) {
  const reversed = [...alerts].reverse();

  return (
    <div style={{
      flex: 1,
      background: "#0D1117",
      borderLeft: "1px solid #1E3445",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
    }}>
      {/* Panel header */}
      <div style={{
        padding: "10px 16px",
        borderBottom: "1px solid #1E3445",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexShrink: 0,
      }}>
        <span style={{
          fontFamily: "'Share Tech Mono', monospace",
          fontSize: "10px", color: "#7A9BAD", letterSpacing: "2px",
        }}>
          INTELLIGENCE FEED
        </span>
        {alerts.length > 0 && (
          <span style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: "10px", color: "#FF3B3B",
          }}>
            {alerts.length} EVENT{alerts.length > 1 ? "S" : ""}
          </span>
        )}
      </div>

      {/* Cards */}
      <div style={{ flex: 1, overflowY: "auto", padding: "8px" }}>
        {reversed.length === 0 ? (
          <div style={{
            padding: "48px 16px",
            textAlign: "center",
            color: "#7A9BAD",
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: "11px",
            lineHeight: 2,
          }}>
            MONITORING ACTIVE CHANNELS<br />
            <span style={{ animation: "pulse 1.5s infinite", display: "inline-block" }}>●</span>
            {" "}NO INCIDENTS DETECTED
          </div>
        ) : (
          reversed.map((alert, i) => {
            const color = SEVERITY_COLOR[alert.severity] || "#FFB800";
            const icon  = EVENT_ICON[alert.event_type]  || "⚠️";
            return (
              <div key={alert.id || i} style={{
                background: "#0F1923",
                border: `1px solid ${color}33`,
                borderLeft: `3px solid ${color}`,
                borderRadius: "3px",
                padding: "10px 12px",
                marginBottom: "8px",
                animation: "slideIn 0.35s ease",
              }}>
                {/* Top row */}
                <div style={{
                  display: "flex", justifyContent: "space-between",
                  alignItems: "center", marginBottom: "5px",
                }}>
                  <span style={{
                    color, fontFamily: "'Share Tech Mono', monospace",
                    fontSize: "11px", fontWeight: 700, letterSpacing: "1px",
                  }}>
                    {icon} {alert.event_type?.toUpperCase()}
                  </span>
                  <span style={{
                    color: "#7A9BAD",
                    fontFamily: "'Share Tech Mono', monospace",
                    fontSize: "10px",
                  }}>
                    {alert.timestamp}
                  </span>
                </div>

                {/* Location */}
                <div style={{ color: "#E8F4F8", fontSize: "13px", fontWeight: 600, marginBottom: "4px" }}>
                  📍 {alert.location}
                </div>

                {/* Original text snippet */}
                <div style={{
                  color: "#7A9BAD", fontSize: "11px", lineHeight: 1.5,
                  marginBottom: "6px", fontStyle: "italic",
                }}>
                  "{(alert.original_text || "").substring(0, 80)}{alert.original_text?.length > 80 ? "…" : ""}"
                </div>

                {/* Tags row */}
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  <span style={{
                    background: `${color}18`, color,
                    padding: "2px 8px", borderRadius: "2px",
                    fontFamily: "'Share Tech Mono', monospace", fontSize: "10px",
                  }}>
                    {alert.severity?.toUpperCase()}
                  </span>
                  <span style={{
                    color: "#7A9BAD",
                    fontFamily: "'Share Tech Mono', monospace", fontSize: "10px",
                  }}>
                    {Math.round((alert.confidence || 0) * 100)}% CONF
                  </span>
                  <span style={{ color: "#4A6B7D", fontSize: "10px" }}>
                    {alert.source}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
