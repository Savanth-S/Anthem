import axios from "axios";

const API_BASE =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000";

const API = `${API_BASE}/api/profile`;

const getToken = () => {
  const saved =
    localStorage.getItem(
      "anthemUser"
    );

  return saved
    ? JSON.parse(saved).token
    : null;
};

const authHeaders = () => ({
  headers: {
    Authorization: `Bearer ${getToken()}`,
  },
});

export const getMyProfile =
  async () => {
    const response =
      await axios.get(
        `${API}/me`,
        authHeaders()
      );

    return response.data;
  };

export const updateMyProfile =
  async (data) => {
    const response =
      await axios.put(
        `${API}/me`,
        data,
        authHeaders()
      );

    return response.data;
  };

export const getPublicProfile =
  async (username) => {
    const response =
      await axios.get(
        `${API}/${username}`
      );

    return response.data;
  };

export const getCreators =
  async () => {
    const response =
      await axios.get(
        `${API}/creators/discover`,
        authHeaders()
      );

    return response.data;
  };