import type { AxiosRequestConfig } from "axios";
import { API_URL, NEXT_API_URL } from "@/constants/routes";
import { axiosHttp } from "@/lib/axios/axios-instance";
import { getBrowserCookie } from "@/lib/utils/common";
import type { ApiResponse } from "@/types";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
  user: {
    id: string;
    email: string;
    name?: string;
  };
}

const authApiRequest = {
  loginToApiServer: (body: LoginPayload, config?: AxiosRequestConfig) =>
    axiosHttp.post<ApiResponse<LoginResponse>>(
      API_URL.AUTH.LOGIN,
      body,
      config,
    ),

  loginToNextServer: async (body: LoginPayload) => {
    const existingToken = getBrowserCookie("accessToken");
    if (existingToken) {
      document.cookie = "accessToken=; path=/; max-age=0";
    }

    return axiosHttp.post<ApiResponse<LoginResponse>>(
      NEXT_API_URL.AUTH.LOGIN,
      body,
      { baseURL: "" },
    );
  },

  logoutApiServer: (
    refreshToken: string,
    config?: AxiosRequestConfig,
    endPoint: string = API_URL.AUTH.LOGOUT,
  ) => axiosHttp.post<ApiResponse>(endPoint, { refreshToken }, config),

  logoutNextServer: (force?: boolean, endPoint?: string, signal?: AbortSignal) =>
    axiosHttp.post<ApiResponse>(
      NEXT_API_URL.AUTH.LOGOUT,
      { force, endPoint },
      { baseURL: "", signal },
    ),
};

export default authApiRequest;
