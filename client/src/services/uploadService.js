import axios from "axios";

const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const API = `${API_BASE}/api/upload`;

const getToken = () => {
  const saved = localStorage.getItem("anthemUser");

  if (!saved) return null;

  try {
    return JSON.parse(saved).token;
  } catch {
    return null;
  }
};

export const uploadFile = async (file) => {
  const token = getToken();

  const formData = new FormData();
  formData.append("file", file);

  const response = await axios.post(API, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};
