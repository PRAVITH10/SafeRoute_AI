import axios from "axios";

const BASE_URL = "http://localhost:8000/api";

// Parse any raw text through Claude AI
export const parseAlert = async (text, source = "manual") => {
  const res = await axios.post(`${BASE_URL}/parse-alert`, { text, source });
  return res.data;
};

// Fire a pre-built demo alert (Person 4 calls this)
export const simulateAlert = async (alertId) => {
  const res = await axios.post(`${BASE_URL}/simulate-alert`, { alert_id: alertId });
  return res.data;
};

// Fetch all active alerts (polled every 2s)
export const getAlerts = async () => {
  const res = await axios.get(`${BASE_URL}/alerts`);
  return res.data;
};

// Clear all alerts between demo runs
export const clearAlerts = async () => {
  const res = await axios.delete(`${BASE_URL}/alerts`);
  return res.data;
};

// Verify backend is alive
export const healthCheck = async () => {
  const res = await axios.get(`${BASE_URL}/health`);
  return res.data;
};
