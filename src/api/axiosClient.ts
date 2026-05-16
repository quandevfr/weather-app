import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosResponse,
} from "axios";

const axiosClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor xử lý dữ liệu trả về
axiosClient.interceptors.response.use(
  (response: AxiosResponse) => {
    // Trả về data trực tiếp
    return response;
  },
  (error: AxiosError<{ message: string }>) => {
    // Xử lý lỗi từ server (ví dụ: 404, 401)
    const message = error.response?.data?.message || "Lỗi không xác định";
    return Promise.reject(new Error(message));
  },
);

export default axiosClient;
