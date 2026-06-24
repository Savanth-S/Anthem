import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

const API = `${API_BASE}/api/collabs`;

const getToken = () => {
  const saved = localStorage.getItem("anthemUser");

  if (!saved) return null;

  try {
    return JSON.parse(saved).token;
  } catch {
    return null;
  }
};

const authHeaders = () => ({
  headers: {
    Authorization: `Bearer ${getToken()}`,
  },
});

export const getCollabs = async () => {
  const response = await axios.get(API, authHeaders());
  return response.data;
};

export const createCollab = async (collabData) => {
  const response = await axios.post(API, collabData, authHeaders());
  return response.data;
};

export const createCollabRequest = async (requestData) => {
  const response = await axios.post(`${API}/requests`, requestData, authHeaders());
  return response.data;
};

export const getMyCollabRequests = async () => {
  const response = await axios.get(`${API}/requests/me`, authHeaders());
  return response.data;
};

export const respondToCollabRequest = async (requestId, status) => {
  const response = await axios.put(
    `${API}/requests/${requestId}/respond`,
    { status },
    authHeaders()
  );

  return response.data;
};