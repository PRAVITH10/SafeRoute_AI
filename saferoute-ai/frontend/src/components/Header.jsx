import React from "react";

// Person 1: This is the top navigation bar
// Status can be: "connecting" | "live" | "offline"
export default function Header({ status, alertCount }) {
  const statusColor = {
    live:       "#00FF88",
    offline:    "#FF3B3B",
    connecting: "#FFB800",
  }[status] || "#FFB800";

  return (
    <header style={{
      background: "#0D1117",
      borderBottom: "1px solid #1E3445",
      padding: "0 24px",
      height: "56px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      flexShrink: 0,
      zIndex: 1000,
    }}>
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
        <span style={{ fontSize: "20px" }}>🚨</span>
        <span style={{
          fontFamily: "'Rajdhani', sans-serif",
          fontSize: "20px", fontWeight: 700,
          letterSpacing: "4px", color: "#E8F4F8"
        }}>
          SAFE<span style={{ color: "#FF3B3B" }}>ROUTE</span>
          <span style={{ color: "#7A9BAD", fontWeight: 400, fontSize: "13px", marginLeft: "10px", letterSpacing: "2px" }}>
            AI EMERGENCY ROUTING
          </span>
        </span>
      </div>

      {/* Right side — alerts badge + status */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        {alertCount > 0 && (
          <div style={{
            background: "#FF3B3B18",
            border: "1px solid #FF3B3B",
            color: "#FF3B3B",
            padding: "4px 14px",
            borderRadius: "3px",
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: "12px",
            fontWeight: 600,
            letterSpacing: "1px",
            animation: "pulse 1.5s infinite",
          }}>
            ⚠ {alertCount} ACTIVE INCIDENT{alertCount > 1 ? "S" : ""}
          </div>
        )}
        <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
          <div style={{
            width: 8, height: 8, borderRadius: "50%",
            background: statusColor,
            boxShadow: `0 0 10px ${statusColor}`,
            animation: status === "live" ? "pulse 2s infinite" : "none",
          }} />
          <span style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: "11px",
            color: statusColor,
            letterSpacing: "2px",
          }}>
            {status.toUpperCase()}
          </span>
        </div>
      </div>
    </header>
  );
}
