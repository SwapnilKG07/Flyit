import axios from "axios";

const GATEWAY_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/$/, '');

export const publicClient = axios.create({
     baseURL: `${GATEWAY_URL}/api`,
     headers: { 'Content-Type': 'application/json' },
});