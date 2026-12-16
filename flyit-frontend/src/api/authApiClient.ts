import axios from "axios";

const GATEWAY_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/$/, '');
const API_BASE_URL = `${GATEWAY_URL}/auth`;

const authApiClient = axios.create({
     baseURL: API_BASE_URL,
     headers: {
          'Content-Type': 'application/json',
     },
});

export default authApiClient;