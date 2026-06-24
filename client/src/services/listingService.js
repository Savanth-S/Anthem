import axios from "axios";

const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const API = `${API_BASE}/api/listings`;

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

export const getListings = async () => {
  const response = await axios.get(API, authHeaders());
  return response.data;
};

export const createListing = async (listingData) => {
  const response = await axios.post(API, listingData, authHeaders());
  return response.data;
};
