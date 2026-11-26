import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    const isPublicAuthRequest = config.url?.startsWith("/auth/");

    if (token && !isPublicAuthRequest) {
        config.headers.set("Authorization", "Bearer " + token);
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const token = localStorage.getItem("token");
        const sentAuthorization = error.config?.headers?.get("Authorization");

        if (
            error.response?.status === 401 &&
            token &&
            sentAuthorization === "Bearer " + token
        ) {
            localStorage.removeItem("token");
            window.location.replace("/login");
        }

        return Promise.reject(error);
    },
);

export default api;