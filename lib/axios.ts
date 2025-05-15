import axios from "axios"

const baseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"

const axiosInstance = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
})


axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token")
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)


axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config


    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const refreshToken = localStorage.getItem("refreshToken")
        if (!refreshToken) {

          window.location.href = "/sign-in"
          return Promise.reject(error)
        }


        const response = await axios.post(
          `${baseURL}/api/v1/auth/refresh-token`,
          {},
          {
            headers: {
              Authorization: `Bearer ${refreshToken}`,
            },
          },
        )

        const { access_token, refresh_token } = response.data


        localStorage.setItem("token", access_token)
        localStorage.setItem("refreshToken", refresh_token)


        originalRequest.headers.Authorization = `Bearer ${access_token}`


        return axios(originalRequest)
      } catch (refreshError) {

        localStorage.removeItem("token")
        localStorage.removeItem("refreshToken")
        localStorage.removeItem("user")
        window.location.href = "/sign-in"
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  },
)

export default axiosInstance
