import axios from "axios";

const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const API = `${API_BASE}/api/messages`;

const getToken = () => {
  const saved = localStorage.getItem("anthemUser");

  return saved
    ? JSON.parse(saved).token
    : null;
};

const authHeaders = () => ({
  headers: {
    Authorization: `Bearer ${getToken()}`,
  },
});

export const searchMessageCreators = async (query) => {
  const response = await axios.get(`${API}/search?query=${query}`, authHeaders());
  return response.data;
};

export const getConversations =
  async () => {
    const response =
      await axios.get(
        `${API}/conversations`,
        authHeaders()
      );

    return response.data;
  };

export const getMessages =
  async (conversationId) => {
    const response =
      await axios.get(
        `${API}/${conversationId}`,
        authHeaders()
      );

    return response.data;
  };

export const sendMessage =
  async (messageData) => {
    const response =
      await axios.post(
        API,
        messageData,
        authHeaders()
      );

    return response.data;
  };

export const startConversation =
  async (receiverId) => {
    const response =
      await axios.post(
        `${API}/start`,
        { receiverId },
        authHeaders()
      );

    return response.data;
  };