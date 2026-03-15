import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = "http://10.241.63.8:8000";

const api = axios.create({
    baseURL: BASE_URL,
});

// Attach access token automatically
api.interceptors.request.use(async (config) => {
    const token = await AsyncStorage.getItem("access");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Auto refresh when 401 happens
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (
            error.response?.status === 401 &&
            !originalRequest._retry
        ) {
            originalRequest._retry = true;

            try {
                const refresh = await AsyncStorage.getItem("refresh");

                const res = await axios.post(
                    `${BASE_URL}/api/token/refresh/`,
                    { refresh }
                );

                await AsyncStorage.setItem("access", res.data.access);

                originalRequest.headers.Authorization =
                    `Bearer ${res.data.access}`;

                return api(originalRequest);

            } catch (err) {
                await AsyncStorage.clear();
                return Promise.reject(err);
            }
        }

        return Promise.reject(error);
    }
);

export default api;
