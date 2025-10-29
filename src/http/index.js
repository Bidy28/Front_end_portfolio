import axios from "axios";
import { API } from "@/constantes/index.js";
import { getToken, logout } from "@/utils/utils";
import { useLoading } from 'vue-loading-overlay';
import 'vue-loading-overlay/dist/css/index.css';
import { ElMessage } from 'element-plus';
import { h } from 'vue';

const $loading = useLoading({
    // options
});

const getRefreshToken = () => {
    return localStorage.getItem("refresh_token");
}

export const setTokens = (token, refreshToken) => {
    localStorage.setItem("token", token);
    localStorage.setItem("refresh_token", refreshToken);
}

const axiosConfig = (additionalHeaders = {}) => {
    const api = axios.create({
        baseURL: API.back_api,
        headers: {
            Authorization: "Bearer " + getToken(),
            "Content-Type": "application/json",
            ...additionalHeaders,
        },
    });

    api.interceptors.response.use(
        (response) => response,
        async (error) => {
            const originalRequest = error.config;
            if (error.response?.status === 401 && !originalRequest._retry) {
                originalRequest._retry = true;

                const refreshToken = getRefreshToken();
                if (!refreshToken) {
                    logout();
                    showMessage("Session expired. Please log in again.", "error");
                    return Promise.reject(error);
                }

                try {
                    const response = await axios.get(`${API.back_api}${API.refresh_token}`, {
                        headers: {
                            Authorization: "Bearer " + refreshToken,
                        },
                    });

                    const { token } = response.data;
                    setTokens(token, refreshToken);

                    originalRequest.headers.Authorization = `Bearer ${token}`;
                    return api(originalRequest);
                } catch (refreshError) {
                    logout();
                    showMessage("Session expired. Please log in again.", "error");
                    return Promise.reject(refreshError);
                }
            }

            return Promise.reject(error);
        }
    );

    return api;
};


export const showMessage = (message, type) => {
    ElMessage({
        message: h('p', { style: 'line-height: 1; font-size: 14px' }, [
            h('span', null, message)
        ]),
        type: type
    })
}

const Get = async ({ url }) => {
    const loader = $loading.show({
        // Optional parameters
    });

    return axiosConfig().get(url).then((response) => {
        // console.log('status 200');
        // console.log(response);
        return { data: response?.data, status: 200 };
    }).catch((error) => {
        showMessage(error?.response?.data?.message, 'error')
        if (error.response) {
            return { data: { error: error?.response?.data } };
        } else if (error.request) {
            console.error(error.request);
            return { data: { status: 400 } };
        } else {
            console.error(`Error ${error}`);
            return { data: { status: 500 } };
        }
    }).finally(() => {
        loader.hide()
    });
}
const Post = async ({ url, data, responseType = "json" }) => {
    const loader = $loading.show();

    const headers = data instanceof FormData ? { "Content-Type": "multipart/form-data" } : {};

    const config = {
        headers: headers,
        responseType: responseType,
    };

    try {
        const response = await axiosConfig(headers).post(url, data, config);

        if (responseType === "arraybuffer" && response.data instanceof ArrayBuffer) {
            return { data: response.data, status: 200 };
        }

        return { data: response?.data, status: 200 };
    } catch (error) {
        showMessage(error?.response?.data?.message, 'error');
        if (error.response) {
            return { data: { error: error?.response?.data } };
        } else if (error.request) {
            console.error(error.request);
            return { data: { status: 400 } };
        } else {
            console.error(`Error ${error}`);
            return { data: { status: 500 } };
        }
    } finally {
        loader.hide();
    }
};


const Put = async ({ url, data }) => {
    const loader = $loading.show();

    const headers = data instanceof FormData ? { "Content-Type": "multipart/form-data" } : {};

    return axiosConfig(headers).put(url, data).then((response) => {
        return { data: response?.data, status: 200 };
    }).catch((error) => {
        showMessage(error?.response?.data?.message, 'error');
        if (error.response) {
            return { data: { error: error?.response?.data } };
        } else if (error.request) {
            console.error(error.request);
            return { data: { status: 400 } };
        } else {
            console.error(`Error ${error}`);
            return { data: { status: 500 } };
        }
    }).finally(() => {
        loader.hide();
    });
}


const Delete = async ({ url }) => {
    const loader = $loading.show();

    return axiosConfig().delete(url).then((response) => {
        // console.log('status 200');
        // console.log(response);
        return { data: response?.data, status: 200 };
    }).catch((error) => {
        showMessage(error?.response?.data?.message, 'error')
        if (error.response) {
            return { data: { error: error?.response?.data } };
        } else if (error.request) {
            console.error(error.request);
            return { data: { status: 400 } };
        } else {
            console.error(`Error ${error}`);
            return { data: { status: 500 } };
        }
    }).finally(() => {
        loader.hide();
    });
}

const formatDate = (dateString) => {
    const options = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
    };
    return new Date(dateString).toLocaleDateString("fr-FR", options);
};

const formatMontant = (montant) => {
    return new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2 }).format(
        montant
    );
};

export { Get, axiosConfig, Delete, Put, Post, formatDate, formatMontant };