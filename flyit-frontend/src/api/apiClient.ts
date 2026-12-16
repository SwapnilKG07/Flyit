import axios from "axios";


const GATEWAY_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/$/, '');
const API_BASE_URL = `${GATEWAY_URL}/api`;

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});


// Automatically inject the JWT token before every request
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('jwt_token');
        if (token && config.headers) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Automatically intercept 401 Unauthorized responses to log the user out
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
            // Token is expired or invalid
            localStorage.removeItem('jwt_token');
            localStorage.removeItem('auth_user');

            const currentPath = window.location.pathname + window.location.search;
            if (currentPath && !currentPath.startsWith('/login') && !currentPath.startsWith('/signup')) {
                window.location.href = `/login?redirect=${encodeURIComponent(currentPath)}`;
            } else {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default apiClient;