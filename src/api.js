// One place that knows how to talk to the backend.
//
// Components never call axios directly. If the API moves to a new URL we
// change one line here instead of hunting through every component.

import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000/api",
});

// --- Students -------------------------------------------------------------
export const getStudents = (search = "") =>
  api.get("/students", { params: { search, limit: 100 } }).then((r) => r.data);

export const getStats = () => api.get("/students/stats").then((r) => r.data);

export const createStudent = (data) => api.post("/students", data).then((r) => r.data);

export const updateStudent = (id, data) => api.put(`/students/${id}`, data).then((r) => r.data);

export const deleteStudent = (id) => api.delete(`/students/${id}`);

// --- AI -------------------------------------------------------------------
// The browser has no API key. It calls our own server, which holds the key.
export const getAiStatus = () => api.get("/ai/status").then((r) => r.data);

export const getFeedback = (id) => api.post(`/ai/feedback/${id}`).then((r) => r.data.feedback);

export const sendChat = (messages) => api.post("/ai/chat", { messages }).then((r) => r.data.reply);

// Pulls the readable message the server sent, instead of axios's generic one.
export function apiError(err, fallback = "Something went wrong") {
  return err?.response?.data?.error || err?.message || fallback;
}
