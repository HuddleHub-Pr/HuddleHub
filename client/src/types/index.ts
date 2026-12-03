import type { z } from "zod";

export interface ApiResponse<T = unknown> {
  data: T;
  message?: string;
  statusCode?: number;
}

export interface ApiErrorResponse<T = unknown> {
  message: string | string[];
  error?: string;
  statusCode: number;
  code?: string;
  errors?: T;
  data?: T;
}

export type TApiResponse<T extends z.ZodTypeAny = z.ZodTypeAny> = {
  statusCode: number;
  message: string;
  data?: z.infer<T>;
};

export type TApiError<T extends z.ZodTypeAny = z.ZodTypeAny> = {
  statusCode: number;
  message: string | string[];
  code?: string;
  data?: z.infer<T>;
};

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}
