import axios, {
  type AxiosError,
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import { APP_ROUTES, NEXT_API_URL } from "@/constants/routes";
import {
  isExpiredAccessTokenError,
  isExpiredRefreshTokenError,
  isInValidAccessTokenError,
  isInValidRefreshTokenError,
  isUnprocessableEntityError,
} from "@/lib/axios/axios-utils";
import { getBrowserCookie, isClient, resolveBaseURL } from "@/lib/utils/common";
import type { ApiErrorResponse, ApiResponse } from "@/types";

export class Http {
  instance: AxiosInstance;

  private refreshAccessTokenRequest: Promise<void> | null = null;

  constructor(baseURL?: string) {
    const resolvedBaseURL = resolveBaseURL(baseURL);

    this.instance = axios.create({
      baseURL: resolvedBaseURL,
      timeout: 10_000,
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
        "Accept-Language": "vi",
        "Accept-Time-Zone": Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    this.instance.interceptors.request.use(
      this.handleRequest,
      this.handleRequestError,
    );
    this.instance.interceptors.response.use(
      this.handleResponse,
      this.handleResponseError,
    );
  }

  private readonly handleRequest = (config: InternalAxiosRequestConfig) => {
    if (isClient()) {
      const accessToken = getBrowserCookie("accessToken");
      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }

      config.headers["Accept-Language"] = document.documentElement.lang || "vi";
      config.headers["Accept-Time-Zone"] =
        Intl.DateTimeFormat().resolvedOptions().timeZone;
    }

    return config;
  };

  private readonly handleRequestError = (
    error: AxiosError<ApiErrorResponse>,
  ) => {
    return Promise.reject(error);
  };

  private readonly handleResponse = (
    response: AxiosResponse,
  ): AxiosResponse => {
    if (
      response.config.responseType === "arraybuffer" &&
      String(response.headers["content-type"] ?? "").includes(
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      )
    ) {
      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      return {
        ...response,
        data: blob,
      };
    }

    return response;
  };

  private readonly handleResponseError = async (
    error: AxiosError<ApiErrorResponse>,
  ) => {
    if (isClient()) {
      const { config, response } = error;

      const errorData = response
        ? this.parseArrayBufferErrorResponse(response)
        : null;

      if (errorData && error.response) {
        error.response.data = errorData;
      }

      if (this.shouldRefreshToken(error)) {
        return this.refreshTokenAndRetry(config);
      }

      this.handleErrorDisplay(error);

      if (this.isRefreshTokenError(error)) {
        await this.handleLogout();
      }
    }

    return Promise.reject(error);
  };

  private shouldRefreshToken(error: AxiosError<ApiErrorResponse>): boolean {
    return (
      isClient() &&
      Boolean(error.config?.url) &&
      (isExpiredAccessTokenError(error) || isInValidAccessTokenError(error)) &&
      error.config?.url !== NEXT_API_URL.AUTH.REFRESH_ACCESS_TOKEN
    );
  }

  private async refreshTokenAndRetry(
    config: InternalAxiosRequestConfig | undefined,
  ) {
    if (!isClient()) return Promise.reject(new Error("SSR context"));

    this.refreshAccessTokenRequest ??= this.handleRefreshAccessToken();

    try {
      await this.refreshAccessTokenRequest;
      const newAccessToken = getBrowserCookie("accessToken");

      if (newAccessToken && config) {
        config.headers.Authorization = `Bearer ${newAccessToken}`;
        return this.instance(config);
      }
    } finally {
      this.refreshAccessTokenRequest = null;
    }
  }

  private handleErrorDisplay(error: AxiosError<ApiErrorResponse>): void {
    if (!isClient()) return;

    let errorMessage = error.response?.data?.message ?? error.message;

    if (error.response?.data instanceof ArrayBuffer) {
      const errorText = new TextDecoder().decode(
        new Uint8Array(error.response.data),
      );
      const errorData = JSON.parse(errorText) as ApiErrorResponse;
      errorMessage = errorData.message;
    }

    if (!isUnprocessableEntityError(error) && errorMessage) {
      const displayMessage = Array.isArray(errorMessage)
        ? errorMessage[0]
        : errorMessage;
      // TODO: Replace with toast notification component once added.
      console.error("[API Error]:", displayMessage);
    }
  }

  private isRefreshTokenError(error: AxiosError<ApiErrorResponse>): boolean {
    return (
      isClient() &&
      (isExpiredRefreshTokenError(error) ||
        isInValidRefreshTokenError(error) ||
        isInValidAccessTokenError(error))
    );
  }

  private async handleLogout(): Promise<void> {
    if (isClient()) {
      await this.instance.post(
        NEXT_API_URL.AUTH.LOGOUT,
        { force: true },
        { baseURL: "" },
      );

      window.location.href = APP_ROUTES.AUTH.LOGIN;
    }
  }

  private async handleRefreshAccessToken(): Promise<void> {
    if (isClient()) {
      await this.instance.post<ApiResponse>(
        NEXT_API_URL.AUTH.REFRESH_ACCESS_TOKEN,
        {},
        { baseURL: "" },
      );
    }
  }

  private parseArrayBufferErrorResponse(
    response: AxiosResponse,
  ): ApiErrorResponse | null {
    if (
      response &&
      response.status === 401 &&
      response.data instanceof ArrayBuffer
    ) {
      const errorText = new TextDecoder().decode(response.data);
      return JSON.parse(errorText) as ApiErrorResponse;
    }
    return null;
  }
}

export const axiosHttp = new Http().instance;
