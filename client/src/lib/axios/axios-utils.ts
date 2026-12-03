import type { AxiosError } from "axios";
import type { ApiErrorResponse } from "@/types";

const getErrorCode = (error: AxiosError<ApiErrorResponse>): string | undefined =>
  error.response?.data?.code;

export function isExpiredAccessTokenError(
  error: AxiosError<ApiErrorResponse>,
): boolean {
  return (
    error.response?.status === 401 &&
    getErrorCode(error) === "EXPIRED_ACCESS_TOKEN"
  );
}

export function isInValidAccessTokenError(
  error: AxiosError<ApiErrorResponse>,
): boolean {
  return (
    error.response?.status === 401 &&
    getErrorCode(error) === "INVALID_ACCESS_TOKEN"
  );
}

export function isExpiredRefreshTokenError(
  error: AxiosError<ApiErrorResponse>,
): boolean {
  return (
    error.response?.status === 401 &&
    getErrorCode(error) === "EXPIRED_REFRESH_TOKEN"
  );
}

export function isInValidRefreshTokenError(
  error: AxiosError<ApiErrorResponse>,
): boolean {
  return (
    error.response?.status === 401 &&
    getErrorCode(error) === "INVALID_REFRESH_TOKEN"
  );
}

export function isUnprocessableEntityError(
  error: AxiosError<ApiErrorResponse>,
): boolean {
  return error.response?.status === 422;
}
