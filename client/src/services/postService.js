import axios from "axios";

const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const API = `${API_BASE}/api/posts`;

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

export const getPosts = async () => {
  const response = await axios.get(API, authHeaders());
  return response.data;
};

export const createPost = async (postData) => {
  const response = await axios.post(API, postData, authHeaders());
  return response.data;
};

export const likePost = async (postId) => {
  const response = await axios.put(`${API}/${postId}/like`, {}, authHeaders());
  return response.data;
};

export const addComment = async (postId, text) => {
  const response = await axios.post(
    `${API}/${postId}/comments`,
    { text },
    authHeaders()
  );

  return response.data;
};

export const deleteComment = async (postId, commentId) => {
  const response = await axios.delete(
    `${API}/${postId}/comments/${commentId}`,
    authHeaders()
  );

  return response.data;
};

export const deletePostByMediaUrl = async (mediaUrl) => {
  const response = await axios.delete(`${API}/media/remove`, {
    ...authHeaders(),
    data: { mediaUrl },
  });

  return response.data;
};

export const deletePost = async (postId) => {
  const response = await axios.delete(`${API}/${postId}`, authHeaders());
  return response.data;
};