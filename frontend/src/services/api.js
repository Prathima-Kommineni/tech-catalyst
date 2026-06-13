import axios from 'axios';

// API instances for each microservice
export const authApi = axios.create({ baseURL: 'http://localhost:8081/api/auth' });
export const productApi = axios.create({ baseURL: 'http://localhost:8082/api' });
export const orderApi = axios.create({ baseURL: 'http://localhost:8083/api/orders' });
export const inventoryApi = axios.create({ baseURL: 'http://localhost:8084/api/inventory' });
export const paymentApi = axios.create({ baseURL: 'http://localhost:8085/api/payments' });
export const notificationApi = axios.create({ baseURL: 'http://localhost:8086/api/notifications' });

// Add token to authApi requests
authApi.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Helper to add auth header to other requests if needed
export const addAuthHeader = (config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
};

productApi.interceptors.request.use(addAuthHeader);
orderApi.interceptors.request.use(addAuthHeader);
inventoryApi.interceptors.request.use(addAuthHeader);
paymentApi.interceptors.request.use(addAuthHeader);
notificationApi.interceptors.request.use(addAuthHeader);
